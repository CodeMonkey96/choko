"""Learners give their grade and age on the welcome page; teachers and HQ can see them."""
import unittest
from tests.server.harness import ChokoTestServer

JOIN = {"code": "FIN89", "name": "Thandi", "pin": "4817"}


class GradeAgeTest(unittest.TestCase):
    def test_a_new_learner_must_give_grade_and_age(self):
        with ChokoTestServer() as srv:
            srv.set_code("FIN89", "middle")
            status, body = srv.post("/api/join", JOIN)
        self.assertEqual((status, body["error"]), (400, "need_grade_age"))

    def test_a_grade_outside_the_class_age_group_is_refused(self):
        with ChokoTestServer() as srv:   # FIN89 is Grade 8–9
            srv.set_code("FIN89", "middle")
            status, body = srv.post("/api/join", dict(JOIN, grade=11, age_years=16))
        self.assertEqual((status, body["error"], body["grades"]), (400, "bad_grade", [8, 9]))

    def test_an_impossible_age_is_refused(self):
        with ChokoTestServer() as srv:
            srv.set_code("FIN89", "middle")
            status, body = srv.post("/api/join", dict(JOIN, grade=9, age_years=3))
        self.assertEqual((status, body["error"]), (400, "bad_age"))

    def test_teachers_and_hq_see_grade_and_age(self):
        with ChokoTestServer() as srv:
            srv.set_code("FIN89", "middle")
            status, joined = srv.post("/api/join", dict(JOIN, grade=9, age_years=14))
            self.assertEqual((status, joined["grade"], joined["age_years"]), (200, 9, 14))
            srv.login_as_admin()
            staff = srv.get("/api/staff/summary")[1]["players"]
            hq = srv.get("/api/sudo/overview")[1]["players"]
            player = srv.get("/api/sudo/player?id=" + joined["id"])[1]["player"]
        for p in (staff[0], hq[0], player):
            self.assertEqual((p["grade"], p["age_years"]), (9, 14))
        self.assertNotIn("pin_hash", player)

    def test_a_returning_learner_can_sign_in_without_them_and_keeps_them(self):
        with ChokoTestServer() as srv:
            srv.set_code("FIN89", "middle")
            srv.post("/api/join", dict(JOIN, grade=8, age_years=13))
            status, again = srv.post("/api/join", JOIN)
            self.assertEqual(status, 200)
            moved, _ = srv.post("/api/join", dict(JOIN, grade=9, age_years=14))
            srv.login_as_admin()
            p = srv.get("/api/staff/summary")[1]["players"][0]
        self.assertEqual((p["grade"], p["age_years"]), (9, 14))

    def test_older_learners_without_a_grade_still_show(self):
        with ChokoTestServer() as srv:
            srv.con.execute("INSERT INTO profiles(id,name,name_key,group_code,created_at,last_seen) VALUES('old-profile-0001','Sipho','sipho','FIN89','2026-10-01','2026-10-01')")
            srv.con.commit()
            srv.login_as_admin()
            p = srv.get("/api/staff/summary")[1]["players"][0]
        self.assertEqual((p["grade"], p["age_years"]), (0, 0))


if __name__ == "__main__":
    unittest.main()
