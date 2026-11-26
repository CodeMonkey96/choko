# Choko v1 Spec

26 Nov 2026 · Tebogo Oldjohn

Live version: https://claude.ai/artifact/EC6F6MUD2k58ycNzVoLS7s

## Problem Statement

South African learners in Grades 4–12 rarely get financial literacy that is engaging, in their home language, or playable on the devices they actually have. Teachers have little time or material for it, and most schools cannot pay for software.

- Content is mostly English, formal and textbook-style, so it misses younger learners and learners who think in Setswana, Sesotho or isiZulu.
- School computer labs are often unavailable, data is expensive, and learners share older Android phones.
- Teachers cannot show anyone, such as a principal or a sponsor, whether learners actually improved.
- A sponsor like Absa wants measurable youth reach and B-BBEE socio-economic development impact, but has no ready, local, co-brandable product to fund.

## Solution

Choko is a set of short financial literacy games for Grades 4–12. It runs offline on cheap Android phones, is free to schools, and is paid for by Absa as a co-branded programme: "Choko, powered by Absa".

- **Three grade bands:** Grade 4–7, Grade 8–9 and Grade 10–12, each with 3–4 games plus short lessons, mapped to CAPS topics. That makes 9–12 games in total.
- **Four languages:** English, Setswana, Sesotho and isiZulu, each checked by a native-speaking reviewer.
- **Teacher-led:** a teacher creates a class, and learners join with a class code and a nickname. No learner personal information is stored.
- **Proof of impact:** the teacher starts a quiz in the app before and after each game, and sees each class's results on a dashboard.
- **Offline first:** learners play without data, and progress syncs when the device next connects.

## User Stories

**Learners**

1. As a learner, I want to join my class with a code and a nickname, so that I can start playing without an email or ID number.
2. As a learner, I want to play on my own or a shared Android phone, so that I don't need a computer lab.
3. As a learner, I want the game to work without data, so that playing costs me nothing.
4. As a learner, I want my progress saved when I'm offline, so that I don't lose it if I close the app.
5. As a learner, I want my progress to sync when I'm back online, so that my teacher sees what I've done.
6. As a learner, I want to choose English, Setswana, Sesotho or isiZulu, so that I can learn in the language I think in.
7. As a learner, I want to switch language at any time, so that I can check a word I don't understand.
8. As a learner in Grade 4–7, I want bright, simple games about needs vs wants, saving and earning, so that money ideas feel like play.
9. As a learner in Grade 8–9, I want games about budgeting, interest and banking basics, so that I understand how money works day to day.
10. As a learner in Grade 10–12, I want games about credit, debt, tax, investing and my first payslip, so that I'm ready for adult money decisions.
11. As a learner, I want only the games for my grade band, so that the content isn't too childish or too hard.
12. As a learner, I want a short lesson before each game, so that I understand the idea I'm about to practise.
13. As a learner, I want instant feedback on my choices in a game, so that I learn from mistakes.
14. As a learner, I want to see which games I've finished, so that I know what to play next.
15. As a learner, I want to replay a game, so that I can improve my score.
16. As a learner, I want to answer a short quiz when my teacher starts one, so that I can show what I learned.
17. As a learner, I want the app to be quick on an old phone, so that it doesn't freeze or use all my storage.
18. As a learner, I want to install it from a link like an app, so that I don't need the Play Store.

**Teachers**

19. As a teacher, I want to create a class for a grade band, so that my learners see the right games.
20. As a teacher, I want a class code to share on the board, so that learners can join in seconds.
21. As a teacher, I want to see a list of nicknames in my class, so that I know who has joined.
22. As a teacher, I want to remove a nickname from my class, so that I can fix mistakes or duplicates.
23. As a teacher, I want to start the before-game quiz for my class, so that I capture a baseline.
24. As a teacher, I want to start the after-game quiz, so that I can measure improvement.
25. As a teacher, I want a class dashboard of quiz results and games completed, so that I can see who needs help.
26. As a teacher, I want the dashboard to show before-vs-after improvement per game, so that I can report impact to my principal.
27. As a teacher, I want to see which CAPS topic each game covers, so that I can fit it into my lesson plans.
28. As a teacher, I want to run Choko with a projector for the whole class, so that it works even when few learners have phones.
29. As a teacher, I want quizzes to work offline and sync later, so that poor connectivity doesn't lose results.
30. As a teacher, I want to manage more than one class, so that I can use Choko across the grades I teach.

**Content and language reviewers**

31. As a teacher advisor, I want to review each game's content against CAPS before release, so that it is accurate and on-curriculum.
32. As a teacher advisor, I want to mark a game as approved, so that the founder knows it can ship.
33. As a translation reviewer, I want to see the English source next to each translation, so that I can check meaning and tone.
34. As a translation reviewer, I want to edit translated text without touching game code, so that fixes are quick.
35. As a translation reviewer, I want a shared glossary of finance terms per language, so that the same word is used everywhere.
36. As a translation reviewer, I want to mark a language as approved per game, so that unreviewed text never reaches learners.

**Sponsor (Absa)**

37. As the sponsor, I want the app co-branded "Choko, powered by Absa", so that learners and schools see who funds it.
38. As the sponsor, I want aggregate impact reports (learners reached, games completed, quiz improvement) by school and grade, so that I can report CSI and B-BBEE impact.
39. As the sponsor, I want those reports to contain no learner personal information, so that we meet POPIA.
40. As the sponsor, I want a live demo on a cheap Android phone, offline, so that I can see it works in real schools.
41. As the sponsor, I want the theme swappable without a rebuild, so that branding changes are cheap.

