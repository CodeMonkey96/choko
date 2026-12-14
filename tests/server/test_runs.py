import sqlite3
import unittest
from tests.server.harness import ChokoTestServer, server

RUN = {"game": "bank-match", "name": "Lerato", "class_code": "FIN89", "data": {"score": 42}}


class SaveRunTest(unittest.TestCase):
    def test_same_run_id_sent_twice_is_stored_once(self):
        with ChokoTestServer() as srv:
            first, _ = srv.post("/api/runs", dict(RUN, run_id="r-0001-abcdef"))
            second, _ = srv.post("/api/runs", dict(RUN, run_id="r-0001-abcdef"))
            srv.login_as_admin()
            runs = srv.runs("bank-match")
        self.assertIn(first, (200, 201))
        self.assertIn(second, (200, 201))
        self.assertEqual(len(runs), 1)

    def test_runs_without_an_id_are_still_each_stored(self):
        with ChokoTestServer() as srv:
            a, _ = srv.post("/api/runs", RUN)
            b, _ = srv.post("/api/runs", RUN)
            srv.login_as_admin()
            runs = srv.runs("bank-match")
        self.assertEqual((a, b), (201, 201))
        self.assertEqual(len(runs), 2)

    def test_a_run_with_a_malformed_id_is_still_saved_once_without_it(self):
        # Refusing it would leave the device retrying the same upload forever.
        with ChokoTestServer() as srv:
            status, _ = srv.post("/api/runs", dict(RUN, run_id="bad id; drop"))
            srv.login_as_admin()
            runs = srv.runs("bank-match")
        self.assertEqual(status, 201)
        self.assertEqual(len(runs), 1)

    def test_the_learner_on_the_run_is_kept_whoever_is_signed_in(self):
        with ChokoTestServer() as srv:
            srv.set_code("FIN89", "middle")
            _, joined = srv.post("/api/join", {"code": "FIN89", "name": "Thandi", "pin": "4817", "grade": 9, "age_years": 14})
            srv.login_as_admin()
            srv.post("/api/runs", {"game": "bank-match", "profile_id": joined["id"], "run_id": "r-0003-abcdef",
                                   "data": {"score": 9}})
            runs = srv.runs("bank-match")
        self.assertEqual([(r["profile_id"], r["name"]) for r in runs], [(joined["id"], "Thandi")])

    def test_repeated_uploads_do_not_use_up_the_rate_limit(self):
        # A classroom shares one IP, so a device catching up on a backlog must not be slowed by repeats.
        saved = server.RUNS_PER_MINUTE
        server.RUNS_PER_MINUTE = 2
        try:
            with ChokoTestServer() as srv:
                statuses = [srv.post("/api/runs", dict(RUN, run_id="r-0004-abcdef"))[0] for _ in range(4)]
        finally:
            server.RUNS_PER_MINUTE = saved
        self.assertNotIn(429, statuses)

    def test_an_existing_database_upgrades_and_keeps_its_runs(self):
        old = sqlite3.connect(":memory:", check_same_thread=False)
        old.executescript("""
            CREATE TABLE runs (id INTEGER PRIMARY KEY AUTOINCREMENT, game TEXT NOT NULL,
                player_name TEXT NOT NULL DEFAULT '', data TEXT NOT NULL, created_at TEXT NOT NULL,
                class_code TEXT NOT NULL DEFAULT '', profile_id TEXT NOT NULL DEFAULT '');
            INSERT INTO runs(game, player_name, data, created_at, class_code)
                VALUES('bank-match', 'Sipho', '{"score": 7}', '2026-10-01T09:00:00Z', 'FIN89');
        """)
        with ChokoTestServer(con=old) as srv:
            srv.post("/api/runs", dict(RUN, run_id="r-0002-abcdef"))
            srv.post("/api/runs", dict(RUN, run_id="r-0002-abcdef"))
            srv.login_as_admin()
            names = sorted(r["name"] for r in srv.runs("bank-match"))
        self.assertEqual(names, ["Lerato", "Sipho"])


if __name__ == "__main__":
    unittest.main()
