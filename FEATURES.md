# Choko feature list

The running record of everything Choko does. Update it whenever a feature is added, changed or removed.
Status: ✅ built and tested · 🟡 built, needs review (e.g. translations) · 🔜 planned

Last updated: 14 Dec 2026 (v17)

## 1. Learners

### Getting in
| Feature | Status | Where |
|---|---|---|
| Welcome page: class code → first name → pick a game | ✅ | `index.html` |
| Same name + code = same player; progress follows them | ✅ |
| **Grade and age** picked next to the name (grades limited to the class's age group; age 8–21). Required for new learners, updated when they change; shown to teachers (Learner progress) and HQ (Players, player history) | ✅ v17 | `finlit-profile.js`, `/api/join` |
| **Secret learner PIN** (4 numbers; Grade 4–7 pick 3 pictures) so nobody can play as a classmate; locks after 5 wrong tries; teacher or HQ can reset it | ✅ v16 | welcome page, Facilitator → Learner progress, HQ |
| "Switch player" for shared devices | ✅ | `index.html` |
| Install as an app (Android button, iPhone tips) | ✅ | `manifest.webmanifest` |
| Offline play after one online visit; offline results upload later | ✅ | `sw.js`, outbox in `finlit-profile.js` |
| Languages: English, Afrikaans, isiZulu, Setswana on every learner page: menus, all 5 games' stories and choices, quizzes, Tlou, playgrounds, quest map, profile, notebook headings, certificate | 🟡 draft, needs native speakers | `finlit-i18n.js`, `public/i18n/*.js`, editable in `i18n-source/*.txt` |
| Low-data mode and read-aloud (The Year) | ✅ | `money-year.html` |
| Age-group look: Grade 4–7, 8–9, 10–12 | ✅ | `finlit-nav.js` |
| Home page: games first, then a dashed divider "Explore and practise" before the quest map and playgrounds | ✅ | `index.html` |
| "For learning only, not financial advice" note on the welcome page, JSE Climb and playgrounds | ✅ | v13 |

### Games (5)
| Game | What it teaches | Status |
|---|---|---|
| 💰 Budget | A month of pocket money, data and airtime; savings goal | ✅ |
| 📅 The Year | 12 months: income, prices, goals, scams, investing, debt help; 4 characters, year types, timed decisions. Uses the learner's Choko sign-in and language (no separate name, code or language step) | ✅ |
| 🕵️ Scam Spotter | Spot fake SMS/WhatsApp/email; find the red flags | ✅ |
| 🏦 Bank Match | Match life events to bank products; fees, credit | ✅ |
| 📈 JSE Climb | Investing over years: sectors, fees, crash and recovery, race against Lazy Lerato. **🔍 Research desk** per company: what it does, price history, past news; Easy adds what moves it, exact % moves and a hint for next year; Medium shows directions only; Hard charges R50 per report and leaves the analysis to you | ✅ |

Shared in every game:
- ❤️ Money health bar and 📊 credit score; bank vs mashonisa lenders when money runs out ✅
- Easy / Medium / Hard per game, set by the facilitator for each class ✅
- Warm-up and final quiz (Budget, The Year, Scam Spotter) with a guide character per age group ✅
- Back button with Save & exit; Continue or Start over next time; closing the tab also saves ✅
- Unlimited replays ✅

### Learning layer (v13, inspired by the CoinEasy crypto museum)
| Feature | Status | Where |
|---|---|---|
| **Tlou the elephant**, the guide ("elephant" in Setswana/Sepedi) | ✅ | `finlit-learn.js` |
| **Predict → Try → Sum up**: a guess before each game and playground, the answer afterwards | ✅ | `FLLearn.predict`, `FLLearn.sumUp` |
| **"Just remember this"** takeaway after every game and playground | ✅ | |
| **"The idea behind it"** explanation panel | ✅ | |
| **Ask Tlou**: free hints in every game (never cost points) | ✅ | bottom-left button |
| **Money notebook**: "What did you find out?" notes, saved to the profile, printable | ✅ | sum-up card, `me.html#notebook`, `map.html` |
| **What-if playgrounds** (5): Data deals, Grow your savings, Borrowing costs, Bank fees, Stay invested. Sliders, live charts, reset button | ✅ | `playground.html` |
| **Quest map**: 10 stops in 4 halls, ⭐ per game or playground finished, in order or anywhere | ✅ | `map.html` |
| Certificate unlocked on the map when all 10 stars are collected | ✅ | `map.html` → `certificate.html` |
| **Term courses**: a course per grade band per school term; "This term" stops marked on the map | ✅ | `FLLearn.COURSES` |

### Rewards
| Feature | Status |
|---|---|
| XP and 6 levels (Rookie Saver → Choko Legend) | ✅ |
| 13 badges with a pop-up when earned | ✅ |
| Profile page with badges, games, stars and notebook | ✅ `me.html` |
| Printable certificate | ✅ `certificate.html` |

## 2. Teachers and facilitators (`facilitator.html`)
| Feature | Status |
|---|---|
| Own login; each facilitator sees only their classes | ✅ |
| Create classes from 9 templates; printable code card | ✅ |
| Difficulty per game per class | ✅ |
| **Term course per class** (follow the school calendar, or pick a term) | ✅ v13 |
| Dashboard: players, activity, quiz gain, health bands, "needs attention" list | ✅ |
| Results per game with filters (CSV download is HQ only from v17) | ✅ |
| Learner progress, levels and certificates | ✅ |
| CAPS lesson packs, one per game | ✅ `lessons.html` |
| One-page pilot report for banks (blank "Prepared for/by", checked before printing) | ✅ `report.html` |

## 3. Choko team: secret HQ (`/hq.html`, sudo only)
| Feature | Status |
|---|---|
| Sort, search, dropdown filters and CSV on every table | ✅ |
| **Date range**: all time, today, 7 days, 30 days, this term (2026 DBE calendar), custom | ✅ |
| KPIs incl. return rate (came back another day / after a week), notes, hints, playgrounds | ✅ |
| **Learning impact**: quiz before → after; health, score and loan-shark use first try → latest try | ✅ |
| **Where learners get stuck**: predictions (right/wrong, most common wrong guess), most-missed quiz questions, scams that fool players, The Year's hardest decisions, health by month | ✅ |
| **School and class comparison**: finish rate, health, health gain, quiz gain, return rate | ✅ |
| **Drop-off**: where in each game players stop | ✅ |
| Players, live activity, each player's full history | ✅ |
| **Staff management**: add facilitators, reset passwords, switch accounts off/on, move a class to another facilitator | ✅ |

## 4. Security (v15, see SECURITY.md)
| Feature | Status |
|---|---|
| Two-factor login (authenticator app): required for HQ, optional for facilitators | ✅ |
| Strong password rules (10+ characters, no common passwords) | ✅ |
| Lockouts per IP and per username; real IP behind Cloudflare/Caddy | ✅ |
| Hashed session tokens, shorter HQ sessions, Secure/HttpOnly/SameSite cookies | ✅ |
| Security headers: Content-Security-Policy, no framing, HSTS, Permissions-Policy; no folder listings | ✅ |
| Security log of sign-ins, admin changes, exports, deletions, backups (HQ → 🛡️ Security) | ✅ |
| Delete one learner's data from HQ (POPIA request) | ✅ |
| Encrypted backups + restore commands; data clean-up after 2 years | ✅ |
| CSV formula-injection protection | ✅ |
| **Exports and deletes are HQ only** (CSV, clear results, delete class, funnel); teachers keep their own-class logins | ✅ v17 |
| **No default account**: first account is HQ via `add-sudo`; server refuses to start online if HQ 2FA is off, there's no HQ account, or a default password is left | ✅ v17 |
| **HQ two-factor can't be taken over online**: an HQ account without 2FA blocks start-up too; `/api/2fa/setup`/`enable` refuse sudo accounts once hosted; two-factor is set up locally with `setup-2fa` | ✅ v18 |
| **No seeded demo class codes**; `remove-demo-codes` clears old ones; existing is a start-up problem | ✅ v18 |
| **Shared-tunnel lockouts fixed**: missing `MM_TRUST_PROXY=1` is a start-up problem, and `MM_TRUST_PROXY=1` now refuses a non-loopback `--host` | ✅ v18 |
| **Guessable staff usernames flagged** (`admin`, `teacher`, same as role, ...); `rename-user` fixes them | ✅ v18 |
| Hosting guide (Cloudflare Tunnel), POPIA steps, incident plan, parent consent template | ✅ `SECURITY.md`, `docs/` |
| All scripts in files; browser runs only Choko's own scripts (strict CSP) | ✅ v16 |
| Release build: minified, copyright-stamped code (`tools/build_release.py`), LICENSE, robots.txt blocking AI crawlers | ✅ v16 |
| Register Choko name/logo as trade marks (CIPC) | 🔜 |
| Penetration test before a bank pilot | 🔜 |

## 5. Brand
| Feature | Status |
|---|---|
| Name: Choko; elephant logo with leaf ear and gold coin | ✅ |
| Pencilpete chalk wordmark | ⚠️ font is non-commercial only: buy the licence before commercial use |
| Centred header logo on every page | ✅ |

## 6. Platform
| Feature | Status |
|---|---|
| Python standard-library server + SQLite (`server.py`) | ✅ |
| Sessions, roles (facilitator / sudo), rate limits, same-origin checks | ✅ |
| HTTPS, hosting, POPIA checklist | ✅ written up in SECURITY.md; 🔜 do it on the other machine |
| Self-hosted backend on the other machine | 🔜 |

## Ideas not built yet
- More playgrounds (tax on a first payslip, insurance, stokvels)
- Translations for teacher pages (facilitator, lesson packs, pilot report) and HQ, which are English only
- Native-speaker review of all draft translations
- Stars and notebook on the certificate
- A 2027 term calendar once DBE publishes Terms 2–4

## Change log
- **v18 (14 Dec 2026):** hardening for running behind a public Cloudflare Tunnel, found by an outside check: HQ two-factor can no longer be registered online (only locally, with the new `setup-2fa` command), closing a takeover window for an HQ account that hadn't set it up yet; the three demo class codes (FIN47, FIN89, FIN1012) are no longer seeded on a new database (`remove-demo-codes` clears an old one), and offline joining on the welcome page now only works for a code this device checked online before, not a fixed hard-coded list; `MM_SECURE_COOKIES=1` without `MM_TRUST_PROXY=1` is now a start-up problem (a shared tunnel IP was locking out everyone on one person's mistakes), and `MM_TRUST_PROXY=1` refuses a non-loopback `--host`; easy-to-guess staff usernames (`admin`, `teacher`, ...) are flagged, with a new `rename-user` command to fix them.
- **v17 (14 Dec 2026):** grade and age on the welcome page, visible to teachers and HQ; hardening before hosting: no default account, exports and deletes HQ only, teachers no longer delete classes (HQ does), start-up refuses unsafe online settings. Backend stays Python + SQLite; PocketBase is a later migration.
- **v16 (26 Nov 2026):** learner PINs (fixes playing as someone else), JSE Climb research desk by difficulty, The Year joins the main sign-in and language, all scripts moved into files with a strict CSP, release build + LICENSE + robots.txt for copy protection.
- **v15 (26 Nov 2026):** security: two-factor login, password rules, per-user lockouts, hashed sessions, security headers, security log, learner data deletion, encrypted backups, clean-up, SECURITY.md hosting/POPIA/incident guide, parent consent template.
- **v14 (26 Nov 2026):** full language coverage for learners (auto-translates page content from dictionaries; game stories, choices, quizzes, Tlou, playgrounds, quest map, certificate); translation source files for native speakers; divider on the home page between games and the quest map/playgrounds.
- **v13 (26 Nov 2026):** Tlou the guide, predict → try → sum up, free hints, money notebook, 5 what-if playgrounds, quest map with stars, term courses (facilitator can set), education notes, HQ prediction stats. This feature list.
- **v12 (26 Nov 2026):** HQ: sorting/filters/CSV on all tables, date range, learning impact, where learners get stuck, school/class comparison, drop-off, return rate, staff management. Games now record quiz answers, monthly health (The Year), decision titles and where players stop.
- **v11:** renamed to Choko, new elephant logo, smaller centred header logo.
- **v10:** facilitator-owned classes, rewards, lesson packs, languages, install, pilot report.
- **v9:** fun quizzes, difficulty per class, facilitator dashboard.
- **v8:** welcome page, player profiles, save & exit, HQ.
- **v4–v6:** Bank Match, JSE Climb, health bar everywhere, burger menu, brand themes.
- **v1–v3:** Budget, The Year, Scam Spotter, facilitator view, offline play.