**Founder and operator**

42. As the founder, I want to add a game without changing the platform, so that I can grow from 3 to 12 games.
43. As the founder, I want all text in translation files, so that adding a language doesn't touch game code.
44. As the founder, I want automatic nightly backups, so that a home-machine failure doesn't lose school data.
45. As the founder, I want the backend reachable only through a secure tunnel, so that my home network isn't exposed.
46. As the founder, I want a clean data model, so that moving to Postgres or a bank's hosting later is a migration, not a rewrite.
47. As the founder, I want to switch a theme per client, so that a second sponsor can license Choko later.

## Implementation Decisions

**Platform**

- An installable progressive web app (PWA), mobile-first and tuned for low-end Android. No native app and no app store in v1.
- PocketBase is the backend, self-hosted on the founder's spare machine and reached through a Cloudflare Tunnel. The admin panel and database are never exposed publicly. Backups run nightly to separate storage.
- The data model is kept relational and portable, so a later move to Postgres or self-hosted Supabase is a migration.

**Modules (proposed; to confirm against the f4 prototype)**

1. **Game runtime:** loads a game definition (content, steps, scoring) and plays it. Every game plugs into the same interface, so games are content and the platform doesn't change.
2. **Content and translations:** every learner-facing string lives in per-language files keyed by ID, plus a glossary of finance terms for each language. The fallback language is English.
3. **Classes and identity:** teachers have accounts. Learners join a class with a class code and choose a nickname. There's no learner email, phone or ID.
4. **Progress and offline sync:** progress and quiz answers go to an on-device queue first, then sync to PocketBase when online. A sync replays safely if it runs twice.
5. **Quizzes:** the teacher starts a before-game or after-game quiz for a class. Each game has 3–5 questions, delivered and scored on the device.
6. **Teacher dashboard:** for each class, games completed and before-vs-after scores for each game.
7. **Sponsor reporting:** aggregate counts and improvement by school, grade band and game, with no nicknames.
8. **Theming:** logo, palette and the "powered by" line come from a theme config, so each client is a config and not a code change. Each grade band has its own palette from the earlier brief.

**Core data model**

- **School**, then **Class** (grade band, class code, teacher), then **Learner** (nickname, class only)
- **Game** (band, CAPS topic, status), **GameLocale** (language, review status)
- **Progress** (learner, game, completed, best score)
- **QuizSession** (class, game, before/after, started by), **QuizAnswer** (learner, question, correct)

**Content rules**

- No insurance content anywhere: not risk cover, funeral cover or insurance products.
- A game ships to learners only when its content has teacher-advisor approval and each language has translation-reviewer approval. Unapproved languages fall back to English.

## Testing Decisions

Tests check behaviour a learner, teacher or sponsor would notice, never internal structure. A good test plays a game or runs a sync through the module's public interface and checks the result: progress saved, score correct, text in the right language.

**Proposed seams (to confirm against the f4 codebase before building):**

1. **Game runtime interface (the main seam):** feed it a game definition and a series of learner choices, then assert the outcome, score and feedback. One seam covers all 9–12 games, because games are content.
2. **Sync boundary:** queue progress and quiz answers offline, reconnect, and assert that the server holds exactly one copy. This covers duplicate sends and interrupted syncs.
3. **Reporting queries:** seed classes and quiz sessions, then assert the teacher dashboard and sponsor report numbers, including before-vs-after improvement and no nicknames in sponsor output.

**Also tested at those seams:**

- Language fallback: a game with an unapproved translation shows English.
- Release gate: an unapproved game never appears for learners.
- Theme config: switching the theme changes branding without breaking any screen.

**Prior art:** none confirmed yet. The f4 prototype hasn't been reviewed for existing tests.

## Out of Scope

- Any insurance topic, and insurers as sponsors or partners.
- Native iOS or Android apps, and app-store distribution.
- Learner accounts with an email, phone, ID number, photo or full name.
- Languages beyond English, Setswana, Sesotho and isiZulu.
- Parent-facing features and parent subscriptions.
- Real money, payments, bank account linking, or any Absa product sign-up inside the app.
- Bank-grade hosting or integration with Absa systems (a later migration).
- A DBE or provincial tender (after the sponsor pilot).

## Further Notes

**Prerequisites before any pitch, LinkedIn post or demo**

- [ ] Talk to your manager in person (reminder set for 3 December, 10:30)
- [ ] Get written confirmation from Absa HR or Legal: you own the IP, it was built in your own time on your own equipment, you may pitch to Absa, no insurance, and whether a declaration is needed
- [ ] Register Choko (Pty) Ltd at CIPC
- [ ] File the CHOKO word mark in classes 9 and 41; file the logo once it's final

**Timeline**

- December: permissions, company, trade mark
- December–January: build and informal playtests
- 31 January 2027: checkpoint. If fewer than about half the games are done, pitch with the polished ones
- February: internal introductions and requests for Absa CSI meetings
- March 2027: pitch, timed with the Cabinet AI policy news

**Budget:** the year-one grant ask is about R451,770 with placeholder inputs. See `Choko-Grant-Budget.xlsx` in this folder, or the live sheet: https://claude.ai/artifact/6zXDefB5NhFEAUnEwmnE9M

**Open items**

- This spec wasn't published to an issue tracker, because none is set up. Run the setup skill to publish it with the `ready-for-agent` label.
- The test seams and module names need checking against the f4 prototype.
