"""Who can sign in, and who can export or delete data, once Choko is online."""
import os
import sqlite3
import unittest
from unittest import mock
from tests.server.harness import ChokoTestServer, server

RUN = {"game": "bank-match", "name": "Lerato", "class_code": "FIN89", "data": {"score": 42}}


def fresh_db():
    con = sqlite3.connect(":memory:", check_same_thread=False)
    con.row_factory = sqlite3.Row
    return con


class FirstAccountTest(unittest.TestCase):
    def test_an_empty_database_gets_no_default_account(self):
        con = fresh_db()
        with mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop("MM_ADMIN_PASSWORD", None)
            server.init_db(con)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM users").fetchone()[0], 0)

    def test_the_first_account_from_the_environment_is_hq_not_a_teacher(self):
        con = fresh_db()
        with mock.patch.dict(os.environ, {"MM_ADMIN_PASSWORD": "first-hq-pass-123"}):
            server.init_db(con)
        roles = [r[0] for r in con.execute("SELECT role FROM users")]
        self.assertEqual(roles, ["sudo"])


class TeacherAccessTest(unittest.TestCase):
    def setUp(self):
        self.srv = ChokoTestServer().__enter__()
        self.srv.post("/api/runs", RUN)
        self.srv.login_as_admin()
        pw = self.srv.add_teacher()
        _, made = self.srv.post("/api/groups", {"template": "middle-easy", "name": "7B"})
        self.srv.logout()
        self.srv.login("teacher1", pw)

    def tearDown(self):
        self.srv.__exit__(None, None, None)

    def test_a_teacher_can_still_sign_in_and_see_their_classes(self):
        status, body = self.srv.get("/api/groups")
        self.assertEqual(status, 200)
        self.assertEqual(body["me"]["role"], "facilitator")

    def test_a_teacher_cannot_download_results(self):
        self.assertEqual(self.srv.get_status("/api/runs.csv"), 403)

    def test_a_teacher_cannot_clear_results(self):
        status, _ = self.srv.delete("/api/runs?game=bank-match")
        self.assertEqual(status, 403)

    def test_a_teacher_cannot_delete_a_class(self):
        status, _ = self.srv.delete("/api/groups?code=FIN89")
        self.assertEqual(status, 403)

    def test_a_teacher_cannot_see_the_all_classes_funnel(self):
        self.assertEqual(self.srv.get("/api/funnel?game=budget-year")[0], 403)

    def test_a_teacher_cannot_open_hq(self):
        self.assertEqual(self.srv.get("/api/sudo/overview")[0], 403)


class HqAccessTest(unittest.TestCase):
    def test_hq_can_export_and_delete(self):
        with ChokoTestServer() as srv:
            srv.post("/api/runs", RUN)
            srv.login_as_admin()
            self.assertEqual(srv.get_status("/api/runs.csv"), 200)
            self.assertEqual(srv.get("/api/funnel?game=budget-year")[0], 200)
            self.assertEqual(srv.delete("/api/runs?game=bank-match"), (200, {"ok": True, "deleted": 1}))
            self.assertEqual(srv.delete("/api/groups?code=FIN89")[0], 200)

    def test_hq_without_two_factor_cannot_export(self):
        with ChokoTestServer() as srv, mock.patch.object(server, "SUDO_2FA", True):
            srv.login_as_admin()
            self.assertEqual(srv.get_status("/api/runs.csv"), 403)
            self.assertEqual(srv.delete("/api/runs?game=bank-match")[0], 403)


class HostingCheckTest(unittest.TestCase):
    def _db(self, password="good-hq-pass-123", role="sudo"):
        con = fresh_db()
        with mock.patch.dict(os.environ, {"MM_ADMIN_PASSWORD": ""}):
            server.init_db(con)
        server.create_user(con, "boss", password, role=role)
        if role == "sudo":   # a "safe" HQ account already has two-factor set up
            con.execute("UPDATE users SET totp_secret=? WHERE username='boss'", (server.totp_new_secret(),))
            con.commit()
        return con

    def test_a_safe_setup_has_no_problems(self):
        with mock.patch.object(server, "SUDO_2FA", True):
            self.assertEqual(server.hosting_problems(self._db()), [])

    def test_two_factor_switched_off_is_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", False):
            self.assertTrue(any("MM_SUDO_2FA" in p for p in server.hosting_problems(self._db())))

    def test_no_hq_account_is_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", True):
            self.assertTrue(any("add-sudo" in p for p in server.hosting_problems(self._db(role="facilitator"))))

    def test_the_old_default_password_is_a_problem(self):
        with mock.patch.object(server, "SUDO_2FA", True):
            con = self._db()
            server.create_user(con, "admin", "p4ssw0rd")
            self.assertTrue(any("'admin'" in p for p in server.hosting_problems(con)))


if __name__ == "__main__":
    unittest.main()
