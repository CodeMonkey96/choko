# 04: Tracer bullet: Run outbox for Bank Match and JSE Climb

**What to build:** A new Run outbox module gives every game one call to finish a run, given the game ID and its result data. At finish, the run is stamped with a run ID, the learner's profile ID, the class code, the game ID and the finish time. It's added to one queue on the device and sent once, and it leaves the queue only after the server confirms it. The module flushes at page load, when the device comes back online, and right after a finish, with only one flush at a time. It talks to the server and device storage through two small adapters (HTTP and browser storage for real; in-memory for tests). Bank Match and JSE Climb use it through the money engine's save. The old fetch replacement still exists at this stage, but it must not overwrite the learner stamped on the run.

**Blocked by:** 01 (Set up the test harness), 03 (Server ignores a repeated upload of the same run)

**Status:** ready-for-agent

- [ ] Finishing Bank Match or JSE Climb online stores exactly one run on the server, credited to the learner who played
- [ ] Finishing offline and reconnecting stores exactly one run
- [ ] A run finished offline by learner A stays credited to A after Switch player to learner B
- [ ] Repeated page loads and online events never send a run twice
- [ ] A failed upload keeps the run queued, and the retry succeeds without a duplicate
- [ ] Node tests cover each case through the finish interface using in-memory adapters

Parent spec: `.scratch/run-outbox/spec.md`
