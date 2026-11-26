# 09: Remove the old pieces (contract)

**What to build:** The profile module stops replacing the browser's fetch, and its own flush is deleted. Its run-related work moves into the Run outbox and happens explicitly at finish, once per finished run: clearing the learner's saved game, showing the sum-up card, and checking rewards. A run sent later from the queue triggers none of these. After this ticket, nothing outside the Run outbox writes to or flushes the run queue.

**Blocked by:** 05 (Budget), 06 (Scam Spotter), 07 (The Year), 08 (Send runs already queued under the old system)

**Status:** ready-for-agent

- [x] The browser's fetch is no longer replaced anywhere
- [x] The sum-up card and the rewards check each happen exactly once per finished run, at finish time
- [x] Opening a game with runs still queued doesn't show a sum-up card for an old run
- [x] No module other than the Run outbox reads or writes the run queue
- [x] All five games still finish, save and sync correctly; the Facilitator dashboard, HQ and pilot report show no duplicate runs

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done, test-first. The profile module no longer replaces fetch and has no flush of its own; the money engine's fallback queue is gone. The Run outbox reports each finish once, straight away (`onFinish(run, {uploaded})`); the profile module's `finished()` clears that learner's saved game, shows the sum-up card, and checks badges once the upload succeeds. A slow upload holds nothing up.
- Found and fixed on the way: a run finished just as an empty upload was wrapping up (e.g. on page load) waited for the next flush instead of going straight away.
- The 'no sum-up card for an old run' browser test passed before the change too (the page-load sync already ran before the old fetch replacement existed); it now guards it.
