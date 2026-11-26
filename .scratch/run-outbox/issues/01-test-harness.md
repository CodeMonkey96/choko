# 01: Set up the test harness

**What to build:** The project gets its first tests. There's a Node test runner for the front end and a Python standard-library test setup for the server. The server tests run against an in-memory SQLite database. Each side has one smoke test, and both run with one documented command.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Front-end tests run with Node's built-in test runner, with no new npm dependencies
- [x] Server tests run with the Python standard library and an in-memory SQLite database, never the real moneymoves database
- [x] One passing smoke test on each side
- [x] The README's run section documents how to run both suites

Parent spec: `.scratch/run-outbox/spec.md`

## Comments

- 26 Nov 2026: Done. Server harness runs the real routes over HTTP against an in-memory database; front-end harness loads a browser script into a sandboxed fake browser. One smoke test each, both passing. README documents the commands.
