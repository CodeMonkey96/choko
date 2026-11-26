# 06: Move Scam Spotter to the Run outbox and delete its copied teacher code

**What to build:** The same change as ticket 05, for Scam Spotter. It finishes through the Run outbox, and its copied outbox, staff login, results dashboard and demo password are removed.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [x] A finished Scam Spotter run reaches the server once, credited to the right learner, online and offline
- [x] Scam Spotter's script no longer contains its own outbox, staff login, dashboard or demo password
- [x] Staff are sent to the Facilitator page from Scam Spotter
- [ ] Scam Spotter still plays end to end in every difficulty and age group

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done, test-first with real-browser tests (offline + Switch player credited the wrong learner before; online saved once; Facilitator view opens facilitator.html). Removed its server helper, outbox, staff login with the demo password, and in-game dashboard (420 → 315 lines). It keeps its device copy of runs for the Facilitator page's offline demo.
- Not fully checked: every difficulty and age group (tests finish one game on Easy).
