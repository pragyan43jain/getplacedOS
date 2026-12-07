"""Hybrid L1 in-memory + HMAC-signed stateless VTOP session manager."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import threading
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from . import scraper
from .ocr import is_ocr_available
from .session import VTOPAuthError, VTOPSession

logger = logging.getLogger("vtop.manager")

SESSION_TTL = timedelta(minutes=20)
_PROCESS_EPHEMERAL_SECRET = secrets.token_hex(32)


def _signing_secret() -> bytes:
    raw = (
        os.getenv("VTOP_SESSION_SECRET")
        or os.getenv("JWT_SECRET")
        or _PROCESS_EPHEMERAL_SECRET
    )
    return raw.encode("utf-8")


def _encode_signed_token(session: VTOPSession) -> str:
    payload = {
        "campus": getattr(session, "campus", "vellore"),
        "exp": int(time.time() + SESSION_TTL.total_seconds()),
        "state": session.serialize_state(),
    }
    raw = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(_signing_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"vtop_py_{b64}.{sig}"


def _decode_signed_token(session_id: str) -> Optional[Dict[str, Any]]:
    if not session_id.startswith("vtop_py_") or "." not in session_id:
        return None
    body_part, sig = session_id[len("vtop_py_"):].rsplit(".", 1)
    expected = hmac.new(_signing_secret(), body_part.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        padding = "=" * ((4 - len(body_part) % 4) % 4)
        payload = json.loads(base64.urlsafe_b64decode(body_part + padding).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


class _SessionHandle:
    __slots__ = ("session", "created_at", "last_used")

    def __init__(self, session: VTOPSession):
        now = datetime.now(timezone.utc)
        self.session = session
        self.created_at = now
        self.last_used = now

    @property
    def expired(self) -> bool:
        return datetime.now(timezone.utc) - self.last_used > SESSION_TTL

    def touch(self) -> None:
        self.last_used = datetime.now(timezone.utc)


class VtopSessionManager:
    """Thread-safe ephemeral + stateless-restorable holder of VTOPSession objects."""

    def __init__(self) -> None:
        self._sessions: Dict[str, _SessionHandle] = {}
        self._lock = threading.Lock()

    def _prune(self) -> None:
        for sid in [k for k, h in self._sessions.items() if h.expired]:
            self._sessions.pop(sid, None)

    def _put(self, session: VTOPSession) -> str:
        sid = _encode_signed_token(session)
        with self._lock:
            self._prune()
            self._sessions[sid] = _SessionHandle(session)
        return sid

    def _get(self, session_id: Optional[str]) -> Optional[_SessionHandle]:
        if not session_id:
            return None
        with self._lock:
            self._prune()
            handle = self._sessions.get(session_id)
            if handle is not None:
                handle.touch()
                return handle

        # Stateless fallback across cold-starts / multi-worker deployments
        payload = _decode_signed_token(session_id)
        if payload and isinstance(payload.get("state"), dict):
            restored = VTOPSession(campus=payload.get("campus") or "vellore")
            restored.restore_state(payload["state"])
            handle = _SessionHandle(restored)
            with self._lock:
                self._sessions[session_id] = handle
            return handle
        return None

    def _drop(self, session_id: Optional[str]) -> None:
        if not session_id:
            return
        with self._lock:
            self._sessions.pop(session_id, None)

    def issue_captcha(self, existing_session_id: Optional[str] = None, campus: str = "vellore") -> Dict[str, Any]:
        campus_key = (campus or "vellore").strip().lower()
        handle = self._get(existing_session_id)
        if (
            handle is not None
            and not handle.session.is_authenticated
            and getattr(handle.session, "campus", "vellore") == campus_key
        ):
            try:
                handle.session._login_page_html = None
                handle.session.start_handshake()
                cap = handle.session.fetch_captcha()
                if cap.get("captchaImage"):
                    new_sid = self._put(handle.session)
                    self._drop(existing_session_id)
                    return {
                        "success": True,
                        "sessionId": new_sid,
                        "campus": handle.session.campus,
                        "portalConnected": True,
                        "ocrAvailable": is_ocr_available(),
                        **cap,
                    }
            except Exception as exc:
                logger.debug("[VTOP] Existing captcha session refresh failed: %s", exc)
                self._drop(existing_session_id)

        session = VTOPSession(campus=campus_key)
        try:
            session.start_handshake()
            cap = session.fetch_captcha()
        except VTOPAuthError as exc:
            return {
                "success": False,
                "sessionId": None,
                "campus": session.campus,
                "portalConnected": False,
                "captchaImage": "",
                "solvedCaptcha": "",
                "error": exc.message,
                "code": exc.code,
            }
        except Exception as exc:
            logger.warning("[VTOP] Captcha handshake failed: %s", exc)
            return {
                "success": False,
                "sessionId": None,
                "campus": session.campus,
                "portalConnected": False,
                "captchaImage": "",
                "solvedCaptcha": "",
                "error": f"Could not reach the VTOP portal ({type(exc).__name__}).",
            }

        sid = self._put(session)
        return {
            "success": bool(cap.get("captchaImage")),
            "sessionId": sid,
            "campus": session.campus,
            "portalConnected": bool(cap.get("captchaImage")),
            "ocrAvailable": is_ocr_available(),
            **cap,
        }

    def login_and_sync(
        self,
        session_id: Optional[str],
        username: str,
        password: str,
        captcha: Optional[str] = None,
        semester_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        clean_user = (username or "").strip().upper()
        clean_pass = password or ""
        clean_captcha = (captcha or "").strip()

        if not clean_user or not clean_pass:
            return {"success": False, "error": "Registration number and password are required."}

        handle = self._get(session_id)
        if handle is None:
            return {
                "success": False,
                "sessionExpired": True,
                "error": "VTOP session expired or missing. Please refresh captcha and try again.",
            }

        session = handle.session
        if not clean_captcha:
            return {"success": False, "error": "Please enter the captcha characters shown in the image."}

        try:
            session.login(clean_user, clean_pass, clean_captcha)
        except VTOPAuthError as exc:
            new_cap_img = ""
            new_solved = ""
            next_sid = session_id
            if exc.retryable:
                try:
                    session._login_page_html = None
                    session.start_handshake()
                    refreshed = session.fetch_captcha()
                    new_cap_img = refreshed.get("captchaImage") or ""
                    new_solved = refreshed.get("solvedCaptcha") or ""
                    next_sid = self._put(session)
                    self._drop(session_id)
                except Exception as ref_exc:
                    logger.debug("[VTOP] Post-failure captcha refresh failed: %s", ref_exc)
            return {
                "success": False,
                "error": exc.message,
                "code": exc.code,
                "retryable": exc.retryable,
                "sessionId": next_sid,
                "newCaptchaImage": new_cap_img,
                "solvedCaptcha": new_solved,
            }
        except Exception as exc:
            logger.error("[VTOP] Login transport error: %s", exc)
            self._drop(session_id)
            return {
                "success": False,
                "error": f"Lost connection to VTOP while signing in ({type(exc).__name__}).",
            }

        try:
            self._drop(session_id)
            auth_sid = self._put(session)
            payload = scraper.sync(session, semester_id=semester_id, fast_mode=False)
            return {
                "success": True,
                "sessionId": auth_sid,
                "data": payload,
            }
        except VTOPAuthError as exc:
            self._drop(session_id)
            return {"success": False, "error": exc.message, "code": exc.code, "sessionExpired": True}
        except Exception as exc:
            logger.error("[VTOP] Scrape pipeline error: %s", exc)
            return {"success": False, "error": f"Authenticated but sync failed: {exc}"}

    def sync_semester(self, session_id: str, semester_id: str) -> Dict[str, Any]:
        handle = self._get(session_id)
        if handle is None or not handle.session.is_authenticated:
            return {
                "success": False,
                "sessionExpired": True,
                "error": "VTOP session expired. Please re-authenticate with VTOP to fetch fresh semester data.",
            }
        try:
            payload = scraper.sync(handle.session, semester_id=semester_id, fast_mode=False)
            next_sid = self._put(handle.session)
            return {"success": True, "sessionId": next_sid, "data": payload}
        except VTOPAuthError as exc:
            self._drop(session_id)
            return {"success": False, "sessionExpired": True, "error": exc.message, "code": exc.code}
        except Exception as exc:
            logger.error("[VTOP] Semester sync error: %s", exc)
            return {"success": False, "error": f"Failed to fetch semester '{semester_id}': {exc}"}


vtop_manager = VtopSessionManager()
