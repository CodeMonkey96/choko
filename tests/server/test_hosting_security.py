"""Hardening for running Choko behind a public Cloudflare Tunnel: HQ two-factor can't be taken over
online, the demo class codes don't ship live, a shared tunnel IP can't lock everyone out, and
easy-to-guess staff usernames are flagged. See AGENTS.md / SECURITY.md for the background."""
import os
import sqlite3
import time
import unittest
from unittest import mock
from tests.server.harness import ChokoTestServer, server


def fresh_db():
    con = sqlite3.connect(":memory:", check_same_thread=False)
    con.row_factory = sqlite3.Row
    return con


def hq_db(two_factor=True, password="good-hq-pass-123"):
    """A fresh database with one HQ (sudo) account called 'boss', with two-factor on by default."""
    con = fresh_db()
    with mock.patch.dict(os.environ, {"MM_ADMIN_PASSWORD": ""}):
        server.init_db(con)
    server.create_user(con, "boss", password, role="sudo")
    if two_factor:
        con.execute("UPDATE users SET totp_secret=? WHERE username='boss'", (server.totp_new_secret(),))
        con.commit()
    return con


class HqTakeoverTest(unittest.TestCase):
    """An HQ account without two-factor must not be settable over the public tunnel."""

    def test_sudo_without_two_factor_is_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", True):
            problems = server.hosting_problems(hq_db(two_factor=False))
        self.assertTrue(any("boss" in p and "two-factor" in p for p in problems), problems)

    def test_sudo_with_two_factor_is_not_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", True):
            self.assertEqual(server.hosting_problems(hq_db(two_factor=True)), [])

    def test_hq_cannot_set_up_two_factor_while_hosted_online(self):
        # SECURE_COOKIES also marks the session cookie Secure, which http.cookiejar won't resend over
        # plain HTTP, so log in for real first and only flip SECURE_COOKIES around the call under test.
        with ChokoTestServer() as srv:
            srv.login_as_admin()
            with mock.patch.object(server, "SECURE_COOKIES", True):
                status, body = srv.post("/api/2fa/setup", {})
        self.assertEqual(status, 403)
        self.assertIn("local machine", body["error"])

    def test_hq_also_cannot_confirm_two_factor_while_hosted_online(self):
        with ChokoTestServer() as srv:
            srv.login_as_admin()
            with mock.patch.object(server, "SECURE_COOKIES", True):
                status, body = srv.post("/api/2fa/enable", {"code": "000000"})
        self.assertEqual(status, 403)
        self.assertIn("local machine", body["error"])

    def test_a_teacher_can_still_set_up_two_factor_while_hosted_online(self):
        with ChokoTestServer() as srv:
            srv.login_as_admin()
            pw = srv.add_teacher()
            srv.logout()
            srv.login("teacher1", pw)
            with mock.patch.object(server, "SECURE_COOKIES", True):
                status, body = srv.post("/api/2fa/setup", {})
        self.assertEqual(status, 200)
        self.assertIn("secret", body)

    def test_setup_2fa_for_user_turns_two_factor_on_only_with_a_correct_code(self):
        con = hq_db(two_factor=False)
        secret = server.totp_new_secret()
        self.assertIsNone(server.setup_2fa_for_user(con, "boss", "000000", secret=secret))
        self.assertEqual(con.execute("SELECT totp_secret FROM users WHERE username='boss'").fetchone()[0], "")
        step = int(time.time() // 30)
        code = server.totp_code(secret, step)
        self.assertEqual(server.setup_2fa_for_user(con, "boss", code, secret=secret), secret)
        self.assertEqual(con.execute("SELECT totp_secret FROM users WHERE username='boss'").fetchone()[0], secret)

    def test_setup_2fa_for_user_refuses_an_account_that_already_has_two_factor(self):
        con = hq_db(two_factor=True)
        secret = server.totp_new_secret()
        step = int(time.time() // 30)
        self.assertIsNone(server.setup_2fa_for_user(con, "boss", server.totp_code(secret, step), secret=secret))


class DemoCodesTest(unittest.TestCase):
    def test_a_new_database_has_no_demo_classes(self):
        con = fresh_db()
        with mock.patch.dict(os.environ, {"MM_ADMIN_PASSWORD": ""}):
            server.init_db(con)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM groups").fetchone()[0], 0)

    def test_remove_demo_codes_deletes_them_but_keeps_learners_and_results(self):
        with ChokoTestServer() as srv:
            srv.set_code("FIN47", "junior")
            srv.set_code("FIN89", "middle")
            srv.set_code("FIN1012", "senior")
            srv.con.execute("INSERT INTO profiles(id,name,name_key,group_code,created_at,last_seen) "
                            "VALUES('demo-profile-001','Lerato','lerato','FIN89','2026-10-01','2026-10-01')")
            srv.con.execute("INSERT INTO runs(game,player_name,class_code,profile_id,data,created_at) "
                            "VALUES('bank-match','Lerato','FIN89','demo-profile-001','{}','2026-10-01T09:00:00Z')")
            srv.con.commit()
            server.cli_remove_demo_codes(srv.con)
            remaining = [r[0] for r in srv.con.execute(
                "SELECT code FROM groups WHERE code IN ('FIN47','FIN89','FIN1012')")]
            profiles = [r[0] for r in srv.con.execute("SELECT id FROM profiles")]
            n_runs = srv.con.execute("SELECT COUNT(*) FROM runs").fetchone()[0]
        self.assertEqual(remaining, [])
        self.assertEqual(profiles, ["demo-profile-001"])
        self.assertEqual(n_runs, 1)

    def test_demo_codes_still_existing_is_a_problem(self):
        con = hq_db()
        con.execute("INSERT INTO groups(code,age,created_at) VALUES('FIN89','middle','2026-01-01T00:00:00Z')")
        con.commit()
        with mock.patch.object(server, "SUDO_2FA", True):
            problems = server.hosting_problems(con)
        self.assertTrue(any("FIN89" in p for p in problems), problems)


class TrustProxyHostingTest(unittest.TestCase):
    def test_missing_trust_proxy_is_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", True), mock.patch.object(server, "SECURE_COOKIES", True), \
             mock.patch.object(server, "TRUST_PROXY", False):
            problems = server.hosting_problems(hq_db())
        self.assertTrue(any("MM_TRUST_PROXY" in p for p in problems), problems)

    def test_trust_proxy_with_secure_cookies_is_not_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", True), mock.patch.object(server, "SECURE_COOKIES", True), \
             mock.patch.object(server, "TRUST_PROXY", True):
            problems = server.hosting_problems(hq_db())
        self.assertFalse(any("MM_TRUST_PROXY" in p for p in problems), problems)

    def test_trust_proxy_refuses_a_non_loopback_host(self):
        with mock.patch.object(server, "TRUST_PROXY", True):
            self.assertIsNotNone(server.trust_proxy_host_problem("0.0.0.0"))
            self.assertIsNone(server.trust_proxy_host_problem("127.0.0.1"))
            self.assertIsNone(server.trust_proxy_host_problem("::1"))

    def test_without_trust_proxy_any_host_is_fine(self):
        with mock.patch.object(server, "TRUST_PROXY", False):
            self.assertIsNone(server.trust_proxy_host_problem("0.0.0.0"))


class GuessableUsernameTest(unittest.TestCase):
    def test_a_guessable_username_is_a_problem(self):
        con = hq_db()
        server.create_user(con, "teacher", "another-pass-123")
        with mock.patch.object(server, "SUDO_2FA", True):
            problems = server.hosting_problems(con)
        self.assertTrue(any("'teacher'" in p for p in problems), problems)

    def test_a_username_matching_its_own_role_is_a_problem(self):
        con = hq_db()
        server.create_user(con, "facilitator", "another-pass-123")
        with mock.patch.object(server, "SUDO_2FA", True):
            problems = server.hosting_problems(con)
        self.assertTrue(any("'facilitator'" in p for p in problems), problems)

    def test_an_ordinary_username_is_not_a_problem(self):
        con = hq_db()
        server.create_user(con, "teacher1", "another-pass-123")
        with mock.patch.object(server, "SUDO_2FA", True):
            problems = server.hosting_problems(con)
        self.assertFalse(any("teacher1" in p for p in problems), problems)


class RenameUserTest(unittest.TestCase):
    def test_rename_changes_the_username_and_logs_out_existing_sessions(self):
        with ChokoTestServer() as srv:
            srv.login_as_admin()
            pw = srv.add_teacher("teacher1")
            srv.logout()
            srv.login("teacher1", pw)
            self.assertEqual(srv.get("/api/me")[0], 200)
            server.cli_rename_user(srv.con, "teacher1", "teacher-renamed")
            status, _ = srv.get("/api/me")
            row = srv.con.execute("SELECT username FROM users WHERE username='teacher-renamed'").fetchone()
        self.assertEqual(status, 401)
        self.assertIsNotNone(row)

    def test_rename_refuses_an_existing_username(self):
        with ChokoTestServer() as srv:
            srv.login_as_admin()
            srv.add_teacher("teacher1")
            srv.add_teacher("teacher2")
            with self.assertRaises(SystemExit):
                server.cli_rename_user(srv.con, "teacher1", "teacher2")


if __name__ == "__main__":
    unittest.main()


class BrowserPolicyTest(unittest.TestCase):
    """ZAP findings (Dec 2026): the CSP must not need 'unsafe-inline' for styles, and pages must not pull
    CSS from third parties (no Subresource Integrity possible for Google Fonts). Keep it that way."""
    PUBLIC = os.path.join(os.path.dirname(__file__), "..", "..", "public")

    def files(self):
        for root, _, names in os.walk(self.PUBLIC):
            for n in names:
                if n.endswith((".html", ".js", ".css")):
                    p = os.path.join(root, n)
                    with open(p, encoding="utf-8") as f:
                        yield os.path.relpath(p, self.PUBLIC), f.read()

    def test_csp_has_no_unsafe_inline_or_third_party_hosts(self):
        self.assertNotIn("unsafe-inline", server.CSP)
        self.assertNotIn("https:", server.CSP)

    def test_no_inline_styles_in_pages_or_scripts(self):
        import re
        bad = [p for p, s in self.files() if p != "choko-style.js" and
               (re.search(r"\sstyle=\\?[\"']", s) or re.search(r"<style[\s>]", s) or 'setAttribute("style"' in s)]
        self.assertEqual(bad, [], "use a class, data-is / data-sv (see choko-style.js) or ChokoCSS.add instead")

    def test_no_google_fonts(self):
        self.assertEqual([p for p, s in self.files() if "fonts.googleapis.com" in s or "fonts.gstatic.com" in s], [])
