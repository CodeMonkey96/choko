# 02: Delete the standalone game copies in the root folder

**What to build:** The old standalone copies of The Year, Scam Spotter and Budget at the top of the project folder are deleted. They don't use the shared modules, would be blocked by the content security policy, and two are still branded MoneyMoves. Every game keeps loading from the public folder as before.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The three root-level game HTML copies are removed
- [ ] All five games, the Facilitator page and HQ still load and play from the server
- [ ] No README or doc still tells anyone to edit the root copies

Parent spec: `.scratch/run-outbox/spec.md`
