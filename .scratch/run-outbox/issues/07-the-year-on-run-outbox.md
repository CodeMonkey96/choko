# 07: Move The Year to the Run outbox and give each learner their own save

**What to build:** The same change as ticket 05, for The Year. In addition, The Year's in-progress save is kept separately for each learner, like the other games, so one learner can't resume another's year on a shared device. The Year keeps its own save format.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [ ] A finished Year run reaches the server once, credited to the right learner, online and offline
- [ ] The Year's script no longer contains its own outbox, staff login, dashboard or demo password
- [ ] Two learners on one device each see only their own in-progress year
- [ ] An existing in-progress year on a device is still offered to the learner who was signed in when it was saved

Parent spec: `.scratch/run-outbox/spec.md`
