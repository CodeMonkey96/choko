# 04: Tracer bullet: Run outbox for Bank Match and JSE Climb

**What to build:** A new Run outbox module gives every game one call to finish a run, given the game ID and its result data. At finish, the run is stamped with a run ID, the learner's profile ID, the class code, the game ID and the finish time. It's added to one queue on the device and sent once, and it leaves the queue only after the server confirms it. The module flushes at page load, when the device comes back online, and right after a finish, with only one flush at a time. It talks to the server and device storage through two small adapters (HTTP and browser storage for real; in-memory for tests). Bank Match and JSE Climb use it through the money engine's save. The old fetch replacement still exists at this stage, but it must not overwrite the learner stamped on the run.

**Blocked by:** 01 (Set up the test harness), 03 (Server ignores a repeated upload of the same run)

**Status:** ready-for-agent

- [x] Finishing Bank Match or JSE Climb online stores exactly one run on the server, credited to the learner who played
- [x] Finishing offline and reconnecting stores exactly one run
- [x] A run finished offline by learner A stays credited to A after Switch player to learner B
- [x] Repeated page loads and online events never send a run twice
- [x] A failed upload keeps the run queued, and the retry succeeds without a duplicate
- [x] Node tests cover each case through the finish interface using in-memory adapters

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done, test-first. New Run outbox module (`ChokoRunOutbox.create({send, storage, player})` → `finish(game, data)`, `flush()`; the page's own instance is `window.ChokoRuns`). Runs are stamped at finish with a run ID, learner, class, name and time, kept in their own queue (`choko_run_outbox_v1`, so the old flushers never touch them), and flushed on page load, when back online, and after each finish, with one flush at a time. Bank Match and JSE Climb use it through the money engine's save.
- Old fetch replacement: it no longer overwrites a learner already on the run, and it only clears the saved game of the learner who finished it (it used to wipe whoever was signed in at sync time).
- 8 Node tests at the finish interface and through the money engine's save, with the real profile module loaded; each change was seen failing first. Checked in headless Chrome against the real server: one run stored, credited to the learner, with its run ID.
- Left for ticket 09: a queued run sent at page load can still bring up the sum-up card for an old run on the same game page (the fetch replacement's side effects).
