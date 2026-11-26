# Spec: One Run outbox for every Choko game

26 Nov 2026 · Labels: `ready-for-agent` (to apply once the issue tracker is set up)

## Problem Statement

When a learner finishes a game, the result (a "run") is supposed to reach the server once, credited to that learner. Today that doesn't reliably happen:

- **Duplicate runs.** Three games (Budget, Scam Spotter, The Year) each carry their own outbox for unsent runs. Bank Match and JSE Climb use the shared money engine's save, and the profile module has a third flush. All of them read and empty the same storage queue on the device. When a game page opens, two flushes can upload the same queued run, so it's counted twice.
- **Runs credited to the wrong learner.** Queued runs don't record who played. The learner is attached only when the run is sent, so if a run is finished offline and someone presses "Switch player" before it syncs, the next learner gets the credit.
- **Hidden side effects.** The profile module replaces the browser's `fetch` so that any send to the runs endpoint quietly adds the learner and class, clears the saved game, shows the sum-up card and checks rewards. Nothing in a game's code shows this happens. A game's own outbox flush can also bring up the sum-up card for an old run when the page loads.
- **Copied facilitator code inside games.** The same three games each contain an identical copy of the facilitator login and results dashboard. Those copies ignore two-factor login, so the page thinks the facilitator is signed in and then fails. They also ship the demo password in code that every learner's browser downloads.

Teachers see wrong finish counts, rewards go to the wrong learner, and the impact numbers in the facilitator dashboard, HQ and the pilot report for Absa are inflated or misattributed.

## Solution

Every game hands its finished run to one Run outbox module with a single call. That module owns everything after "the game is over":

- It records the learner, class and game at the moment the run finishes.
- It keeps one queue of unsent runs on the device.
- It sends each run once, and retries until the server confirms it.
- It shows the sum-up card and checks rewards exactly once per finished run.

The server gives each run an ID it can recognise, so a repeated upload is ignored instead of saved twice. The facilitator login and dashboard copied into the games are deleted. Facilitators use the Facilitator page, which already handles two-factor login. The old standalone game copies at the top of the project folder are deleted too.

## User Stories

**Learners**

1. As a learner, I want my finished game saved once, so that my results and badges are counted correctly.
2. As a learner, I want a game I finish offline to be credited to me, so that my progress isn't lost or given to someone else.
3. As a learner on a shared phone, I want my offline results to stay mine after a friend presses "Switch player", so that we each keep our own progress.
4. As a learner, I want my results to upload by themselves when the phone is back online, so that I don't have to do anything.
5. As a learner, I want the sum-up card to appear once, straight after I finish, so that it doesn't pop up again when I open a game later.
6. As a learner, I want new badges and level-ups to be announced once, so that rewards feel real and not repeated.
7. As a learner, I want my saved in-progress game cleared once I finish, so that "Continue" doesn't bring back a finished game.
8. As a learner, I want finishing a game to work exactly the same in every game, so that nothing feels broken in one of them.
9. As a learner, I want a result to be kept if the upload fails halfway, so that a weak connection never loses it.
10. As a learner, I want a slow upload not to stop me starting the next game, so that I can keep playing.

**Facilitators**

11. As a facilitator, I want each learner's finished games counted once, so that finish rates on my dashboard are true.
12. As a facilitator, I want offline results to show under the learner who played, so that I can support the right learner.
13. As a facilitator, I want to sign in only on the Facilitator page, which handles two-factor login, so that signing in always works.
14. As a facilitator, I want game pages to stop offering a separate staff login, so that learners never see staff tools.
15. As a facilitator, I want the quiz-gain and health numbers in my dashboard to be free of duplicates, so that what I report to my school is accurate.

**HQ and sponsor reporting**

16. As an HQ user, I want activity and run counts free of duplicates, so that the funnel and return rates are trustworthy.
17. As the Absa sponsor, I want the pilot report's learners, games finished and behaviour-change numbers to come from deduplicated, correctly attributed runs, so that the impact claims stand up.
18. As the founder, I want the demo password out of every learner-facing script, so that a security review of the pilot doesn't fail.

**Developers and future games**

19. As a developer adding a new game, I want to call one finish function and nothing else, so that a new game can't get saving wrong.
20. As a developer, I want no replacement of the browser's `fetch`, so that what a game does is visible in its own code.
21. As a developer, I want the Run outbox testable without a browser or a server, so that sync bugs are caught before a pilot.
22. As a developer, I want the server to ignore a repeated upload of the same run, so that a client retry is always safe.
23. As a developer, I want old runs already queued on learners' devices before this change to be sent once and not lost, so that the upgrade loses no data.

## Implementation Decisions

**The Run outbox module (new, front end)**

