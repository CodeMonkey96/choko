import sqlite3
import unittest
from tests.server.harness import ChokoTestServer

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

    def test_a_malformed_run_id_is_refused(self):
        with ChokoTestServer() as srv:
            status, _ = srv.post("/api/runs", dict(RUN, run_id="bad id; drop"))
            srv.login_as_admin()
            runs = srv.runs("bank-match")
        self.assertEqual(status, 400)
        self.assertEqual(runs, [])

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
