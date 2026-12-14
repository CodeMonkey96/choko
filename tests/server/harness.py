"""Runs the real Choko server in-process against a fresh in-memory database.

Tests talk to it over HTTP, the same way a browser does, so they exercise the
real routes and never touch data/moneymoves.db.
"""
import json
import os
import sqlite3
import sys
import tempfile
import threading
import http.cookiejar
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

# Set before importing server: it reads these at import time.
os.environ.setdefault("MM_DB_PATH", os.path.join(tempfile.gettempdir(), "choko-tests-unused.db"))
ADMIN_PASSWORD = "test-admin-password-123"
os.environ["MM_ADMIN_PASSWORD"] = ADMIN_PASSWORD   # makes 'admin' the first HQ (sudo) account
os.environ["MM_SUDO_2FA"] = "0"                    # tests sign in without an authenticator app; tests that need 2FA switch it on

import server  # noqa: E402


class ChokoTestServer:
    def __init__(self, con=None):
        """con: an existing database to start from (e.g. one in an older shape); default is a fresh one."""
        self._con = con

    def __enter__(self):
        con = self._con or sqlite3.connect(":memory:", check_same_thread=False)
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA foreign_keys=ON")
        server.init_db(con)
        server.limiter = server.RateLimiter()  # fresh rate limits per test
        server.Handler.con = con
        server.Handler.log_message = lambda *a, **k: None  # keep test output quiet
        self.con = con
        self.httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        self.base = "http://127.0.0.1:%d" % self.httpd.server_address[1]
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        return self

    def __exit__(self, *exc):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.con.close()

    def _send(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + path, data=data, method=method,
                                     headers={"Content-Type": "application/json"})
        try:
            with self.opener.open(req) as r:
                return r.status, json.loads(r.read() or b"null")
        except urllib.error.HTTPError as e:
            raw = e.read()
            try:
                return e.code, json.loads(raw)
            except ValueError:
                return e.code, raw.decode(errors="replace")

    def get(self, path):
        return self._send("GET", path)

    def post(self, path, body):
        return self._send("POST", path, body)

    def _send_raw(self, method, path):
        req = urllib.request.Request(self.base + path, method=method)
        try:
            with self.opener.open(req) as r:
                return r.status
        except urllib.error.HTTPError as e:
            return e.code

    def get_status(self, path):
        """Status only, for routes that don't answer in JSON (e.g. CSV)."""
        return self._send_raw("GET", path)

    def delete(self, path):
        return self._send("DELETE", path)

    def logout(self):
        self.post("/api/logout", {})

    def add_teacher(self, username="teacher1", password="teacher-pass-4821"):
        """HQ creates a teacher account; returns the password."""
        status, body = self.post("/api/sudo/users", {"username": username, "password": password})
        assert status == 201, (status, body)
        return password

    def login(self, username, password):
        status, body = self.post("/api/login", {"username": username, "password": password})
        assert status == 200, (status, body)

    def login_as_admin(self):
        status, body = self.post("/api/login", {"username": "admin", "password": ADMIN_PASSWORD})
        assert status == 200, (status, body)

    def runs(self, game):
        status, body = self.get("/api/runs?game=" + game)
        assert status == 200, (status, body)
        return body["runs"]

    def set_code(self, code, age, name=None):
        """Create (or replace) a class code directly in the test database, the way the `set-code` CLI does.
        Demo codes aren't seeded any more, so tests that need a fixed code (not a random facilitator one) use this."""
        first = self.con.execute("SELECT id FROM users ORDER BY id LIMIT 1").fetchone()
        self.con.execute("INSERT OR REPLACE INTO groups(code,age,created_at,owner_id,name) VALUES(?,?,?,?,?)",
                         (code, age, server.now_iso(), first["id"] if first else None, name or server.AGES.get(age, "")))
        self.con.commit()
