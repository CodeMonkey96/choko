# 07: Move The Year to the Run outbox and give each learner their own save

**What to build:** The same change as ticket 05, for The Year. In addition, The Year's in-progress save is kept separately for each learner, like the other games, so one learner can't resume another's year on a shared device. The Year keeps its own save format.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [x] A finished Year run reaches the server once, credited to the right learner, online and offline
- [x] The Year's script no longer contains its own outbox, staff login, dashboard or demo password
- [x] Two learners on one device each see only their own in-progress year
- [x] An existing in-progress year on a device is still offered to the learner who was signed in when it was saved

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done, test-first with real-browser tests (played into month 1, fast-forwarded the saved year to month 12, then Continue → next month → final quiz). Saves through the Run outbox; staff login, demo password, in-game dashboard, its facilitator discussion guide, common-mistakes and drop-off panels removed (1,230 → 1,085 lines); those live on the Facilitator page.
- Kept: the class leaderboard and playtest progress reporting, which still use a small server helper (checked in the browser).
- Saved year is now per learner. A year saved by the previous version (one per device) is handed to the learner whose name and class it carries the next time they open The Year; anyone else doesn't see it.
