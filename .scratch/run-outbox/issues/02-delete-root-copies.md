# 02: Delete the standalone game copies in the root folder

**What to build:** The old standalone copies of The Year, Scam Spotter and Budget at the top of the project folder are deleted. They don't use the shared modules, would be blocked by the content security policy, and two are still branded MoneyMoves. Every game keeps loading from the public folder as before.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The three root-level game HTML copies are removed
- [x] All five games, the Facilitator page and HQ still load and play from the server
- [x] No README or doc still tells anyone to edit the root copies

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: README no longer points at the root copies. A new browser test loads every page from the server with no script errors.
- **Still to do by hand:** delete the three files (Claude can't delete on your Mac from here): `git rm money-year.html scam-spotter.html data-airtime-budget.html` in the f4 folder (the root copies, not the ones in public/).
