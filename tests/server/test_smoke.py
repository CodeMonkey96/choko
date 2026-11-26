import unittest
from tests.server.harness import ChokoTestServer


class SmokeTest(unittest.TestCase):
    def test_server_reports_healthy(self):
        with ChokoTestServer() as srv:
            status, body = srv.get("/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(body, {"ok": True, "app": "moneymoves"})


if __name__ == "__main__":
    unittest.main()
