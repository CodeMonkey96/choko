# Choko – local server

Gamified financial literacy prototype: five games for school kids plus a Facilitator view, backed by a small local server and a SQLite database.

## What's in this folder

```
f4/
├── server.py            ← the server (Python 3.9+, no installs needed)
├── public/              ← everything the browser sees
│   ├── index.html       ← game launcher
│   ├── sw.js            ← lets the games work offline after one online visit
│   ├── data-airtime-budget.html   ← "Budget" game
│   ├── money-year.html
│   ├── scam-spotter.html
│   ├── bank-match.html            ← bank products game
│   ├── jse-climb.html             ← share investing game
│   ├── facilitator.html           ← results from ALL games in one place
│   ├── finlit-money.js            ← health bar, credit score and lenders (Bank Match, JSE Climb)
│   ├── finlit-hud.js              ← same health bar + lender pop-up for Budget, The Year, Scam Spotter
│   ├── finlit-nav.js              ← ☰ burger menu on every page
│   └── finlit-games.css           ← shared look for the new games
├── data/                ← created on first run
│   └── moneymoves.db    ← SQLite database (results, facilitators, sessions)
├── README.md
└── PLAYTEST.md          ← how to run a playtest with teens
```

Everything the browser loads lives in `public/`: that's what the server serves.

## Run it

```bash
cd ~/development/claudeprojects/f4
python3 server.py
```

Open **http://localhost:8000**.

A new database has **no accounts** and **no demo class codes**. Create your own HQ (sudo) account and set up its two-factor on this machine (never over a public tunnel), then sign in at `/hq.html`:

```bash
python3 server.py add-sudo yourname
python3 server.py setup-2fa yourname
```

Then add teachers in HQ → Staff, or with `python3 server.py add-user teacher1`. Facilitators create their own classes from the Facilitator page (My classes). An older database that still has the FIN47/FIN89/FIN1012 demo codes can drop them with `python3 server.py remove-demo-codes` (any learners and results already in them are kept).

**Who can do what:** teachers sign in to the Facilitator page and see only their own classes (dashboard, learner progress, PIN resets, difficulty, new classes). Everything that exports or deletes data is **HQ only**: CSV downloads, clearing results, deleting a class, deleting a learner, the all-classes funnel. HQ needs two-factor, and only sets it up locally with `setup-2fa` — once the server is hosted online, HQ accounts can no longer register two-factor through the browser.

**Before putting it online**, start it with the full hosted command:

```bash
MM_SECURE_COOKIES=1 MM_TRUST_PROXY=1 python3 server.py --host 127.0.0.1
```

With `MM_SECURE_COOKIES=1` set, the server refuses to start if: two-factor for HQ is switched off (`MM_SUDO_2FA=0`); there's no HQ account, or an HQ account hasn't set up two-factor yet (`setup-2fa`); any account still has the old default password; the demo class codes still exist (`remove-demo-codes`); `MM_TRUST_PROXY=1` isn't set (without it, everyone behind the tunnel looks like the same visitor, so one person's wrong passwords or PINs lock out everyone); or a staff username is easy to guess, like `admin` or `teacher` (`rename-user <old> <new>` fixes that). See **SECURITY.md** for the full go-live checklist and hosting through Cloudflare Tunnel.

Stop the server with `Ctrl+C`.

### Run the tests

```bash
python3 -m unittest discover -s tests/server -t .   # server: real routes, in-memory database
node --test "tests/front/*.test.mjs"                 # browser scripts, in a fake browser (Node 18+)
node --test "tests/browser/*.test.mjs"               # real games in headless Chrome against a temporary server (Node 22+, Google Chrome)
```

None of them touch `data/moneymoves.db`, and none need any installs. The browser tests skip themselves if Chrome isn't found; point them at it with `CHROME=/path/to/chrome`.

### Let other devices on your network play (e.g. a classroom)

```bash
python3 server.py --host 0.0.0.0 --port 8000
```

Then students open `http://<this-computer's-IP>:8000` (on a Mac, find the IP under System Settings → Wi-Fi → Details). Your Mac may ask to allow incoming connections for Python. Say yes.

## Facilitators

```bash
python3 server.py add-user teacher1        # asks for a password (min 8 characters)
python3 server.py set-password teacher1
python3 server.py list-users
python3 server.py delete-user teacher1
```

Passwords are stored hashed (PBKDF2-SHA256 with a salt), never in plain text. Sessions last 8 hours. After 5 wrong passwords from the same address, logins are paused for 5 minutes.

## How the games behave

