# 09: Remove the old pieces (contract)

**What to build:** The profile module stops replacing the browser's fetch, and its own flush is deleted. Its run-related work moves into the Run outbox and happens explicitly at finish, once per finished run: clearing the learner's saved game, showing the sum-up card, and checking rewards. A run sent later from the queue triggers none of these. After this ticket, nothing outside the Run outbox writes to or flushes the run queue.

**Blocked by:** 05 (Budget), 06 (Scam Spotter), 07 (The Year), 08 (Send runs already queued under the old system)

**Status:** ready-for-agent

- [ ] The browser's fetch is no longer replaced anywhere
- [ ] The sum-up card and the rewards check each happen exactly once per finished run, at finish time
- [ ] Opening a game with runs still queued doesn't show a sum-up card for an old run
- [ ] No module other than the Run outbox reads or writes the run queue
- [ ] All five games still finish, save and sync correctly; the Facilitator dashboard, HQ and pilot report show no duplicate runs

Parent spec: `.scratch/run-outbox/spec.md`
