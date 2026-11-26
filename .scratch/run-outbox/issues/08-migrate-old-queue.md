# 08: Send runs already queued under the old system

**What to build:** On first load after the upgrade, the Run outbox takes any runs waiting in the old shared queue, sends each one once, and empties the old queue. Old runs never recorded a learner, so they're sent tagged as unattributed instead of guessing a learner. Nothing waiting on a device is lost in the upgrade.

**Blocked by:** 04 (Tracer bullet: Run outbox for Bank Match and JSE Climb)

**Status:** ready-for-agent

- [x] Runs in the old queue are each sent exactly once and the old queue ends up empty
- [x] Migrated runs without a recorded learner are marked unattributed, not credited to the current learner
- [x] Migration runs once per device and is safe if the page reloads mid-way
- [x] Node tests cover migration through the Run outbox's interface

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done, test-first in Node. When a page's Run outbox starts, runs in the old shared queue move into the new one, unattributed, and the old queue is removed. Each moved run gets an ID made from its content and position, so a repeat after an interrupted page load can't be queued twice, and the server ignores a resend.
