import unittest
from unittest.mock import MagicMock

from services.vtop import constants as C
from services.vtop.manager import VtopSessionManager
from services.vtop.math_engine import calculate_attendance_metrics
from services.vtop.ocr import _clean, _is_plausible, is_ocr_available
from services.vtop.parser import (
    parse_courses,
    parse_profile,
    parse_semesters,
)
from services.vtop.registry import build_registry
from services.vtop.session import VTOPSession
from tests.fixtures import vtop_pages as pages


class VtopEngineTests(unittest.TestCase):
    def test_semesters_parser(self):
        sems = parse_semesters(pages.SEMESTERS)
        self.assertEqual(
            sems,
            [
                {"id": "CH20242501", "name": "Fall Semester 2024-25"},
                {"id": "CH20242502", "name": "Winter Semester 2024-25"},
            ],
        )
        self.assertEqual(parse_semesters(pages.SEMESTERS_UNAUTHORIZED), [])

    def test_profile_and_courses_parser_with_registry(self):
        prof = parse_profile(pages.PROFILE)
        self.assertEqual(prof["regNo"], "22BCE1234")
        self.assertEqual(prof["name"], "ANANYA SHARMA")

        courses = parse_courses(pages.COURSES)
        self.assertEqual(len(courses), 3)
        reg = build_registry(courses)
        resolved_theory = reg.resolve("A1", C.TYPE_THEORY)
        resolved_lab = reg.resolve("L21", C.TYPE_LAB)
        self.assertIsNotNone(resolved_theory)
        self.assertIsNotNone(resolved_lab)
        self.assertEqual(resolved_theory["code"], "CSE1002")
        self.assertEqual(resolved_lab["type"], C.TYPE_LAB)

    def test_session_rotates_csrf_and_preserves_captcha_case(self):
        sess = VTOPSession()
        sess._absorb('<input type="hidden" name="_csrf" value="tok-1" />')
        self.assertEqual(sess.csrf, "tok-1")

        # Simulate login response rotating CSRF and containing authorizedIDX
        fake_resp = MagicMock()
        fake_resp.text = (
            '<input id="authorizedIDX" value="22BCE1234" />'
            '<input type="hidden" name="_csrf" value="tok-2" />'
        )
        sess._post = MagicMock(return_value=fake_resp)
        sess.login("22bce1234", "secretPass", "aB3xY9")

        posted_fields = dict(sess._post.call_args.args[1])
        self.assertEqual(posted_fields["captchaStr"], "aB3xY9")
        self.assertEqual(posted_fields["gResponse"], "")
        self.assertEqual(posted_fields["username"], "22BCE1234")
        self.assertTrue(sess.is_authenticated)
        self.assertEqual(sess.authorized_id, "22BCE1234")

    def test_campus_base_url_selection(self):
        s_def = VTOPSession()
        self.assertEqual(s_def.campus, "vellore")
        self.assertEqual(s_def.base_url, "https://vtop.vit.ac.in/vtop")
        s_chn = VTOPSession(campus="chennai")
        self.assertEqual(s_chn.campus, "chennai")
        self.assertEqual(s_chn.base_url, "https://vtopcc.vit.ac.in/vtop")

    def test_stateless_signed_vtop_session_restore_and_tamper_rejection(self):
        mgr1 = VtopSessionManager()
        sess = VTOPSession(campus="vellore")
        sess.csrf = "csrf-live-123"
        sess.http.cookies.set("JSESSIONID", "abc123")
        token = mgr1._put(sess)
        self.assertTrue(token.startswith("vtop_py_"))

        # Fresh manager simulating serverless restart
        mgr2 = VtopSessionManager()
        restored = mgr2._get(token)
        self.assertIsNotNone(restored)
        self.assertEqual(restored.session.csrf, "csrf-live-123")
        self.assertEqual(restored.session.http.cookies.get("JSESSIONID"), "abc123")

        # Tampered token must be rejected
        bad_token = token[:-4] + ("0000" if not token.endswith("0000") else "1111")
        self.assertIsNone(mgr2._get(bad_token))

    def test_coding_ai_assistant_deterministic_fallback(self):
        from unittest.mock import patch
        from services.ai_assistant import get_ai_code_assistance

        with patch("services.ai_assistant._create_gemini_client", return_value=None):
            reply = get_ai_code_assistance(
                "Two Sum",
                "Given an array nums and target, return indices.",
                "def twoSum(nums, target):\n    pass",
                query_type="hint",
            )
        self.assertIn("Progressive Hints", reply)
        self.assertIn("Hash Map", reply)

    def test_attendance_math_and_ocr_helpers(self):
        metrics = calculate_attendance_metrics(24, 30, 75.0)
        self.assertEqual(metrics["percentage"], 80.0)
        self.assertEqual(metrics["safeToMiss"], 2)
        self.assertEqual(metrics["needToAttend"], 0)
        self.assertIsInstance(is_ocr_available(), bool)
        self.assertEqual(_clean("A1b-2C!"), "A1b2C")
        self.assertTrue(_is_plausible("aB34Xy"))


if __name__ == "__main__":
    unittest.main()