- One shared module that every game page loads. Its interface is a single call: finish the run, given the game ID and the run's data. Everything else is internal.
- When a run finishes, the module stamps it with a run ID that's unique across devices, the learner's profile ID, the class code, the game ID and the finish time, and puts it in one queue on the device. The stamped learner is never changed after that, so switching player can't move the credit.
- The module flushes the queue at page load, when the device comes back online, and straight after a run finishes. Only one flush runs at a time. A run leaves the queue only after the server confirms it.
- After a run finishes, the module explicitly clears that learner's saved game, shows the sum-up card and checks rewards, once per run, at finish time and not at sync time. A run sent later from the queue triggers none of these.
- The module talks to the server and to device storage through two small adapters. The real ones are HTTP and the browser's local storage; tests use in-memory ones. Two adapters make the seam real.
- **Migration:** on first load after the change, the module takes any runs already in the old queue, marks them as needing a learner, sends each once, and empties the old queue. Old queued runs that never recorded a learner are sent the way they are today, tagged as having no attribution, rather than guessing a learner.

**Changes to existing modules**

- **Profile module:** stop replacing the browser's `fetch`. Its run-related work (stamping the learner, clearing the save, sum-up, rewards) moves into the Run outbox. Its own flush is removed.
- **Money engine (Bank Match, JSE Climb):** its save-run function calls the Run outbox instead of queueing and sending itself.
- **Budget, Scam Spotter, The Year:** delete their own `api` wrapper, outbox, flush, health check, facilitator login and in-game results dashboard. On finish they call the Run outbox. Any in-game link for staff goes to the Facilitator page.
- **The Year:** its save key becomes per learner, like the other games, so that one learner can't resume another's year on a shared device. It still keeps its own save format.
- **Root folder:** delete the old standalone copies of The Year, Scam Spotter and Budget at the top of the project folder.
- **Demo password:** remove it from all learner-facing scripts. The offline demo login for the Facilitator page stays, kept only in the Facilitator page.

**Server**

- The runs table gets a run ID column with a uniqueness rule. Saving a run with an ID the server already has returns success with the existing record, and doesn't create a new row. Runs without an ID (from old clients) are still accepted, as today.
- The server trusts the learner and class stamped in the run and checks the profile exists. It doesn't take them from the current session.
- Reward calculation, the leaderboard, CSV exports and dashboards need no change. They automatically see deduplicated data.

**Run record (what the Run outbox sends)**

- run ID, game ID, profile ID (or "unattributed" for migrated runs), class code, finish time, and the game's own result data, unchanged.

## Testing Decisions

- A good test checks behaviour a learner, teacher or sponsor would notice: how many runs the server holds, and who they're credited to. It also checks whether the sum-up card and rewards appeared, and how many times. It never checks internal state or private functions.
- **Main seam, the Run outbox's finish interface:** tested in Node with in-memory server and storage adapters. Cases:
    - A run finished online reaches the server once.
    - A run finished offline syncs once when the connection returns.
    - A run finished offline by learner A stays credited to A after a switch to learner B.
    - Two page loads and repeated online events never send a run twice.
    - An upload that fails halfway keeps the run queued, and the retry succeeds without a duplicate.
    - The sum-up card and rewards fire exactly once per finished run, and never for a run sent later from the queue.
    - Old-format queued runs are migrated and sent once.
- **Second seam, the server's save-run endpoint:** tested in Python against an in-memory SQLite database. Cases:
    - Saving the same run ID twice leaves one row.
    - A run without an ID is still saved.
    - The stamped learner is kept even when the session belongs to someone else.
- **Optional third check:** a browser test that plays one real game page to the end. It confirms the page uses the Run outbox and no old saving code. Add it only if the first two seams prove not to be enough.
- **Prior art:** none yet. The project has no tests. These become the first tests, and a test runner (Node's built-in one for the front end, the Python standard library for the server) needs setting up first.

## Out of Scope

- Merging the two money engines, the shared list of games, a standard run format on the server, and the server access checks. Those are separate candidates from the architecture review.
- Queueing activity events offline (game opened, hints, predictions, notes). Those are still lost offline. A natural follow-up.
- Moving learner profiles, XP or The Year's separate XP system to the server.
- Changing the service worker's page cache.
- Changing how facilitators sign in on the Facilitator page itself.
- Fixing the class-ownership check on the drop-off funnel endpoint. That's a separate, small fix to do soon.

## Further Notes

- From the architecture review of 26 Nov 2026 (candidates 1 and 3).
- This should be done before any pilot whose numbers go into the Absa pitch, because duplicate and misattributed runs inflate the impact figures.
- Set up the issue tracker (run the setup skill) to publish this with the `ready-for-agent` label.
- Put f4 under git before starting, so that the change can be reviewed against a baseline.
