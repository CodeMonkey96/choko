# 05: Move Budget to the Run outbox and delete its copied teacher code

**What to build:** The Budget game finishes its runs through the Run outbox. Its own outbox, flush, server helper, health check, in-game staff login and results dashboard are deleted, along with the demo password in its script. Any in-game link for staff goes to the Facilitator page, which handles two-factor login.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [x] A finished Budget run reaches the server once, credited to the right learner, online and offline
- [x] Budget's script no longer contains its own outbox, staff login, dashboard or demo password
- [x] Staff are sent to the Facilitator page from Budget
- [ ] Budget still plays end to end in every difficulty and age group

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done, test-first, with real-browser tests (`tests/browser/`): headless Chrome against a temporary server, finishing the game through Budget's own save/restore and its Next button. The offline-then-switch-player test failed on the old code (run credited to the second learner) and passes now; a game finished online is saved once, and a reload doesn't resend it.
- Deleted from Budget: its server helper, outbox and flush, health check, staff login (with the demo password), and the in-game results dashboard (about 115 lines). "Facilitator view" now opens facilitator.html. Budget keeps its own copy of runs on the device (`moneymoves_runs_v1`) because the Facilitator page's offline demo reads it.
- Not fully checked: "still plays end to end in every difficulty and age group". The tests finish one game on Easy; play each level by hand before a pilot.