| Opened via | Results go to | Facilitator login |
|---|---|---|
| `server.py` (http://localhost:8000 or your IP) | The shared database: every device | Checked by the server |
| Anything else (published page, double-clicking the file) | That browser only (offline demo) | Demo login `admin` / `p4ssw0rd` built into the page |

The Facilitator view shows a green "Connected to the Choko server" banner when it's reading from the database, with a **Download CSV** link (HQ accounts only) for analysis in Excel or Python.

## API (for later integrations)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | – | Is the server up? |
| POST | `/api/runs` | – | Save a completed game `{game, name, data, profile_id?, class_code?, run_id?}`. `run_id` (8–64 letters, digits, `-` or `_`, made on the device) makes retries safe: a repeat returns `200 {"ok": true, "id": …, "duplicate": true}`, is not saved again and doesn't count towards the rate limit. A missing or malformed `run_id` is ignored and the run is saved as a new one (`201`). |
| POST | `/api/login` | – | `{username, password}` → session cookie |
| POST | `/api/logout` | session | End session |
| GET | `/api/me` | session | Who's logged in |
| GET | `/api/runs?game=…` | session | Results as JSON |
| GET | `/api/runs.csv?game=…` | sudo | Results as CSV |
| DELETE | `/api/runs?game=…` | sudo | Clear one game's results |
| GET | `/api/runs?game=…&class=GR10A` | session | Results for one class |
| GET | `/api/leaderboard?game=budget-year&class=GR10A` | – | Class leaderboard: top 5 per category, first names only |
| POST | `/api/progress` | – | Playtest analytics: how far a player got (sent automatically) |
| GET | `/api/funnel?game=budget-year&class=…` | sudo | Where players stop + median time per month |

Game IDs: `budget-month`, `budget-year`, `scam-spotter`, `bank-match`, `jse-climb`.

Internal names still say `moneymoves` (the database file, the `/api/health` app id and browser storage keys) so existing results and player progress keep working after the Choko rename.

## Bank Match and JSE Climb (v4)

- **Three levels by grade:** Grade 4–7 (easy, hints, small amounts), Grade 8–9 (medium), Grade 10–12 (hard, no hints, bigger swings).
- **Shared money engine (`finlit-money.js`):** a ❤️ financial health bar (0–100) and a 📊 credit score (300–850). When a player runs short, a bank (only if credit and health are good) and a mashonisa (always) offer loans. Bank loans repaid on time build credit; loan-shark loans charge 30% a round, never build credit, and add penalties when missed.
- **Bank Match:** monthly life events, pick the right product from up to 9 bank products. Streak bonus, collectible product cards, fee leak, near-miss feedback and a rival (Spend-it Sipho).
- **JSE Climb:** six fictional companies, yearly headlines with a blurred preview, dividends, trading fees, a guaranteed crash and recovery, surprise bills, "what if you'd held?" reveals, and a race against Lazy Lerato (buy everything and hold).
- Results save to the server like the other games.

## v5: one health bar everywhere, burger menu, one Facilitator page

- **Health bar in every game.** Budget, The Year and Scam Spotter now show the ❤️ financial health bar and 📊 credit score at the top while you play (`finlit-hud.js`). When a player runs out of money, a pop-up offers a bank loan (only with good credit), a mashonisa, or the game's own fallback (a friend or family). Debts are repaid each week (Budget), each month (The Year) or each message (Scam Spotter). In Scam Spotter you start with R2,000; scams that steal a PIN or OTP also cut your credit score.
- **☰ menu** (top right of every page) links to all five games and the Facilitator page.
- **Facilitator page (`facilitator.html`)**: one login, results from all five games, filter by class or name, health/credit/loan-shark columns for every game, and CSV download per game or for everything. The old Facilitator view inside each game still works.

## Moving it to the other machine

1. Copy the whole `f4` folder (including `data/` if you want to keep results).
2. On that machine: `python3 server.py --host 0.0.0.0`.
3. Back up `data/moneymoves.db` regularly: it's a single file. Copy it while the server is stopped, or use `sqlite3 data/moneymoves.db ".backup backup.db"`.

You can point the database somewhere else with `MM_DB_PATH=/path/to/moneymoves.db python3 server.py`.

## Before real production use

This is a solid local/pilot setup, not yet production. Before schools or a bank use it:

- **HTTPS:** put it behind a reverse proxy such as Caddy or nginx with a certificate, and start the server with `MM_SECURE_COOKIES=1` so session cookies are only sent over HTTPS.
- **Change the admin password** and give each facilitator their own account.
- **Run it as a service** (e.g. systemd on Linux, or a launchd job on macOS) so it restarts automatically.
- **POPIA:** players are minors. Ask them to use first names or nicknames, tell schools/parents what's collected and why, keep the database on a secured machine, and set a retention period (delete old results).
- **Scale:** SQLite is fine for a pilot (hundreds of players). For many schools at once, move to PostgreSQL and a proper web framework.
- **Player profiles** (XP, levels, collections) are stored in each browser. Moving them to the server would let learners keep progress across devices.

## The Year: game systems (v2)

- **Class codes:** players can enter a class code (e.g. `GR10A`) on the start screen. Facilitators filter by class, and players see a class leaderboard with five categories (Year Score, Net worth, Scam Detective, Balanced Life, Stars).
- **Four characters** (Lerato, Sipho, Naledi, Thabo), each with different income, costs and goals. They unlock as the player levels up.
- **Difficulty:** Easy / Normal / Hard (Hard unlocks at level 3). **Year types:** normal, boom, tough economy, load-shedding.
- **Hidden stats:** 🤝 reputation and 🧠 knowledge change what happens later (lifts from friends, the bursary, being left out).
- **Choices that come back later:** cheap repairs fail, loans come back (or don't), tutoring earns a reference letter, a business grows and meets competition.
- **Timed decisions** on scams, flash sales and loan sharks.
- **Levels & XP** (7 levels), **3 stars per month** with limited rewinds, **8 scam cards** and **12 Money Moments** to collect.

## v3 additions

- **A way out of debt:** players in debt get a "debt help" event with a 4-month repayment plan, selling something, or asking family (once a year). Recovering earns the *Debt Comeback* moment.
- **Shuffled choices + dilemmas:** option order is shuffled, and four grey-area dilemmas have no single right answer (family needs, team tour, Gogo in hospital, shift vs study).
- **Fewer, smarter scams:** at most one a month (two on Hard). Advanced scams unlock with level, including a **money mule** and a **SIM swap** (10 scam cards in total).
- **Teacher tools:** a **Year code** on the setup screen gives the whole class the same year. The Facilitator view shows the **most common mistakes** with discussion prompts, a full **discussion guide**, and year codes per player.
- **Reach:** UI labels in **Afrikaans and isiZulu** (draft translations that need native-speaker review; event stories are still English), **read aloud** on events, **low-data mode** (no web fonts or animations), and **offline play**: after one online visit the games load without a connection, and finished games upload automatically when the server is reachable again.
- **Playtest analytics:** the Facilitator view shows **where players stop** (players reaching each month) and the median time per month. See **PLAYTEST.md** for running sessions.

Requires SQLite 3.24+ (included with any recent Python).

## v6: brand and age-group themes

- **One logo for all ages** in `public/brand/`: `logo.svg` (symbol + name), `icon.svg` (app icon), `icon-180.png` / `icon-512.png` (home-screen icons) and `mark.svg` (symbol only). A gold coin with an upward arrow that sprouts a leaf, in Navy #14213D, Growth Green #12A150 and Coin Gold #FFC233. Supporting colours: Sky Blue #1A7FC4 and Cream #FFF8EC. `brand.html` shows it all.
- **One palette, three feels:** every page uses the brand colours (navy text, green buttons, gold highlights, cream background). `finlit-nav.js` only changes the feel per age group: Grade 4–7 is rounder with bigger text and a sky-blue accent, Grade 8–9 has sharper corners and bold uppercase headings with a green accent, Grade 10–12 is clean and minimal with a gold accent. Chosen on the home screen, in the ☰ menu, or by picking a level in Bank Match or JSE Climb.
- The older per-age files (`logo-junior.svg`, `icon-middle.svg` and so on) are no longer used and can be deleted.

## v8: welcome page, player profiles, save & exit, HQ

- **Welcome page (`index.html`):** learners type their group's **game code**, then their **first name**, then pick a game. The code sets their age group, look and level. The same name + code later = the same player, so progress and history follow them. "Switch player" at the top lets someone else play on the same device.
- **Game codes (one per group):** a class code sets the group's age band. Facilitators see their own codes at the top of the Facilitator page. Add or change one with `python3 server.py set-code NEWCODE junior` (or `middle` / `senior`); see them with `python3 server.py list-codes`. (Early versions seeded three fixed demo codes on every new database; they're no longer seeded, since a public code anyone can guess defeats the point of a class code — see SECURITY.md.)
- **Back button** (top left of every page). In the middle of a game it asks first: *Save & exit* or *Keep playing*. The game is saved on the device for that player; next time they open the game they get *Continue* or *Start over*. Closing the browser mid-game also saves. The Year keeps using its own save.
- **Player profiles and activity** (`finlit-profile.js` + new `profiles`, `activity` and `groups` tables): joins, game opens, saves/exits (with time played), resumes and finishes are logged, and every finished game is linked to the player.
- **Secret HQ page for sudo users: `/hq.html`** (not linked anywhere in the app). Create a sudo user with `python3 server.py add-sudo NAME`. HQ shows players, activity per day, a live activity feed, a games funnel (opened → saved & exited → resumed → finished), groups, each player's full timeline and results, staff accounts, and CSV downloads of all activity and all results. Facilitators can't open it.
- New API: `GET /api/code?code=`, `POST /api/join`, `POST /api/activity`, `GET /api/groups` (staff), `GET /api/sudo/overview`, `/api/sudo/player?id=`, `/api/sudo/activity.csv` (sudo only).

## v9: fun quizzes, difficulty per group, facilitator dashboard

- **Fun warm-up and final quizzes** (`finlit-quiz.js`, used by Budget, The Year and Scam Spotter): colourful answer tiles, a guide character, XP, a progress path, instant reactions, and confetti for right answers in the final quiz. Styled per age group: Coinzi 🪙 for Grade 4–7, a quick-fire game-show round for Grade 8–9, a sleek "Money IQ" check for Grade 10–12. Warm-up answers stay hidden so the learning gain is still measured.
- **Difficulty (Easy / Medium / Hard) per game, per group code, set by facilitators** in Facilitator → *Codes & difficulty*. New groups start on Easy. Age group still sets content and look; difficulty sets the challenge:
  - Budget: Easy R800 allowance, R250 goal; Medium R700 / R300; Hard R650 / R350, higher prices, no hints.
  - The Year: maps to its Easy / Normal / Hard modes; other modes are locked for learners.
  - Scam Spotter: Easy 8 messages, 2 red-flag rounds, R2,500 pocket money, a clue line; Medium 12 / 3 / R2,000; Hard R1,500 and 15 seconds per message (running out counts as falling for it).
  - Bank Match: 6 / 9 / 12 months, hints off on Hard, fees ×0.5 / ×1 / ×1.3, bad picks cost 50% more on Hard.
  - JSE Climb: 6 / 8 / 10 years, no headline hints on Hard, more surprise bills, bigger swings.
  - Lenders get tougher with difficulty (starting credit, bank and mashonisa rates).
- **Facilitator dashboard** (Facilitator → *Dashboard*): filter by group; players, active today and this week, games finished, average health, loan-shark use, quiz gain; charts for warm-up vs final quiz, games opened vs finished, and financial-health bands; a *Needs attention* list (low health, loan sharks, games opened but never finished, not seen for a week); recent activity.
- New API: `POST /api/groups/difficulty` (staff), `GET /api/staff/summary` (staff). `/api/code` and `/api/join` now return each game's difficulty.
- Rate limits were raised so a whole classroom on one Wi-Fi (one IP address) can join and play at once.

## v10: own classes, rewards, lesson packs, languages, install, pilot report

- **Facilitators own their classes.** Facilitator → *My classes* → pick one of 9 ready-made templates (Starter / Standard / Challenge for each age group) → name it → get a 5-character code (no 0/O or 1/I mix-ups). Each facilitator sees only their own classes, learners and results; sudo sees everything. Print a big **code card** for the board. Sudo can add facilitator accounts in HQ (with their school), or use `python3 server.py add-user NAME`.
- **Rewards across games** (worked out on the server from every finished game): XP, 6 levels (Rookie Saver → Choko Legend) and 13 badges (Debt-Free, Scam Buster, Beat Lerato, Hard Mode Hero…). A pop-up celebrates new badges and level-ups. Learners have a **profile page** (`me.html`, ☰ → My profile & badges) and a printable **certificate** (`certificate.html`). Facilitators see levels and print certificates from the Dashboard (🏆 Learner progress).
- **Teacher lesson packs** (`lessons.html`): one 45–60 minute lesson per game, mapped to CAPS Life Skills (Gr 4–6), EMS (Gr 7–9) and Life Orientation (Gr 10–12): outcomes, key words, lesson flow, discussion questions per age group, a worksheet, rubric, family task and dashboard tips. Print one game or the whole pack. Check against your school's Annual Teaching Plan.
- **Languages** (`finlit-i18n.js`): English, Afrikaans, isiZulu and Setswana, chosen on the welcome page or in the ☰ menu. Translated: welcome page, menu, pop-ups, health bar and lenders, quiz look, rewards and profile, and the full **Bank Match** game and **JSE Climb** headlines and buttons. **These are draft translations: have native speakers check them.** Still English: the stories and quiz questions in Budget, The Year and Scam Spotter (The Year keeps its own Afrikaans/isiZulu labels).
- **Install as an app** (`manifest.webmanifest`): an *Install Choko* button on the welcome page (Android/Chrome) or Share → Add to Home Screen tips (iPhone). Every page is cached for offline play after one online visit; results finished offline upload automatically when the device is back online. Needs HTTPS (or localhost) for installing.
- **Pilot results report** (`report.html`, Facilitator → 📄 Pilot report): a one-page A4 summary per school or for all classes: learners, games, finish rate, hours played, badges, warm-up vs final quiz per game, engagement per game, behaviour change (health, credit, loan-shark use, scam accuracy from each learner's first to latest game), savings goals reached, and an editable "Prepared for" and quote box. Print or save as PDF for Absa or another bank.

## v11: renamed to Choko

- The app is now **Choko** everywhere learners and teachers see it (internal file names such as `finlit-nav.js`, the database file and browser storage keys are unchanged so nothing breaks).
- **Logo:** a baby elephant with its trunk raised for good luck, holding a gold coin, with a green leaf ear; the name is set in the **Pencilpete** chalk-style font, thickened and converted to shapes inside `public/brand/logo.svg` (the font file itself is not shipped). Files: `logo.svg` (white), `logo-dark.svg` (chalkboard), `icon.svg` + PNG icons, `mark.svg` (elephant only).
- **Font licence:** Pencilpete is shareware from JOEBOB graphics for **non-commercial use only**. Before selling Choko, running it commercially or showing it to a bank as a product, buy the commercial licence (or get written permission) from www.joebob.nl, or redraw the wordmark.

## v12–v13: HQ analytics and the learning layer

The full, up-to-date feature list now lives in **FEATURES.md**. In short:

- **v12, HQ:** sortable and filterable tables with CSV, a date range for the whole page, learning impact, where learners get stuck, school and class comparison, drop-off, return rate, and staff management (reset passwords, switch accounts off, move classes). New API: `POST /api/sudo/user-password`, `/api/sudo/user-active`, `/api/sudo/group-owner`.
- **v13, learning layer (`finlit-learn.js`):** Tlou the elephant guide with free hints, a prediction before every game and playground, a sum-up card ("just remember this", "the idea behind it", a notebook note), five what-if playgrounds (`playground.html`), the quest map with stars (`map.html`), and term courses per grade that facilitators can set per class. New API: `GET /api/learn?profile_id=`, `POST /api/groups/course`. New activity types: predict, note, quest, hint.

## v14: languages everywhere for learners

- Every learner page now switches language: menus, the stories, choices and quizzes of all five games, Tlou's hints, predictions and sum-ups, the playgrounds, quest map, profile and certificate. `finlit-i18n.js` swaps visible English text for the translation from `public/i18n/*.js` (loaded only when a language other than English is chosen, and cached for offline play).
- Translations live in plain text files in `i18n-source/` (English || Afrikaans || isiZulu || Setswana). Edit them and run `python3 tools/build_i18n.py`. **They are drafts: have native speakers check them.**
- Teacher pages (facilitator, lesson packs, pilot report) and HQ stay in English for now.

## v15: security

Read **SECURITY.md** before hosting Choko anywhere other than your own laptop. In short:
- HQ accounts must set up two-factor login (authenticator app) at their first sign-in; facilitators can turn it on from the Facilitator page.
- New passwords need 10+ characters. A new database no longer uses a default admin password (a random one is printed once).
- Everything sensitive is recorded in the security log (HQ → 🛡️ Security, or `python3 server.py audit`).
- `backup`, `restore`, `cleanup`, `delete-player`, `reset-2fa` commands; set `MM_SECURE_COOKIES=1 MM_TRUST_PROXY=1` behind Cloudflare Tunnel.
- **After this update everyone has to sign in again** (session tokens are now stored hashed).

## v16: PINs, research, copy protection

- **Learner PINs**: joining asks for a secret 4-number PIN (Grade 4–7: three pictures). Existing learners choose one the next time they join. Teachers reset a forgotten or locked PIN under Learner progress.
- **JSE Climb research desk**: 🔍 Research on each company; depth depends on the class difficulty.
- **The Year** now uses the Choko sign-in and the language from the ☰ menu.
- **Scripts live in `public/js/`**; the browser refuses any other script (strict Content-Security-Policy).
- **Going online**: run `python3 tools/build_release.py` (needs `npm install --global esbuild` once), then `MM_PUBLIC_DIR=dist/public python3 server.py`. See SECURITY.md §9 and LICENSE.
