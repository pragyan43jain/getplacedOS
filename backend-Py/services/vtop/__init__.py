"""Hardened VTOP scraping & OCR package adapted from CampusOS."""

from .manager import vtop_manager
from .ocr import is_ocr_available, solve_captcha_bytes
from .session import VTOPAuthError, VTOPSession

__all__ = [
    "vtop_manager",
    "VTOPSession",
    "VTOPAuthError",
    "is_ocr_available",
    "solve_captcha_bytes",
]
