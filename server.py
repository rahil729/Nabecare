import json
import os
from pathlib import Path
from typing import Any, Dict, Optional

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs


class AuthBackend:
    def __init__(self, db_path: Optional[str] = None):
        self.db_path = Path(db_path or os.path.join(os.path.dirname(__file__), "users.json"))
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

    def register_user(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        users = self._read_users()
        identifier = self._normalize_id(payload.get("aadhaar") or payload.get("abha") or "")
        if not identifier:
            raise ValueError("Aadhaar or ABHA ID is required")

        for user in users:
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

        self._send_json(404, {"error": "not found"})

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A003
        return


def run_server(host: str = "0.0.0.0", port: int = 8001) -> None:
    server = ThreadingHTTPServer((host, port), AuthHandler)
    print(f"Auth server running on http://{host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    run_server()
