# Choko security guide

Choko holds learners' first names, class codes, game results and notebook notes. They are children, so treat every byte as sensitive. This guide covers what the app already does, how to host it safely on your own machine, and the routine jobs that keep data safe.

> Not legal advice. Have a POPIA practitioner review the consent and privacy steps before a real pilot.

---

## 1. What the app already does

| Protection | How |
|---|---|
| Passwords | PBKDF2-SHA256, 310,000 rounds, unique salt; new passwords need 10+ characters and can't be common ones or contain the username |
| Brute force | 5 failed sign-ins per IP per 5 min, and 10 per username per 15 min (whatever the IP); all failures logged |
| Two-factor (2FA) | 6-digit authenticator-app codes (Google/Microsoft Authenticator). **Required for HQ accounts**, set up locally with `python3 server.py setup-2fa <name>` — once hosted online (`MM_SECURE_COOKIES=1`), HQ can no longer register two-factor through the browser, so whoever guesses a password first can't register their own phone and become HQ. Facilitators can still turn it on from the Facilitator page. Codes can't be reused |
| Sessions | Random 256-bit tokens, stored only as SHA-256 hashes (a stolen database can't be used to log in); cookies are HttpOnly + SameSite=Strict (+ Secure on HTTPS); facilitators 8 h, HQ 4 h; password reset or "switch off" logs the person out everywhere |
| Browser protections | Content-Security-Policy (scripts, styles, fonts and connections only from Choko itself; no inline styles: see `public/choko-style.js`; fonts self-hosted via `tools/fetch_fonts.py`), no framing (clickjacking), no MIME sniffing, Permissions-Policy (no camera/mic/location), HSTS on HTTPS, no folder listings, no hidden files |
| Requests | Cross-site writes blocked (Origin check), 32 KB request limit, strict input checks, SQL always parameterised, output always escaped |
| Exports and deletes | HQ (sudo, with 2FA) only: CSV downloads, clearing results, deleting classes or learners. Teachers see only their own classes and can't export or delete. CSV files are protected against spreadsheet formula injection |
| No default account, no default codes | A new database has no accounts until you run `add-sudo`, and no class codes until you make one. With `MM_SECURE_COOKIES=1` the server won't start if: HQ 2FA is off, there's no HQ account, or an HQ account hasn't set up 2FA yet; any account still has the old default password; the old demo class codes still exist (`remove-demo-codes`); `MM_TRUST_PROXY=1` isn't set behind a tunnel (one visitor's lockout would otherwise lock out everyone); or a staff username is easy to guess, like `admin` (`rename-user`) |
| Security log | Every sign-in, failed sign-in, 2FA event, password reset, account change, class move, export, deletion and backup, shown in HQ → 🛡️ Security and `python3 server.py audit` |
| Learner privacy | Only a first name, class code, grade and age in years (no date of birth); the learner's profile ID is a long random secret; notebook notes are never translated or shared |
| Files | Database and backups readable only by the account running Choko |

---

## 2. Before going live (checklist)

- [ ] Old `admin` teacher account from the prototype: give it a strong password (`python3 server.py set-password admin`) or delete it (`python3 server.py delete-user admin`)
- [ ] Create your own HQ account: `python3 server.py add-sudo yourname`
- [ ] Set up its two-factor **on this machine**, never over the public tunnel: `python3 server.py setup-2fa yourname`, then sign in at `/hq.html`
- [ ] Rename any easy-to-guess staff username (`admin`, `teacher`, `test`...): `python3 server.py rename-user <old> <new>`
- [ ] Remove the old demo class codes if this database ever had them: `python3 server.py remove-demo-codes`
- [ ] Host behind HTTPS (section 3) and start with `MM_SECURE_COOKIES=1 MM_TRUST_PROXY=1 python3 server.py --host 127.0.0.1`
- [ ] Set `MM_BACKUP_PASSWORD`, store it in a password manager, and schedule backups (section 4)
- [ ] Parent/guardian consent process agreed with each school (section 6)
- [ ] Ask facilitators to turn on two-factor (Facilitator page → bottom → 🔐)
- [ ] Run a scan (section 7) and fix anything it finds
- [ ] Buy the Pencilpete font licence (brand, not security, but needed before commercial use)

---

## 3. Hosting on your other machine (no open ports)

**Never forward a port on your home router to Choko.** Use **Cloudflare Tunnel**: the machine makes an outgoing connection to Cloudflare, Cloudflare handles HTTPS, and nothing on your network is exposed.

You need a domain (e.g. `choko.co.za`) managed in a free Cloudflare account.

```bash
# on the Choko machine (macOS shown; Linux is the same with apt)
brew install cloudflared
cloudflared tunnel login                     # opens a browser, pick your domain
cloudflared tunnel create choko
cloudflared tunnel route dns choko app.choko.co.za
```

Create `~/.cloudflared/config.yml`:

```yaml
tunnel: choko
credentials-file: /Users/YOU/.cloudflared/<tunnel-id>.json
ingress:
  - hostname: app.choko.co.za
    service: http://127.0.0.1:8000
  - service: http_status:404
```

Start Choko listening on this machine only, then the tunnel. `MM_TRUST_PROXY=1` needs `--host 127.0.0.1` (or `::1`) — Choko refuses to start otherwise, since a public `--host` with `MM_TRUST_PROXY=1` would let an outside visitor fake their IP through the forwarded-IP header:

```bash
MM_SECURE_COOKIES=1 MM_TRUST_PROXY=1 python3 server.py --host 127.0.0.1 --port 8000
cloudflared tunnel run choko                 # or: sudo cloudflared service install  (starts with the machine)
```

**Extra lock on HQ (recommended):** in Cloudflare Zero Trust → Access → Applications, add a *self-hosted* application for `app.choko.co.za/hq.html`, `app.choko.co.za/api/sudo/*`, `app.choko.co.za/api/runs.csv` and `app.choko.co.za/api/funnel`, allowed only for your email address. Then even a stolen HQ password plus code isn't enough without your email login.

**The machine itself**
- Create a separate macOS user (e.g. `choko`) that runs the server and owns the folder; don't run it as an admin
- Turn on FileVault (disk encryption), the macOS firewall, automatic security updates and a screen lock
- Don't install other software on it, and don't use it for browsing or email
- Keep Python up to date (`brew upgrade python`)

*Alternative without Cloudflare:* Caddy (`caddy reverse-proxy --from app.choko.co.za --to 127.0.0.1:8000`) gives automatic HTTPS, but needs ports 80/443 open to the internet, so the tunnel is safer for a home machine.

---

## 4. Backups and recovery

```bash
export MM_BACKUP_PASSWORD='a long sentence only you know'
python3 server.py backup                # encrypted (AES-256, PBKDF2) copy in ./backups, keeps the last 14
python3 server.py restore backups/choko-YYYYMMDD-HHMMSS.db.enc    # restores to data/restored-....db
```

- Schedule it nightly. `crontab -e`, then:
  `0 2 * * * cd /path/to/f4 && MM_BACKUP_PASSWORD='...' /usr/bin/python3 server.py backup >> backups/backup.log 2>&1`
  (macOS: give `cron` Full Disk Access in System Settings → Privacy & Security.)
- Copy `backups/` off the machine every week (USB drive kept elsewhere, or a cloud folder). The files are encrypted, so cloud storage is fine.
- **Test a restore once a month.** A backup you've never restored is a hope, not a backup.
- Lose `MM_BACKUP_PASSWORD` and the backups can't be opened. Keep it in a password manager.

---

## 5. Keeping only what you need

```bash
python3 server.py cleanup --dry-run         # shows what would go
python3 server.py cleanup                   # learners inactive for 2 years, old sessions, security log > ~1 year
python3 server.py delete-player PROFILE_ID  # one learner, on request
```

In HQ, open a learner and use **Delete this learner's data** when a parent or school asks. It removes their profile, results, notes and activity, and logs who did it. Run `cleanup` once a term.

---

## 6. POPIA and children's data

Learners are under 18, so POPIA treats their information as children's information: you generally need **prior consent from a parent or guardian** (a "competent person"), and they must be able to review the data and ask for it to be removed.

- Use the consent slip in `docs/parent-consent-template.md` (schools send it home; keep the signed slips or a class list of who consented)
- Only collect a first name or nickname. No surnames, ID numbers, phone numbers, photos or addresses
- Register an **Information Officer** (you, at first) with the Information Regulator
- Write a short privacy notice for the welcome page (what's collected, why, how long, who to contact)
- Contracts with schools and later with a bank should say Choko is the responsible party (or operator) and that learner data is never sold or used for marketing

---

## 7. Testing

- Free: run **OWASP ZAP** "Automated scan" against a test copy (never the live data)
- Before a bank pilot: pay for a **penetration test** by a reputable South African firm and fix the findings
- Banks will send a security questionnaire. This file plus FEATURES.md answer most of it

---

## 8. If something goes wrong (incident plan)

1. **Contain**: stop the tunnel (`cloudflared` service) so nothing can reach the app; switch off affected accounts in HQ or with `delete-user`; reset passwords; `reset-2fa` if a phone was lost
2. **Preserve**: copy the database and `python3 server.py audit` output before changing anything; note times
3. **Assess**: what data, which learners/schools, how it happened (security log, server output)
4. **Notify**: POPIA requires notifying the **Information Regulator** and the affected people (through the schools) as soon as reasonably possible after you discover a compromise
5. **Fix and restore**: patch the cause, restore from a clean backup if needed, then bring the tunnel back
6. **Learn**: write down what happened and what changed

Emergency commands:

```bash
python3 server.py audit                     # last 50 security events
python3 server.py set-password USER         # new password, logs them out everywhere
python3 server.py reset-2fa USER            # lost or stolen phone
python3 server.py delete-user USER
```

---

## 9. Protecting the code and content from copying

Anything a browser can run, a determined person (or an AI tool) can read. So the aim is to make copying slow, obvious and legally risky, and to keep the valuable parts where nobody can reach them:

- **Release build**: `python3 tools/build_release.py` makes `dist/public/`, with every script minified (no comments, no spacing, short local names) and a copyright notice on each file. Put that online with `MM_PUBLIC_DIR=dist/public python3 server.py`. The readable `public/` folder never goes on the server you expose
- **Keep the brains on the server**: accounts, badges and levels, class data, analytics, HQ and the learner database are only on the server and protected by logins
- **Keep the source private**: a private Git repository only; never paste the full source into public tools
- **Legal**: `LICENSE` says all rights reserved and forbids copying, reverse engineering and AI training. In South Africa copyright is automatic, but **register the Choko name and logo as trade marks with CIPC** before pitching to banks, and use NDAs when showing the product
- **Crawlers**: `robots.txt` asks search and AI crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended and others) to stay out. Respectable ones obey; it's a signal, not a lock
- **Evidence**: keep dated copies of your work (Git history, backups). If someone copies Choko, that's your proof of who made it first

## 10. Known limits (next steps)

- Scripts now live in files and the browser only runs scripts from Choko itself (`script-src 'self'`). Inline styles are still allowed, which is low risk
- The learner profile ID works like a password for that learner's own stars and notes; it never leaves their device except to the Choko server
- The offline demo login on the Facilitator page only ever shows results stored on that one device
- SQLite on one machine is fine for a pilot; for many schools, move to a managed database with automatic encrypted backups
