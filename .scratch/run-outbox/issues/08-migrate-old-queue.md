# 08: Send runs already queued under the old system

**What to build:** On first load after the upgrade, the Run outbox takes any runs waiting in the old shared queue, sends each one once, and empties the old queue. Old runs never recorded a learner, so they're sent tagged as unattributed instead of guessing a learner. Nothing waiting on a device is lost in the upgrade.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [ ] Runs in the old queue are each sent exactly once and the old queue ends up empty
- [ ] Migrated runs without a recorded learner are marked unattributed, not credited to the current learner
- [ ] Migration runs once per device and is safe if the page reloads mid-way
- [ ] Node tests cover migration through the Run outbox's interface

Parent spec: `.scratch/run-outbox/spec.md`
