# 03: Server ignores a repeated upload of the same run

**What to build:** A finished run can carry a run ID. When the server receives a run ID it already has, it returns success with the existing record and doesn't create a second row, so a retry from a device is always safe. Runs without an ID (older clients) are still saved as today. The server keeps the learner and class stamped on the run instead of taking them from the current session, after checking that the profile exists.

**Blocked by:** 01 (Set up the test harness)

**Status:** ready-for-agent

- [x] The runs table has a run ID column with a uniqueness rule; existing rows and databases migrate without data loss
- [x] Posting the same run ID twice results in exactly one stored run and a success response both times
- [x] A run posted without an ID is still stored
- [ ] A run stamped with a profile that doesn't exist is rejected with a clear error
- [ ] Server tests cover all of the above at the save-run endpoint

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Run IDs, the uniqueness rule, the migration and the duplicate check are done, with server tests for: same ID twice stores one run, runs without an ID still save, a malformed ID is refused, an older database upgrades and keeps its runs.
- **Open question (not built):** "reject a run stamped with a profile that doesn't exist". Learners who join offline get a made-up `local-...` ID the server has never seen. Today those runs are saved with no learner attached. Rejecting them would make the outbox retry them forever. Decide before ticket 04: keep saving them unattributed (current behaviour), or link offline learners to a server profile when they next go online.
