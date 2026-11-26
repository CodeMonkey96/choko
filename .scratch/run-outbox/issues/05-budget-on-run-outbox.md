# 05: Move Budget to the Run outbox and delete its copied teacher code

**What to build:** The Budget game finishes its runs through the Run outbox. Its own outbox, flush, server helper, health check, in-game staff login and results dashboard are deleted, along with the demo password in its script. Any in-game link for staff goes to the Facilitator page, which handles two-factor login.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [ ] A finished Budget run reaches the server once, credited to the right learner, online and offline
- [ ] Budget's script no longer contains its own outbox, staff login, dashboard or demo password
- [ ] Staff are sent to the Facilitator page from Budget
- [ ] Budget still plays end to end in every difficulty and age group

Parent spec: `.scratch/run-outbox/spec.md`
