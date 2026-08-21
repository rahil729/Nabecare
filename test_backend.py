import tempfile
import unittest
from pathlib import Path

import server


class AuthBackendTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "users.json"
        self.backend = server.AuthBackend(str(self.db_path))

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_register_and_login_with_aadhaar(self):
        payload = {
            "fullName": "Aarav Sharma",
            "dob": "1990-01-01",
            "gender": "male",
            "phone": "9876543210",
            "email": "aarav@example.com",
            "aadhaar": "1234 5678 9012",
            "abha": "",
            "address": "Bengaluru",
            "password": "SecurePass123!"
        }

        user = self.backend.register_user(payload)
        self.assertEqual(user["aadhaar"], "1234 5678 9012")
        self.assertTrue(self.backend.authenticate_user("1234 5678 9012", "SecurePass123!"))

    def test_register_and_login_with_abha(self):
        payload = {
            "fullName": "Neha Rao",
            "dob": "1995-05-05",
            "gender": "female",
            "phone": "9123456780",
            "email": "neha@example.com",
            "aadhaar": "1111 2222 3333",
            "abha": "12-3456-7890-1234",
            "address": "Mumbai",
            "password": "StrongPass123!"
        }

        self.backend.register_user(payload)
        self.assertTrue(self.backend.authenticate_user("12-3456-7890-1234", "StrongPass123!"))


if __name__ == "__main__":
    unittest.main()
