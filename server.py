import json
import base64
import os
import secrets
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, Optional

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs


class AuthBackend:
    def __init__(self, db_path: Optional[str] = None):
        self.db_path = Path(db_path or os.path.join(os.path.dirname(__file__), "users.json"))
        self._otp_challenges: Dict[str, Dict[str, Any]] = {}
        self._otp_lock = threading.Lock()
        self._ensure_db()

    def _ensure_db(self) -> None:
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.db_path.exists():
            self.db_path.write_text("[]", encoding="utf-8")

    def _read_users(self) -> list[Dict[str, Any]]:
        with self.db_path.open("r", encoding="utf-8") as handle:
            return json.load(handle)

    def _write_users(self, users: list[Dict[str, Any]]) -> None:
        with self.db_path.open("w", encoding="utf-8") as handle:
            json.dump(users, handle, indent=2)

    def _normalize_id(self, value: str) -> str:
        return value.strip().replace(" ", "").replace("-", "")

    def _normalize_phone(self, value: str) -> str:
        return "".join(char for char in str(value) if char.isdigit())[-10:]

    def register_user(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        users = self._read_users()
        identifier = self._normalize_id(payload.get("aadhaar") or payload.get("abha") or "")
        phone = self._normalize_phone(payload.get("phone", ""))
        if not identifier:
            raise ValueError("Aadhaar or ABHA ID is required")
        if len(phone) != 10:
            raise ValueError("A valid 10-digit mobile number is required")

        for user in users:
            if self._normalize_phone(user.get("phone", "")) == phone:
                raise ValueError("Mobile number is already registered")
            if user.get("aadhaar") and self._normalize_id(user["aadhaar"]) == identifier:
                raise ValueError("User already exists")
            if user.get("abha") and self._normalize_id(user["abha"]) == identifier:
                raise ValueError("User already exists")

        user = {
            "fullName": payload.get("fullName", ""),
            "dob": payload.get("dob", ""),
            "gender": payload.get("gender", ""),
            "phone": payload.get("phone", ""),
            "email": payload.get("email", ""),
            "aadhaar": payload.get("aadhaar", ""),
            "abha": payload.get("abha", ""),
            "address": payload.get("address", ""),
            "password": payload.get("password", ""),
        }
        users.append(user)
        self._write_users(users)
        return user

    def authenticate_user(self, identifier: str, password: str) -> bool:
        return self.find_user(identifier, password) is not None

    def find_user(self, identifier: str, password: str) -> Optional[Dict[str, Any]]:
        users = self._read_users()
        normalized_identifier = self._normalize_id(identifier)
        for user in users:
            aadhaar = self._normalize_id(user.get("aadhaar") or "")
            abha = self._normalize_id(user.get("abha") or "")
            if (aadhaar and aadhaar == normalized_identifier) or (abha and abha == normalized_identifier):
                return user if user.get("password") == password else None
        return None

    def find_user_by_phone(self, phone: str) -> Optional[Dict[str, Any]]:
        normalized_phone = "".join(char for char in phone if char.isdigit())[-10:]
        if len(normalized_phone) != 10:
            return None
        for user in self._read_users():
            stored_phone = "".join(char for char in str(user.get("phone", "")) if char.isdigit())[-10:]
            if stored_phone == normalized_phone:
                return user
        return None

    def request_otp(self, phone: str) -> None:
        user = self.find_user_by_phone(phone)
        if not user:
            raise ValueError("No NabeCare account is registered with this mobile number")

        normalized_phone = "".join(char for char in phone if char.isdigit())[-10:]
        code = f"{secrets.randbelow(1_000_000):06d}"
        with self._otp_lock:
            self._otp_challenges[normalized_phone] = {
                "code": code,
                "expires_at": time.time() + 300,
                "attempts": 0,
            }
        self._send_otp_sms(normalized_phone, code)

    def verify_otp(self, phone: str, code: str) -> Optional[Dict[str, Any]]:
        normalized_phone = "".join(char for char in phone if char.isdigit())[-10:]
        with self._otp_lock:
            challenge = self._otp_challenges.get(normalized_phone)
            if not challenge or challenge["expires_at"] < time.time():
                self._otp_challenges.pop(normalized_phone, None)
                return None
            challenge["attempts"] += 1
            if challenge["attempts"] > 5 or not secrets.compare_digest(challenge["code"], code):
                if challenge["attempts"] >= 5:
                    self._otp_challenges.pop(normalized_phone, None)
                return None
            self._otp_challenges.pop(normalized_phone, None)
        return self.find_user_by_phone(normalized_phone)

    def _send_otp_sms(self, phone: str, code: str) -> None:
        account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        from_number = os.getenv("TWILIO_PHONE_NUMBER")
        if not account_sid or not auth_token or not from_number:
            raise RuntimeError("SMS service is not configured")

        values = urllib.parse.urlencode({
            "To": f"+91{phone}",
            "From": from_number,
            "Body": f"Your NabeCare login OTP is {code}. It expires in 5 minutes.",
        }).encode("utf-8")
        request = urllib.request.Request(
            f"https://api.twilio.com/2010-04-01/Accounts/{account_sid}/Messages.json",
            data=values,
            method="POST",
        )
        credentials = f"{account_sid}:{auth_token}".encode("utf-8")
        request.add_header("Authorization", "Basic " + base64.b64encode(credentials).decode("ascii"))
        try:
            with urllib.request.urlopen(request, timeout=10):
                return
        except (urllib.error.URLError, urllib.error.HTTPError) as exc:
            raise RuntimeError("Unable to send OTP") from exc


backend = AuthBackend()


class AuthHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: Dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send_json(200, {"status": "ok"})
            return
        self._send_json(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length).decode("utf-8")
        try:
            payload = json.loads(body) if body else {}
        except json.JSONDecodeError:
            self._send_json(400, {"error": "invalid json"})
            return

        if parsed.path == "/login":
            identifier = str(payload.get("identifier", "")).strip()
            password = str(payload.get("password", "")).strip()
            user = backend.find_user(identifier, password)
            if user:
                self._send_json(200, {
                    "success": True,
                    "message": "Login successful",
                    "user": {"fullName": user.get("fullName", "Patient")},
                })
            else:
                self._send_json(401, {"success": False, "message": "Invalid credentials"})
            return

        if parsed.path == "/register":
            try:
                user = backend.register_user(payload)
            except ValueError as exc:
                self._send_json(409, {"success": False, "message": str(exc)})
                return
            self._send_json(201, {"success": True, "message": "User created", "user": user})
            return

        if parsed.path == "/otp/request":
            phone = str(payload.get("phone", "")).strip()
            if len("".join(char for char in phone if char.isdigit())[-10:]) != 10:
                self._send_json(400, {"success": False, "message": "Enter a valid 10-digit mobile number"})
                return
            try:
                backend.request_otp(phone)
            except ValueError as exc:
                self._send_json(404, {"success": False, "message": str(exc)})
                return
            except RuntimeError as exc:
                self._send_json(503, {"success": False, "message": str(exc)})
                return
            self._send_json(200, {"success": True, "message": "OTP sent successfully"})
            return

        if parsed.path == "/otp/verify":
            phone = str(payload.get("phone", "")).strip()
            code = str(payload.get("code", "")).strip()
            if len(code) != 6 or not code.isdigit():
                self._send_json(400, {"success": False, "message": "Enter the 6-digit OTP"})
                return
            user = backend.verify_otp(phone, code)
            if user:
                self._send_json(200, {
                    "success": True,
                    "message": "Login successful",
                    "user": {"fullName": user.get("fullName", "Patient")},
                })
            else:
                self._send_json(401, {"success": False, "message": "Invalid or expired OTP"})
            return

        self._send_json(404, {"error": "not found"})

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A003
        return


def run_server(host: str = "0.0.0.0", port: Optional[int] = None) -> None:
    port = port or int(os.getenv("PORT", "8001"))
    server = ThreadingHTTPServer((host, port), AuthHandler)
    print(f"Auth server running on http://{host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    run_server()
