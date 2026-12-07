import unittest
from unittest.mock import MagicMock

from services.vtop import constants as C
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

    def test_attendance_math_and_ocr_helpers(self):
        metrics = calculate_attendance_metrics(24, 30, 75.0)
        self.assertEqual(metrics["percentage"], 80.0)
        self.assertEqual(metrics["safeToMiss"], 2)
        self.assertEqual(metrics["needToAttend"], 0)
        self.assertTrue(is_ocr_available())
        self.assertEqual(_clean("A1b-2C!"), "A1b2C")
        self.assertTrue(_is_plausible("aB34Xy"))


if __name__ == "__main__":
    unittest.main()
