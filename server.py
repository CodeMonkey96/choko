#!/usr/bin/env python3
"""
Choko local server
=======================

A small, dependency-free server for the Choko games:
  * serves the games in ./public
  * stores every completed game in a local SQLite database (./data/moneymoves.db)
  * protects the Facilitator view with a server-side login (hashed passwords, sessions)
  * exports results as CSV

Needs only Python 3.9+ (standard library). No pip installs.

Usage
-----
  python3 server.py                          # run on http://127.0.0.1:8000
  python3 server.py --host 0.0.0.0 --port 8000   # allow other devices on your network
  python3 server.py add-sudo boss            # do this first on a new database: the HQ account
  python3 server.py set-password teacher1    # change a staff member's password
  python3 server.py add-user teacher1        # add another facilitator
  python3 server.py list-users
  python3 server.py delete-user teacher1
  python3 server.py add-sudo boss            # add a sudo user (can open the secret /hq.html page)
  python3 server.py set-code GR47 junior     # change or add a group code (junior | middle | senior)
  python3 server.py list-codes

Environment variables
---------------------
  MM_DB_PATH          path to the SQLite file (default ./data/moneymoves.db)
  MM_ADMIN_PASSWORD   if set, an empty database gets a first HQ (sudo) account called 'admin' with this password.
                      If not set, no account is made: create your own with  python3 server.py add-sudo <name>
  MM_SECURE_COOKIES   set to 1 when running behind HTTPS so cookies get the Secure flag (also turns on HSTS)
  MM_TRUST_PROXY      set to 1 when running behind Cloudflare Tunnel or Caddy on the same machine,
                      so rate limits and the security log see the learner's real IP address
  MM_SUDO_2FA         two-factor login for HQ (sudo) accounts: on by default; set to 0 only for local testing
  MM_BACKUP_PASSWORD  password used to encrypt backups (python3 server.py backup)
  MM_PUBLIC_DIR       folder with the web files; set to dist/public to serve the minified release build

Security commands (see SECURITY.md)
-----------------------------------
  python3 server.py backup                  # encrypted copy of the database into ./backups (keeps the last 14)
  python3 server.py restore FILE            # decrypt a backup into ./data/restored-....db
  python3 server.py cleanup                 # delete learners inactive for 2 years, old sessions and old log lines
  python3 server.py delete-player PROFILE   # delete one learner's data (POPIA request)
  python3 server.py reset-2fa USERNAME      # lost phone: turn off two-factor so they can set it up again
  python3 server.py audit                   # print the latest security log entries
"""
import argparse
import base64
import glob
import re
import shutil
import struct
import subprocess
import tempfile
import csv
import getpass
import hashlib
import hmac
import io
import json
import os
import secrets
import sqlite3
import sys
import threading
import time
from datetime import datetime, timezone
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.environ.get("MM_PUBLIC_DIR") or os.path.join(BASE_DIR, "public")   # MM_PUBLIC_DIR=dist/public serves the release build
DB_PATH = os.environ.get("MM_DB_PATH", os.path.join(BASE_DIR, "data", "moneymoves.db"))
SECURE_COOKIES = os.environ.get("MM_SECURE_COOKIES") == "1"
TRUST_PROXY = os.environ.get("MM_TRUST_PROXY") == "1"
SUDO_2FA = os.environ.get("MM_SUDO_2FA", "1") != "0"
BACKUP_DIR = os.path.join(BASE_DIR, "backups")

GAMES = {"budget-month", "scam-spotter", "budget-year", "bank-match", "jse-climb"}
SESSION_HOURS = 8
SUDO_SESSION_HOURS = 4
USER_MAX_FAILS = 10           # per username, whatever the IP ...
USER_WINDOW = 15 * 60         # ... per 15 minutes
MIN_PASSWORD = 10
COMMON_PASSWORDS = {"password", "password1", "password123", "p4ssw0rd", "12345678", "123456789", "1234567890", "qwerty123",
                    "letmein123", "welcome123", "admin123", "iloveyou1", "choko12345", "teacher123", "school123", "abc12345"}
# Browser security rules for every page: scripts, styles, fonts and connections only from this server,
# no inline styles (see public/choko-style.js), no embedding in other sites, no camera/mic/location.
# style-src blob: is only for older browsers without constructable stylesheets (ChokoCSS.add fallback).
CSP = ("default-src 'self'; script-src 'self'; style-src 'self' blob:; "
       "font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' data: blob:; "
       "connect-src 'self'; worker-src 'self'; manifest-src 'self'; frame-ancestors 'none'; base-uri 'self'; "
       "form-action 'self'; object-src 'none'")
PBKDF2_ITERATIONS = 310_000
MAX_BODY = 32 * 1024          # bytes
MAX_NAME = 40
CLASS_RE = re.compile(r"^[A-Z0-9-]{0,12}$")
LEADERBOARD_CATS = ["score", "nw", "scamsSpotted", "avgH", "stars"]
LOGIN_MAX_FAILS = 5           # per IP ...
LOGIN_WINDOW = 5 * 60         # ... per 5 minutes
RUNS_PER_MINUTE = 300         # per IP (a whole classroom can share one IP)
PROGRESS_PER_MINUTE = 1200    # per IP
ACTIVITY_PER_MINUTE = 1200    # per IP
JOIN_PER_MINUTE = 300         # per IP
DIFFS = ("easy", "medium", "hard")
# v10: class templates so facilitators never start from scratch
TEMPLATES = {}
for _age, _lab in (("junior", "Grade 4–7"), ("middle", "Grade 8–9"), ("senior", "Grade 10–12")):
    for _lvl, _name, _desc in (("easy", "Starter", "Every game on Easy: hints on, gentle money pressure. Best for a first session."),
                               ("medium", "Standard", "Every game on Medium: the full game. Best once learners know the basics."),
                               ("hard", "Challenge", "Every game on Hard: no hints, tight money, timers. For confident classes and competitions.")):
        TEMPLATES[f"{_age}-{_lvl}"] = {"id": f"{_age}-{_lvl}", "age": _age, "ageLabel": _lab, "level": _lvl,
                                       "name": f"{_lab} {_name}", "desc": _desc}
CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"   # no 0/O or 1/I mix-ups
AGES = {"junior": "Grade 4–7", "middle": "Grade 8–9", "senior": "Grade 10–12"}
GRADES = {"junior": (4, 5, 6, 7), "middle": (8, 9), "senior": (10, 11, 12)}   # grades a learner can pick in each age group
AGE_MIN, AGE_MAX = 8, 21                                                     # ages a learner can pick (South African school range)


def grade_and_age(body, band):
    """The learner's grade and age from the welcome page: (grade, age, error). Both must fit; None means not sent."""
    def num(k):
        v = body.get(k)
        if v in (None, ""):
            return None
        try:
            return int(v)
        except (TypeError, ValueError):
            return -1
    grade, years = num("grade"), num("age_years")
    if grade is not None and grade not in GRADES.get(band, ()):
        return None, None, "bad_grade"
    if years is not None and not AGE_MIN <= years <= AGE_MAX:
        return None, None, "bad_age"
    return grade, years, ""
DEFAULT_CODES = [("FIN47", "junior"), ("FIN89", "middle"), ("FIN1012", "senior")]  # old demo codes: no longer seeded, only used by remove-demo-codes
CODE_RE = re.compile(r"^[A-Z0-9]{3,12}$")
USERNAME_RE = re.compile(r"^[A-Za-z0-9_.-]{3,40}$")
GUESSABLE_USERNAMES = {"admin", "sudo", "root", "administrator", "test", "teacher", "user"}
PROFILE_RE = re.compile(r"^[A-Za-z0-9_-]{16,64}$")
RUN_ID_RE = re.compile(r"^[A-Za-z0-9_-]{8,64}$")
INACTIVE_DAYS = 730           # cleanup: learners not seen for 2 years
AUDIT_DAYS = 400              # cleanup: keep the security log a bit over a year
ACTIVITY_TYPES = {"join", "open", "resume", "restart", "exit", "finish", "leave", "predict", "note", "quest", "hint"}
QUEST_IDS = {"pg-data", "pg-savings", "pg-interest", "pg-fees", "pg-invest"}
COURSE_TERMS = {"", "T1", "T2", "T3", "T4"}

_db_lock = threading.Lock()


# --------------------------------------------------------------------------- db
def connect():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    con = sqlite3.connect(DB_PATH, check_same_thread=False)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode=WAL")
    con.execute("PRAGMA foreign_keys=ON")
    return con


def init_db(con):
    con.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            username    TEXT UNIQUE NOT NULL,
            pw_hash     TEXT NOT NULL,
            salt        TEXT NOT NULL,
            iterations  INTEGER NOT NULL,
            created_at  TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sessions (
            token       TEXT PRIMARY KEY,
            user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at  REAL NOT NULL
        );
        CREATE TABLE IF NOT EXISTS runs (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            game        TEXT NOT NULL,
            player_name TEXT NOT NULL DEFAULT '',
            data        TEXT NOT NULL,
            created_at  TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_runs_game ON runs(game, created_at);
        """
    )
    # migration: class codes (added in v2)
    cols = [r[1] for r in con.execute("PRAGMA table_info(runs)")]
    if "class_code" not in cols:
        con.execute("ALTER TABLE runs ADD COLUMN class_code TEXT NOT NULL DEFAULT ''")
    con.execute("CREATE INDEX IF NOT EXISTS idx_runs_class ON runs(game, class_code)")
    # playtest analytics (v3): one row per started year, updated as the player progresses
    con.execute("""CREATE TABLE IF NOT EXISTS progress (
            sid         TEXT PRIMARY KEY,
            game        TEXT NOT NULL,
            class_code  TEXT NOT NULL DEFAULT '',
            player_name TEXT NOT NULL DEFAULT '',
            max_month   INTEGER NOT NULL DEFAULT 0,
            finished    INTEGER NOT NULL DEFAULT 0,
            month_secs  TEXT NOT NULL DEFAULT '[]',
            started_at  TEXT NOT NULL,
            updated_at  TEXT NOT NULL)""")
    con.execute("CREATE INDEX IF NOT EXISTS idx_progress_game ON progress(game, class_code)")
    # v8: roles, group codes, player profiles and activity tracking
    ucols = [r[1] for r in con.execute("PRAGMA table_info(users)")]
    if "role" not in ucols:
        con.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'facilitator'")
    con.executescript("""
        CREATE TABLE IF NOT EXISTS groups (
            code        TEXT PRIMARY KEY,
            age         TEXT NOT NULL,
            created_at  TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS profiles (
            id          TEXT PRIMARY KEY,
            name        TEXT NOT NULL,
            name_key    TEXT NOT NULL,
            group_code  TEXT NOT NULL,
            created_at  TEXT NOT NULL,
            last_seen   TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_name ON profiles(group_code, name_key);
        CREATE TABLE IF NOT EXISTS activity (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            profile_id  TEXT NOT NULL,
            type        TEXT NOT NULL,
            game        TEXT NOT NULL DEFAULT '',
            detail      TEXT NOT NULL DEFAULT '{}',
            at          TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_activity_profile ON activity(profile_id, at);
        CREATE INDEX IF NOT EXISTS idx_activity_at ON activity(at);
        CREATE TABLE IF NOT EXISTS audit (
            id      INTEGER PRIMARY KEY AUTOINCREMENT,
            at      TEXT NOT NULL,
            actor   TEXT NOT NULL DEFAULT '',
            action  TEXT NOT NULL,
            target  TEXT NOT NULL DEFAULT '',
            ip      TEXT NOT NULL DEFAULT '',
            detail  TEXT NOT NULL DEFAULT ''
        );
        CREATE INDEX IF NOT EXISTS idx_audit_at ON audit(at);
    """)
    rcols = [r[1] for r in con.execute("PRAGMA table_info(runs)")]
    if "profile_id" not in rcols:
        con.execute("ALTER TABLE runs ADD COLUMN profile_id TEXT NOT NULL DEFAULT ''")
    if "run_id" not in rcols:   # v17: run outbox, a device-made id per finished run, so a retried upload is saved once
        con.execute("ALTER TABLE runs ADD COLUMN run_id TEXT NOT NULL DEFAULT ''")
    con.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_runs_run_id ON runs(run_id) WHERE run_id<>''")
    gcols = [r[1] for r in con.execute("PRAGMA table_info(groups)")]
    if "difficulty" not in gcols:   # v9: per-game difficulty set by facilitators, {"bank-match": "easy", ...}
        con.execute("ALTER TABLE groups ADD COLUMN difficulty TEXT NOT NULL DEFAULT '{}'")
    # v10: each class belongs to a facilitator, with a class name and school
    for col, ddl in (("owner_id", "INTEGER"), ("name", "TEXT NOT NULL DEFAULT ''"), ("school", "TEXT NOT NULL DEFAULT ''")):
        if col not in gcols:
            con.execute(f"ALTER TABLE groups ADD COLUMN {col} {ddl}")
    ucols2 = [r[1] for r in con.execute("PRAGMA table_info(users)")]
    if "school" not in ucols2:
        con.execute("ALTER TABLE users ADD COLUMN school TEXT NOT NULL DEFAULT ''")
    gcols2 = [r[1] for r in con.execute("PRAGMA table_info(groups)")]
    if "course" not in gcols2:   # v13: which term course a class follows ("" = follow the school calendar)
        con.execute("ALTER TABLE groups ADD COLUMN course TEXT NOT NULL DEFAULT ''")
    if "active" not in ucols2:   # v12: sudo can switch a staff account off without deleting it
        con.execute("ALTER TABLE users ADD COLUMN active INTEGER NOT NULL DEFAULT 1")
    for col, ddl in (("totp_secret", "TEXT NOT NULL DEFAULT ''"), ("totp_pending", "TEXT NOT NULL DEFAULT ''"), ("totp_last", "INTEGER NOT NULL DEFAULT 0")):
        if col not in ucols2:   # v15: two-factor login
            con.execute(f"ALTER TABLE users ADD COLUMN {col} {ddl}")
    pcols = [r[1] for r in con.execute("PRAGMA table_info(profiles)")]
    for col, ddl in (("pin_hash", "TEXT NOT NULL DEFAULT ''"), ("pin_salt", "TEXT NOT NULL DEFAULT ''"),
                     ("pin_fails", "INTEGER NOT NULL DEFAULT 0"), ("pin_lock_until", "REAL NOT NULL DEFAULT 0"),
                     ("grade", "INTEGER NOT NULL DEFAULT 0"), ("age_years", "INTEGER NOT NULL DEFAULT 0")):   # v17: grade + age (0 = not given)
        if col not in pcols:   # v16: each learner has a secret PIN so nobody can play as someone else
            con.execute(f"ALTER TABLE profiles ADD COLUMN {col} {ddl}")
    scols = [r[1] for r in con.execute("PRAGMA table_info(sessions)")]
    if "mfa" not in scols:   # v15: session passed two-factor; tokens are now stored hashed, so old sessions end
        con.execute("ALTER TABLE sessions ADD COLUMN mfa INTEGER NOT NULL DEFAULT 0")
        con.execute("DELETE FROM sessions")
    con.commit()
    if con.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
        # No default account any more. The first account is always an HQ (sudo) account, which needs two-factor.
        if os.environ.get("MM_ADMIN_PASSWORD"):
            create_user(con, "admin", os.environ["MM_ADMIN_PASSWORD"], role="sudo")
            print("  Created HQ (sudo) account 'admin' with the password from MM_ADMIN_PASSWORD.")
    elif check_login(con, "admin", "p4ssw0rd"):
        print("  ⚠️  WARNING: 'admin' still uses the old default password. Change it now: python3 server.py set-password admin")
    first = con.execute("SELECT id FROM users ORDER BY id LIMIT 1").fetchone()
    if first:
        con.execute("UPDATE groups SET owner_id=? WHERE owner_id IS NULL", (first["id"],))
        con.execute("UPDATE groups SET name=CASE age WHEN 'junior' THEN 'Grade 4–7 demo' WHEN 'middle' THEN 'Grade 8–9 demo' ELSE 'Grade 10–12 demo' END WHERE name=''")
        con.commit()


def hosting_problems(con):
    """Reasons not to put this server online. Checked at start-up when MM_SECURE_COOKIES=1 (i.e. hosted behind HTTPS)."""
    problems = []
    if not SUDO_2FA:
        problems.append("MM_SUDO_2FA=0 turns off two-factor for HQ. Remove it: HQ must need two-factor online.")
    sudo_rows = con.execute("SELECT username FROM users WHERE role='sudo' AND active=1").fetchall()
    if not sudo_rows:
        problems.append("there is no HQ (sudo) account. Create one: python3 server.py add-sudo <name>")
    elif SUDO_2FA:
        # an HQ account without two-factor could be taken over online: whoever guesses the password first
        # could register their own phone through /api/2fa/setup and become HQ. Set it up locally instead.
        for r in con.execute("SELECT username FROM users WHERE role='sudo' AND active=1 AND totp_secret=''").fetchall():
            problems.append(f"HQ account '{r['username']}' doesn't have two-factor set up yet. "
                            f"Set it up on the local machine: python3 server.py setup-2fa {r['username']}")
    for r in con.execute("SELECT username FROM users WHERE active=1").fetchall():
        if check_login(con, r["username"], "p4ssw0rd"):
            problems.append(f"'{r['username']}' still uses the old default password. Change it: python3 server.py set-password {r['username']}")
    demo_present = [c for c, _ in DEFAULT_CODES if con.execute("SELECT 1 FROM groups WHERE code=?", (c,)).fetchone()]
    if demo_present:
        problems.append("the demo class codes (" + ", ".join(demo_present) +
                        ") still exist, so anyone can join them. Remove them: python3 server.py remove-demo-codes")
    if SECURE_COOKIES and not TRUST_PROXY:
        problems.append("MM_SECURE_COOKIES=1 without MM_TRUST_PROXY=1: behind Cloudflare Tunnel or Caddy, set MM_TRUST_PROXY=1 "
                        "(otherwise one visitor's wrong passwords or PINs lock out everyone, since every visitor looks like 127.0.0.1).")
    for r in con.execute("SELECT username, role FROM users WHERE active=1").fetchall():
        name = r["username"].lower()
        if name in GUESSABLE_USERNAMES or name == r["role"]:
            problems.append(f"rename or replace '{r['username']}': easy-to-guess usernames make password guessing easier.")
    return problems


def trust_proxy_host_problem(host):
    """MM_TRUST_PROXY trusts the forwarded-IP header, but only from 127.0.0.1/::1 (see Handler.ip()). If Choko itself
    listened on a public interface with MM_TRUST_PROXY=1, an outside visitor could fake that header directly."""
    if TRUST_PROXY and host not in ("127.0.0.1", "::1"):
        return (f"MM_TRUST_PROXY=1 but --host is '{host}': outside visitors could fake the forwarded-IP header and spoof "
                "their IP. Bind to 127.0.0.1 (or ::1) and put Cloudflare Tunnel / Caddy in front of it instead.")
    return None


def diff_map(raw):
    """Difficulty per game for a group; anything not set is 'easy'."""
    try:
        d = json.loads(raw or "{}")
    except ValueError:
        d = {}
    return {g: (d.get(g) if d.get(g) in DIFFS else "easy") for g in sorted(GAMES)}


# ---------------------------------------------------------------- rewards (v10)
LEVEL_STEPS = [(0, "Rookie Saver"), (150, "Smart Spender"), (400, "Budget Boss"), (800, "Money Maestro"),
               (1400, "Wealth Builder"), (2200, "Choko Legend")]
BADGES = [
    ("first_finish", "🏁", "First Finish", "Finish any game"),
    ("all_rounder", "🌍", "All-Rounder", "Finish all five games"),
    ("debt_free", "🛡️", "Debt-Free", "Finish 3 games without a loan shark"),
    ("credit_star", "📊", "Credit Star", "End a game with a credit score of 700+"),
    ("healthy", "💪", "Healthy Wallet", "End a game with financial health of 80+"),
    ("goal_getter", "🎯", "Goal Getter", "Reach a savings goal in Budget or The Year"),
    ("scam_buster", "🕵️", "Scam Buster", "Spot 80%+ of messages correctly in Scam Spotter"),
    ("beat_lerato", "📈", "Beat Lerato", "Beat Lazy Lerato in JSE Climb"),
    ("bank_whiz", "🏦", "Bank Whiz", "Get 3 stars in Bank Match"),
    ("quiz_climber", "🧠", "Quiz Climber", "Score higher in a final quiz than in the warm-up"),
    ("hard_hero", "🔥", "Hard Mode Hero", "Finish a game on Hard"),
    ("regular", "📅", "Regular", "Play on 3 different days"),
    ("comeback", "🔄", "Comeback", "Save a game and come back to finish it"),
]


def compute_rewards(con, pid):
    """XP, level and badges for one player, worked out from their finished games and activity."""
    p = con.execute("SELECT p.id, p.name, p.group_code, p.created_at, g.age, g.name AS class_name, g.school FROM profiles p "
                    "LEFT JOIN groups g ON g.code=p.group_code WHERE p.id=?", (pid,)).fetchone()
    if not p:
        return None
    runs = [(r["game"], json.loads(r["data"]), r["created_at"]) for r in
            con.execute("SELECT game, data, created_at FROM runs WHERE profile_id=? ORDER BY id", (pid,))]
    acts = con.execute("SELECT type, at FROM activity WHERE profile_id=?", (pid,)).fetchall()
    xp, games, got, clean = 0, {}, {}, 0
    for game, d, at in runs:
        diff = d.get("difficulty") or {"easy": "easy", "normal": "medium", "hard": "hard"}.get(d.get("mode"), "easy")
        score = d.get("score") if isinstance(d.get("score"), (int, float)) else d.get("shield") or 0
        gain = (d.get("post") or 0) - (d.get("pre") or 0) if isinstance(d.get("pre"), int) and isinstance(d.get("post"), int) else 0
        xp += 50 + {"easy": 0, "medium": 25, "hard": 50}.get(diff, 0) + min(50, max(0, int(score)) // 2) + max(0, gain) * 10
        g = games.setdefault(game, {"plays": 0, "best": 0})
        g["plays"] += 1
        g["best"] = max(g["best"], int(score or 0))
        def win(key):
            got.setdefault(key, at)
        win("first_finish")
        if (d.get("credit") or 0) >= 700: win("credit_star")
        if (d.get("health") or 0) >= 80: win("healthy")
        if d.get("goal") is True or d.get("goal1") or d.get("goal2"): win("goal_getter")
        if game == "scam-spotter" and (d.get("acc") or 0) >= 80: win("scam_buster")
        if game == "jse-climb" and d.get("beatLerato"): win("beat_lerato")
        if game == "bank-match" and (d.get("stars") or 0) >= 3: win("bank_whiz")
        if gain > 0: win("quiz_climber")
        if diff == "hard": win("hard_hero")
        if not d.get("usedShark") and not d.get("shark"):
            clean += 1
            if clean >= 3: win("debt_free")
        if len(games) == 5: win("all_rounder")
    days = sorted({a["at"][:10] for a in acts})
    if len(days) >= 3:
        got.setdefault("regular", days[2])
    resumed = [a["at"] for a in acts if a["type"] == "resume"]
    if resumed and runs:
        got.setdefault("comeback", resumed[0])
    xp += len(got) * 20
    lvl = 0
    for i, (need, _) in enumerate(LEVEL_STEPS):
        if xp >= need:
            lvl = i
    nxt = LEVEL_STEPS[lvl + 1][0] if lvl + 1 < len(LEVEL_STEPS) else None
    return {"name": p["name"], "code": p["group_code"], "className": p["class_name"] or "", "school": p["school"] or "",
            "ageLabel": AGES.get(p["age"], ""), "joined": p["created_at"], "xp": xp, "level": lvl + 1,
            "levelName": LEVEL_STEPS[lvl][1], "levelFloor": LEVEL_STEPS[lvl][0], "nextLevel": nxt,
            "finished": len(runs), "games": games, "days": len(days),
            "badges": [{"id": b[0], "ic": b[1], "name": b[2], "desc": b[3], "got": b[0] in got, "at": got.get(b[0])} for b in BADGES]}


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def hash_pw(password, salt=None, iterations=PBKDF2_ITERATIONS):
    salt = salt or secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), iterations).hex()
    return h, salt, iterations


def create_user(con, username, password, role="facilitator"):
    h, salt, it = hash_pw(password)
    con.execute(
        "INSERT INTO users(username,pw_hash,salt,iterations,created_at,role) VALUES(?,?,?,?,?,?)",
        (username, h, salt, it, now_iso(), role),
    )
    con.commit()


def set_password(con, username, password):
    h, salt, it = hash_pw(password)
    cur = con.execute("UPDATE users SET pw_hash=?, salt=?, iterations=? WHERE username=?", (h, salt, it, username))
    con.execute("DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE username=?)", (username,))
    con.commit()
    return cur.rowcount


def check_login(con, username, password):
    row = con.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
    if not row:
        hash_pw(password)  # spend similar time either way
        return None
    h, _, _ = hash_pw(password, row["salt"], row["iterations"])
    return row if hmac.compare_digest(h, row["pw_hash"]) else None


def password_problem(password, username=""):
    """Return a message if the password is too weak, else ''."""
    if len(password) < MIN_PASSWORD:
        return f"password must be at least {MIN_PASSWORD} characters"
    low = password.lower()
    if low in COMMON_PASSWORDS or (username and username.lower() in low) or len(set(password)) < 4:
        return "that password is too easy to guess. Try a short sentence"
    return ""


def audit(con, actor, action, target="", ip="", detail=""):
    """Security log: logins, admin changes, exports, deletions. Caller holds the lock."""
    try:
        con.execute("INSERT INTO audit(at,actor,action,target,ip,detail) VALUES(?,?,?,?,?,?)",
                    (now_iso(), str(actor)[:64], action[:40], str(target)[:120], str(ip)[:64], str(detail)[:300]))
        con.commit()
    except sqlite3.Error:
        pass


def csv_safe(v):
    """Stop spreadsheet formula injection: a cell starting with = + - @ is shown as text."""
    if isinstance(v, str) and v[:1] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + v
    return v


def delete_player(con, pid):
    """Remove one learner and everything they did. Caller holds the lock. Returns the name or ''."""
    row = con.execute("SELECT name, group_code FROM profiles WHERE id=?", (pid,)).fetchone()
    if not row:
        return ""
    con.execute("DELETE FROM activity WHERE profile_id=?", (pid,))
    con.execute("DELETE FROM runs WHERE profile_id=?", (pid,))
    con.execute("DELETE FROM profiles WHERE id=?", (pid,))
    con.commit()
    return f"{row['name']} ({row['group_code']})"


PIN_ITERATIONS = 60_000
PIN_MAX_FAILS = 5            # per learner, then locked ...
PIN_LOCK_SECONDS = 15 * 60   # ... for 15 minutes
PIN_FAILS_PER_IP = 40        # per 10 minutes, so nobody can try PINs across a whole class


def pin_kind(age):
    return "pictures" if age == "junior" else "digits"


def pin_valid(pin, kind):
    """Digits: 4 numbers, not all the same or 1234-style. Pictures: 3 of 9 pictures, e.g. 'p358'."""
    if kind == "pictures":
        return bool(re.fullmatch(r"p[1-9]{3}", pin)) and len(set(pin[1:])) > 1
    if not re.fullmatch(r"\d{4}", pin) or len(set(pin)) == 1:
        return False
    return pin not in ("1234", "4321", "0123", "9876", "2580", "1212", "6969", "1004", "2000", "2020", "2026")


def pin_hash(pin, salt):
    return hashlib.pbkdf2_hmac("sha256", pin.encode(), bytes.fromhex(salt), PIN_ITERATIONS).hex()


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


# --- two-factor (TOTP, RFC 6238: works with Google Authenticator, Microsoft Authenticator, Authy)
def totp_new_secret():
    return base64.b32encode(secrets.token_bytes(20)).decode().rstrip("=")


def totp_code(secret, step):
    key = base64.b32decode(secret + "=" * (-len(secret) % 8))
    h = hmac.new(key, struct.pack(">Q", step), hashlib.sha1).digest()
    o = h[-1] & 0x0F
    return "%06d" % ((struct.unpack(">I", h[o:o + 4])[0] & 0x7FFFFFFF) % 1_000_000)


def totp_check(secret, code, last_step=0):
    """Return the matching time step (allowing 30 s either side) or 0. Codes can't be reused."""
    code = re.sub(r"\s", "", str(code))
    if not secret or not re.fullmatch(r"\d{6}", code):
        return 0
    now = int(time.time() // 30)
    for st in (now - 1, now, now + 1):
        if st > last_step and hmac.compare_digest(totp_code(secret, st), code):
            return st
    return 0


def setup_2fa_for_user(con, username, code, secret=None):
    """Turn on two-factor for `username` from the local machine (the CLI's setup-2fa), never from a request.
    Pass a known `secret` for tests; the CLI generates a fresh one. Returns the secret once it's confirmed
    with a matching `code`, or None if the user is unknown, already has two-factor, or the code didn't match."""
    row = con.execute("SELECT id, totp_secret FROM users WHERE username=?", (username,)).fetchone()
    if not row or row["totp_secret"]:
        return None
    secret = secret or totp_new_secret()
    st = totp_check(secret, code)
    if not st:
        return None
    con.execute("UPDATE users SET totp_secret=?, totp_pending='', totp_last=? WHERE id=?", (secret, st, row["id"]))
    con.commit()
    audit(con, "cli", "2fa_enabled", username, "", "command line")
    return secret


PENDING_2FA = {}   # ticket -> (user_id, expires, tries)
_pending_lock = threading.Lock()


# ------------------------------------------------------------------ rate limits
class RateLimiter:
    def __init__(self):
        self.lock = threading.Lock()
        self.events = {}

    def hit(self, key, limit, window):
        """Record an event; return True if still within the limit."""
        t = time.time()
        with self.lock:
            q = [x for x in self.events.get(key, []) if t - x < window]
            q.append(t)
            self.events[key] = q
            return len(q) <= limit

    def count(self, key, window):
        t = time.time()
        with self.lock:
            return len([x for x in self.events.get(key, []) if t - x < window])

    def reset(self, key):
        with self.lock:
            self.events.pop(key, None)


limiter = RateLimiter()


# ---------------------------------------------------------------------- server
class Handler(SimpleHTTPRequestHandler):
    server_version = "Choko/1.0"
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{".webmanifest": "application/manifest+json", ".js": "text/javascript"})
    con = None  # set in main()

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=PUBLIC_DIR, **kw)

    # --- helpers
    def log_message(self, fmt, *args):
        sys.stderr.write("%s  %s\n" % (self.log_date_time_string(), fmt % args))

    def ip(self):
        ip = self.client_address[0]
        if TRUST_PROXY and ip in ("127.0.0.1", "::1"):
            fwd = self.headers.get("CF-Connecting-IP") or (self.headers.get("X-Forwarded-For") or "").split(",")[0].strip()
            if fwd and re.fullmatch(r"[0-9a-fA-F:.]{3,45}", fwd):
                return fwd
        return ip

    def end_headers(self):
        p = urlparse(self.path).path
        if not p.startswith("/api/"):
            if p.endswith(".html") or p.endswith("/"):
                # pages: never stored by the browser or proxies (the service worker keeps its own offline copy)
                self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
            elif p.endswith((".js", ".css", ".webmanifest")):
                self.send_header("Cache-Control", "no-cache")          # always check for updates
            elif p.endswith((".woff2", ".png", ".svg", ".ico")):
                self.send_header("Cache-Control", "public, max-age=604800")  # fonts/images: a week, saves learners' data
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        if SECURE_COOKIES:
            self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        super().end_headers()

    def version_string(self):
        return "Choko"

    def list_directory(self, path):
        # never show folder listings
        self.send_error(404, "Not found")
        return None

    def send_json(self, obj, status=200, extra_headers=None):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra_headers or []):
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def error(self, status, msg):
        self.send_json({"error": msg}, status)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n < 0 or n > MAX_BODY:
            raise ValueError("too large")
        raw = self.rfile.read(n) if n else b"{}"
        return json.loads(raw or b"{}")

    def session_user(self):
        c = SimpleCookie(self.headers.get("Cookie", ""))
        if "mm_session" not in c:
            return None
        token = token_hash(c["mm_session"].value)
        with _db_lock:
            row = self.con.execute(
                "SELECT u.id, u.username, u.role, u.school, u.totp_secret, s.expires_at, s.mfa FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND u.active=1",
                (token,),
            ).fetchone()
            if not row:
                return None
            if row["expires_at"] < time.time():
                self.con.execute("DELETE FROM sessions WHERE token=?", (token,))
                self.con.commit()
                return None
        u = dict(row)
        # an HQ account that hasn't passed two-factor only gets facilitator powers until it does
        u["need_2fa"] = u["role"] == "sudo" and SUDO_2FA and not u["mfa"]
        if u["need_2fa"]:
            u["role"] = "facilitator"
        u["has_2fa"] = bool(u.pop("totp_secret"))
        return u

    def new_session(self, user, mfa):
        token = secrets.token_urlsafe(32)
        hours = SUDO_SESSION_HOURS if user["role"] == "sudo" else SESSION_HOURS
        self.con.execute("DELETE FROM sessions WHERE expires_at < ?", (time.time(),))
        self.con.execute("INSERT INTO sessions(token,user_id,expires_at,mfa) VALUES(?,?,?,?)",
                         (token_hash(token), user["id"], time.time() + hours * 3600, 1 if mfa else 0))
        self.con.commit()
        return self.cookie_header(token, hours * 3600)

    def sudo_denied(self, u):
        """Error response for non-HQ users, with a clear reason when it's only two-factor missing."""
        if not u:
            return self.error(401, "not logged in")
        if u.get("need_2fa"):
            return self.send_json({"error": "2fa_required", "has_2fa": u["has_2fa"]}, 403)
        return self.error(403, "sudo only")

    def my_codes(self, u):
        """Class codes this staff member can see: sudo sees everything (None); a facilitator sees their own classes.
        The owner of the first class also sees old results that have no class."""
        if u["role"] == "sudo":
            return None
        with _db_lock:
            codes = [r[0] for r in self.con.execute("SELECT code FROM groups WHERE owner_id=?", (u["id"],))]
            first = self.con.execute("SELECT owner_id FROM groups ORDER BY rowid LIMIT 1").fetchone()
        if first and first[0] == u["id"]:
            codes.append("")
        return codes

    def owns(self, u, code):
        if u["role"] == "sudo":
            return True
        with _db_lock:
            return bool(self.con.execute("SELECT 1 FROM groups WHERE code=? AND owner_id=?", (code, u["id"])).fetchone())

    def cookie_header(self, token, max_age):
        parts = [f"mm_session={token}", "Path=/", "HttpOnly", "SameSite=Strict", f"Max-Age={max_age}"]
        if SECURE_COOKIES:
            parts.append("Secure")
        return ("Set-Cookie", "; ".join(parts))

    def same_origin_ok(self):
        """Block cross-site writes: if an Origin header is present it must match our Host."""
        origin = self.headers.get("Origin")
        if not origin:
            return True
        return urlparse(origin).netloc == self.headers.get("Host")

    # --- routing
    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/api/health":
            return self.send_json({"ok": True, "app": "moneymoves"})
        if url.path == "/api/me":
            u = self.session_user()
            return self.send_json({"username": u["username"], "role": "sudo" if u["need_2fa"] else u["role"], "school": u["school"],
                                   "need_2fa": u["need_2fa"], "has_2fa": u["has_2fa"]}) if u else self.error(401, "not logged in")
        if url.path == "/api/code":
            # check a group code (welcome page). Only says whether it exists and which age group it is.
            if not limiter.hit("join:" + self.ip(), JOIN_PER_MINUTE, 60):
                return self.error(429, "slow down")
            code = parse_qs(url.query).get("code", [""])[0].strip().upper()
            with _db_lock:
                g = self.con.execute("SELECT code, age, difficulty FROM groups WHERE code=?", (code,)).fetchone() if CODE_RE.match(code) else None
            if not g:
                return self.error(404, "unknown code")
            return self.send_json({"code": g["code"], "age": g["age"], "label": AGES.get(g["age"], ""), "diff": diff_map(g["difficulty"])})
        if url.path == "/api/groups":
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            mine = self.my_codes(u)
            with _db_lock:
                rows = self.con.execute("""SELECT g.code, g.age, g.difficulty, g.name, g.school, g.course, g.created_at, u.username AS owner,
                                             (SELECT COUNT(*) FROM profiles p WHERE p.group_code=g.code) AS players
                                           FROM groups g LEFT JOIN users u ON u.id=g.owner_id
                                           ORDER BY CASE g.age WHEN 'junior' THEN 1 WHEN 'middle' THEN 2 ELSE 3 END, g.created_at""").fetchall()
            rows = [r for r in rows if mine is None or r["code"] in mine]
            return self.send_json({"groups": [dict(r, label=AGES.get(r["age"], ""), difficulty=diff_map(r["difficulty"])) for r in rows],
                                   "templates": list(TEMPLATES.values()), "me": {"username": u["username"], "role": u["role"], "school": u["school"]}})
        if url.path == "/api/staff/summary":
            # facilitator dashboard: players and activity (no staff accounts, no raw IDs beyond what the page needs)
            su = self.session_user()
            if not su:
                return self.error(401, "not logged in")
            mine = self.my_codes(su)
            keep = (lambda code: True) if mine is None else (lambda code: code in mine)
            with _db_lock:
                q = lambda sql, *a: [dict(r) for r in self.con.execute(sql, a).fetchall()]
                players = q("""SELECT p.id, p.name, p.group_code, p.grade, p.age_years, p.created_at, p.last_seen,
                                 (p.pin_hash<>'') AS has_pin, (p.pin_lock_until > CAST(strftime('%s','now') AS REAL)) AS locked,
                                 (SELECT COUNT(*) FROM runs r WHERE r.profile_id=p.id) AS finishes,
                                 (SELECT COUNT(*) FROM activity a WHERE a.profile_id=p.id AND a.type='open') AS opens,
                                 (SELECT COUNT(*) FROM activity a WHERE a.profile_id=p.id AND a.type='exit') AS exits,
                                 (SELECT COALESCE(SUM(CAST(json_extract(a.detail,'$.secs') AS INTEGER)),0) FROM activity a WHERE a.profile_id=p.id) AS secs
                               FROM profiles p ORDER BY p.last_seen DESC""")
                funnel = q("""SELECT p.group_code, a.game, SUM(a.type='open') AS opens, SUM(a.type='exit') AS exits, SUM(a.type='finish') AS finishes
                              FROM activity a JOIN profiles p ON p.id=a.profile_id WHERE a.game<>'' GROUP BY p.group_code, a.game""")
                daily = q("""SELECT substr(a.at,1,10) AS day, p.group_code, COUNT(DISTINCT a.profile_id) AS players
                             FROM activity a JOIN profiles p ON p.id=a.profile_id GROUP BY day, p.group_code ORDER BY day DESC LIMIT 200""")
                recent = q("""SELECT p.name, p.group_code, a.type, a.game, a.at FROM activity a JOIN profiles p ON p.id=a.profile_id
                              ORDER BY a.id DESC LIMIT 400""")
            players = [x for x in players if keep(x["group_code"])]
            with _db_lock:
                for x in players:
                    rw = compute_rewards(self.con, x["id"]) or {}
                    x["level"], x["levelName"], x["xp"] = rw.get("level"), rw.get("levelName"), rw.get("xp")
                    x["badges"] = len([b for b in rw.get("badges", []) if b["got"]])
            return self.send_json({"players": players, "funnel": [x for x in funnel if keep(x["group_code"])],
                                   "daily": [x for x in daily if keep(x["group_code"])], "recent": [x for x in recent if keep(x["group_code"])][:40]})
        if url.path == "/api/learn":
            # a learner's stars (finished games + playgrounds), notebook and class course. The profile id is their secret.
            pid = parse_qs(url.query).get("profile_id", [""])[0]
            if not PROFILE_RE.match(pid):
                return self.error(400, "invalid profile")
            with _db_lock:
                p = self.con.execute("SELECT p.id, g.age, g.course FROM profiles p LEFT JOIN groups g ON g.code=p.group_code WHERE p.id=?", (pid,)).fetchone()
                if not p:
                    return self.error(404, "unknown profile")
                done = {r[0] for r in self.con.execute("SELECT DISTINCT game FROM runs WHERE profile_id=?", (pid,))}
                notes = []
                for r in self.con.execute("SELECT type, detail, at FROM activity WHERE profile_id=? AND type IN ('quest','note') ORDER BY id DESC LIMIT 500", (pid,)):
                    try: d = json.loads(r["detail"] or "{}")
                    except ValueError: d = {}
                    if r["type"] == "quest" and d.get("quest") in QUEST_IDS:
                        done.add(d["quest"])
                    if r["type"] == "note" and d.get("text"):
                        notes.append({"key": str(d.get("key", ""))[:20], "text": str(d["text"])[:600], "at": r["at"]})
            return self.send_json({"done": sorted(done), "notes": notes, "age": p["age"] or "middle", "course": p["course"] or ""})
        if url.path == "/api/rewards":
            # a learner's own rewards (the profile id is their secret), or any learner's for staff
            pid = parse_qs(url.query).get("profile_id", [""])[0]
            if not PROFILE_RE.match(pid):
                return self.error(400, "invalid profile")
            with _db_lock:
                r = compute_rewards(self.con, pid)
            return self.send_json(r) if r else self.error(404, "unknown profile")
        if url.path.startswith("/api/sudo/"):
            return self.sudo_get(url)
        if url.path in ("/api/runs", "/api/runs.csv"):
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            if url.path == "/api/runs.csv" and u["role"] != "sudo":   # exports are HQ only
                return self.sudo_denied(u)
            qs = parse_qs(url.query)
            game = qs.get("game", [""])[0]
            klass = qs.get("class", [""])[0].upper()
            if game and game not in GAMES:
                return self.error(400, "unknown game")
            where, args = [], []
            if game:
                where.append("game=?"); args.append(game)
            if klass:
                where.append("class_code=?"); args.append(klass)
            mine = self.my_codes(u)
            if mine is not None:
                where.append("class_code IN (%s)" % ",".join("?" * len(mine)) if mine else "0")
                args.extend(mine)
            with _db_lock:
                q = "SELECT id, game, player_name, class_code, profile_id, data, created_at FROM runs"
                rows = self.con.execute(q + (" WHERE " + " AND ".join(where) if where else "") + " ORDER BY created_at",
                                        args).fetchall()
            runs = [{"id": r["id"], "game": r["game"], "name": r["player_name"], "class_code": r["class_code"],
                     "profile_id": r["profile_id"], "data": json.loads(r["data"]), "created_at": r["created_at"]} for r in rows]
            if url.path == "/api/runs":
                return self.send_json({"runs": runs})
            return self.send_csv(runs, game or "all")
        if url.path == "/api/funnel":
            fu = self.session_user()
            if not fu or fu["role"] != "sudo":   # covers every class, so HQ only
                return self.sudo_denied(fu)
            qs = parse_qs(url.query)
            game = qs.get("game", [""])[0]
            klass = qs.get("class", [""])[0].upper()
            if game not in GAMES:
                return self.error(400, "unknown game")
            q, args = "SELECT max_month, finished, month_secs FROM progress WHERE game=?", [game]
            if klass:
                q += " AND class_code=?"; args.append(klass)
            with _db_lock:
                rows = self.con.execute(q, args).fetchall()
            def median(xs):
                xs = sorted(x for x in xs if x and x > 0)
                return xs[len(xs) // 2] if xs else 0
            secs = [json.loads(r["month_secs"] or "[]") for r in rows]
            return self.send_json({
                "sessions": len(rows),
                "reached": [sum(1 for r in rows if r["max_month"] >= m) for m in range(1, 13)],
                "finished": sum(1 for r in rows if r["finished"]),
                "medianSecs": [median([(s[i] if i < len(s) and isinstance(s[i], (int, float)) else 0) for s in secs]) for i in range(12)],
            })
        if url.path == "/api/leaderboard":
            qs = parse_qs(url.query)
            game = qs.get("game", [""])[0]
            klass = qs.get("class", [""])[0].upper()
            if game not in GAMES or not klass or not CLASS_RE.match(klass):
                return self.error(400, "give a game and a class code")
            with _db_lock:
                rows = self.con.execute("SELECT player_name, data FROM runs WHERE game=? AND class_code=?",
                                        (game, klass)).fetchall()
            best = {}
            for r in rows:
                d = json.loads(r["data"])
                key = (r["player_name"] or "").lower()
                if key not in best or (d.get("score") or 0) > (best[key].get("score") or 0):
                    d["_name"] = r["player_name"]
                    best[key] = d
            players = list(best.values())
            def top(k):
                ranked = sorted(players, key=lambda d: d.get(k) or 0, reverse=True)[:5]
                return [{"name": d["_name"], "v": d.get(k) or 0} for d in ranked]
            return self.send_json({"players": len(players),
                                   "totalNw": sum((d.get("nw") or 0) for d in players),
                                   "cats": {k: top(k) for k in LEADERBOARD_CATS}})
        if url.path.startswith("/api/"):
            return self.error(404, "not found")
        return super().do_GET()

    def do_POST(self):
        url = urlparse(self.path)
        if not self.same_origin_ok():
            return self.error(403, "cross-site request blocked")
        try:
            body = self.read_json()
        except Exception:
            return self.error(400, "bad request")

        if url.path == "/api/login":
            key = "login:" + self.ip()
            if limiter.count(key, LOGIN_WINDOW) >= LOGIN_MAX_FAILS:
                return self.error(429, "too many attempts")
            username = str(body.get("username", ""))[:64]
            password = str(body.get("password", ""))[:256]
            ukey = "loginuser:" + username.lower()
            if limiter.count(ukey, USER_WINDOW) >= USER_MAX_FAILS:
                with _db_lock:
                    audit(self.con, username, "login_locked", ip=self.ip())
                return self.error(429, "too many attempts")
            with _db_lock:
                user = check_login(self.con, username, password)
                if not user:
                    limiter.hit(key, LOGIN_MAX_FAILS, LOGIN_WINDOW)
                    limiter.hit(ukey, USER_MAX_FAILS, USER_WINDOW)
                    audit(self.con, username, "login_failed", ip=self.ip())
                    return self.error(401, "wrong username or password")
                if not user["active"]:
                    audit(self.con, username, "login_blocked_inactive", ip=self.ip())
                    return self.error(403, "this account has been switched off. Ask the Choko team.")
                limiter.reset(key)
                if user["totp_secret"]:
                    ticket = secrets.token_urlsafe(24)
                    with _pending_lock:
                        for t in [t for t, v in PENDING_2FA.items() if v[1] < time.time()]:
                            PENDING_2FA.pop(t, None)
                        PENDING_2FA[ticket] = (user["id"], time.time() + 300, 0)
                    audit(self.con, username, "login_password_ok", ip=self.ip(), detail="waiting for 2FA code")
                    return self.send_json({"need_2fa": True, "ticket": ticket})
                limiter.reset(ukey)
                cookie = self.new_session(user, False)
                audit(self.con, username, "login", ip=self.ip())
            return self.send_json({"username": user["username"], "setup_2fa": user["role"] == "sudo" and SUDO_2FA},
                                  extra_headers=[cookie])

        if url.path == "/api/login/2fa":
            ticket = str(body.get("ticket", ""))[:64]
            with _pending_lock:
                item = PENDING_2FA.get(ticket)
            if not item or item[1] < time.time():
                return self.error(401, "that sign-in expired. Enter your password again.")
            with _db_lock:
                user = self.con.execute("SELECT * FROM users WHERE id=?", (item[0],)).fetchone()
                st = totp_check(user["totp_secret"], body.get("code", ""), user["totp_last"]) if user else 0
                if not st:
                    with _pending_lock:
                        tries = item[2] + 1
                        if tries >= 5:
                            PENDING_2FA.pop(ticket, None)
                        else:
                            PENDING_2FA[ticket] = (item[0], item[1], tries)
                    limiter.hit("loginuser:" + (user["username"].lower() if user else ""), USER_MAX_FAILS, USER_WINDOW)
                    audit(self.con, user["username"] if user else "?", "2fa_failed", ip=self.ip())
                    return self.error(401, "wrong code. Check the time on your phone and try the newest code.")
                with _pending_lock:
                    PENDING_2FA.pop(ticket, None)
                self.con.execute("UPDATE users SET totp_last=? WHERE id=?", (st, user["id"]))
                cookie = self.new_session(user, True)
                audit(self.con, user["username"], "login", ip=self.ip(), detail="with 2FA")
            return self.send_json({"username": user["username"]}, extra_headers=[cookie])

        if url.path in ("/api/2fa/setup", "/api/2fa/enable"):
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            if SECURE_COOKIES and (u["role"] == "sudo" or u.get("need_2fa")):
                # online, an HQ account without two-factor could be registered to someone else's phone first.
                # Teachers keep setting up two-factor this way; HQ does it locally with setup-2fa instead.
                return self.error(403, "Set up two-factor for HQ accounts on the local machine first.")
            with _db_lock:
                if url.path == "/api/2fa/setup":
                    if u["has_2fa"]:
                        return self.error(409, "two-factor is already on. Ask the Choko team to reset it if you lost your phone.")
                    secret = totp_new_secret()
                    self.con.execute("UPDATE users SET totp_pending=? WHERE id=?", (secret, u["id"]))
                    self.con.commit()
                    label = quote("Choko:" + u["username"], safe="")
                    return self.send_json({"secret": " ".join(secret[i:i + 4] for i in range(0, len(secret), 4)),
                                           "uri": f"otpauth://totp/{label}?secret={secret}&issuer={quote('Choko', safe='')}"})
                row = self.con.execute("SELECT totp_pending, totp_secret FROM users WHERE id=?", (u["id"],)).fetchone()
                if row["totp_secret"]:
                    return self.error(409, "two-factor is already on")
                st = totp_check(row["totp_pending"], body.get("code", ""))
                if not st:
                    audit(self.con, u["username"], "2fa_setup_failed", ip=self.ip())
                    return self.error(400, "that code didn't match. Check the key you typed and try the newest code.")
                self.con.execute("UPDATE users SET totp_secret=totp_pending, totp_pending='', totp_last=? WHERE id=?", (st, u["id"]))
                c = SimpleCookie(self.headers.get("Cookie", ""))
                self.con.execute("UPDATE sessions SET mfa=1 WHERE token=?", (token_hash(c["mm_session"].value),))
                self.con.commit()
                audit(self.con, u["username"], "2fa_enabled", ip=self.ip())
            return self.send_json({"ok": True})

        if url.path == "/api/logout":
            c = SimpleCookie(self.headers.get("Cookie", ""))
            if "mm_session" in c:
                with _db_lock:
                    self.con.execute("DELETE FROM sessions WHERE token=?", (token_hash(c["mm_session"].value),))
                    self.con.commit()
            return self.send_json({"ok": True}, extra_headers=[self.cookie_header("", 0)])

        if url.path == "/api/progress":
            if not limiter.hit("prog:" + self.ip(), PROGRESS_PER_MINUTE, 60):
                return self.error(429, "slow down")
            sid = str(body.get("sid", ""))[:40]
            game = body.get("game")
            if game not in GAMES or not re.match(r"^[a-z0-9]{6,40}$", sid):
                return self.error(400, "invalid progress")
            klass = str(body.get("class_code") or "").upper()[:12]
            klass = klass if CLASS_RE.match(klass) else ""
            name = str(body.get("name", "")).strip()[:MAX_NAME]
            try:
                month = max(0, min(12, int(body.get("max_month", 0))))
            except (TypeError, ValueError):
                month = 0
            secs = body.get("month_secs") or []
            secs = [int(x) if isinstance(x, (int, float)) else 0 for x in secs[:12]] if isinstance(secs, list) else []
            finished = 1 if body.get("finished") else 0
            t = now_iso()
            with _db_lock:
                self.con.execute("""INSERT INTO progress(sid,game,class_code,player_name,max_month,finished,month_secs,started_at,updated_at)
                    VALUES(?,?,?,?,?,?,?,?,?)
                    ON CONFLICT(sid) DO UPDATE SET max_month=MAX(max_month,excluded.max_month),
                      finished=MAX(finished,excluded.finished), month_secs=excluded.month_secs, updated_at=excluded.updated_at""",
                                 (sid, game, klass, name, month, finished, json.dumps(secs), t, t))
                self.con.commit()
            return self.send_json({"ok": True})

        if url.path == "/api/runs":
            game = body.get("game")
            data = body.get("data")
            if game not in GAMES or not isinstance(data, dict):
                return self.error(400, "invalid run")
            name = str(body.get("name", "")).strip()[:MAX_NAME]
            klass = str(body.get("class_code") or data.get("classCode") or "").upper()[:12]
            if not CLASS_RE.match(klass):
                klass = ""
            pid = str(body.get("profile_id") or "")
            run_id = str(body.get("run_id") or "")
            if not RUN_ID_RE.match(run_id):
                run_id = ""   # missing or malformed: save the run without one rather than refuse it (a refusal would be retried forever)
            with _db_lock:
                if run_id:
                    seen = self.con.execute("SELECT id FROM runs WHERE run_id=?", (run_id,)).fetchone()
                    if seen:   # already saved: a retry from the device's outbox, so it doesn't count towards the rate limit
                        return self.send_json({"ok": True, "id": seen["id"], "duplicate": True})
                if not limiter.hit("runs:" + self.ip(), RUNS_PER_MINUTE, 60):
                    return self.error(429, "slow down")
                prof = self.con.execute("SELECT id, name, group_code FROM profiles WHERE id=?", (pid,)).fetchone() if PROFILE_RE.match(pid) else None
                if prof:
                    name = name or prof["name"]
                    klass = prof["group_code"]
                cur = self.con.execute("INSERT INTO runs(game,player_name,class_code,data,created_at,profile_id,run_id) VALUES(?,?,?,?,?,?,?)",
                                       (game, name, klass, json.dumps(data), now_iso(), prof["id"] if prof else "", run_id))
                if prof:
                    detail = {k: data.get(k) for k in ("score", "health", "credit", "nw", "usedShark", "level") if k in data}
                    self.con.execute("INSERT INTO activity(profile_id,type,game,detail,at) VALUES(?,?,?,?,?)",
                                     (prof["id"], "finish", game, json.dumps(detail), now_iso()))
                    self.con.execute("UPDATE profiles SET last_seen=? WHERE id=?", (now_iso(), prof["id"]))
                self.con.commit()
            return self.send_json({"ok": True, "id": cur.lastrowid}, 201)

        if url.path == "/api/join":
            # welcome page: class code + first name + secret PIN -> player profile.
            # Step 1 (no pin): tells the page whether to ask "choose a PIN" or "enter your PIN".
            if not limiter.hit("join:" + self.ip(), JOIN_PER_MINUTE, 60):
                return self.error(429, "slow down")
            code = str(body.get("code", "")).strip().upper()
            name = re.sub(r"\s+", " ", str(body.get("name", "")).strip())[:MAX_NAME]
            pin = str(body.get("pin", "")).strip()[:8]
            if not CODE_RE.match(code) or not name:
                return self.error(400, "need a code and a name")
            key = name.lower()
            t = now_iso()
            with _db_lock:
                g = self.con.execute("SELECT code, age, difficulty FROM groups WHERE code=?", (code,)).fetchone()
                if not g:
                    return self.error(404, "unknown code")
                kind = pin_kind(g["age"])
                grade, years, bad = grade_and_age(body, g["age"])
                if bad:
                    return self.send_json({"error": bad, "grades": list(GRADES.get(g["age"], ())),
                                           "ages": [AGE_MIN, AGE_MAX]}, 400)
                prof = self.con.execute("SELECT * FROM profiles WHERE group_code=? AND name_key=?", (code, key)).fetchone()
                has_pin = bool(prof and prof["pin_hash"])
                if not pin:
                    return self.send_json({"need_pin": True, "mode": "enter" if has_pin else "create", "kind": kind})
                if has_pin:
                    if prof["pin_lock_until"] > time.time():
                        return self.send_json({"error": "locked", "minutes": int((prof["pin_lock_until"] - time.time()) // 60) + 1}, 423)
                    if limiter.count("pinfail:" + self.ip(), 600) >= PIN_FAILS_PER_IP:
                        return self.error(429, "too many tries")
                    if not hmac.compare_digest(pin_hash(pin, prof["pin_salt"]), prof["pin_hash"]):
                        fails = prof["pin_fails"] + 1
                        lock = time.time() + PIN_LOCK_SECONDS if fails >= PIN_MAX_FAILS else 0
                        self.con.execute("UPDATE profiles SET pin_fails=?, pin_lock_until=? WHERE id=?", (0 if lock else fails, lock, prof["id"]))
                        self.con.commit()
                        limiter.hit("pinfail:" + self.ip(), PIN_FAILS_PER_IP, 600)
                        if lock:
                            audit(self.con, f"learner {name} ({code})", "pin_locked", prof["id"][:8], self.ip())
                            return self.send_json({"error": "locked", "minutes": PIN_LOCK_SECONDS // 60}, 423)
                        return self.send_json({"error": "wrong_pin", "left": PIN_MAX_FAILS - fails}, 401)
                    pid = prof["id"]
                    self.con.execute("UPDATE profiles SET last_seen=?, pin_fails=0, grade=COALESCE(?,grade), age_years=COALESCE(?,age_years) WHERE id=?", (t, grade, years, pid))
                else:
                    if not pin_valid(pin, kind):
                        return self.send_json({"error": "weak_pin"}, 400)
                    salt = secrets.token_hex(16)
                    if prof:   # older profile without a PIN, or the teacher reset it: the learner sets a new one
                        pid = prof["id"]
                        self.con.execute("UPDATE profiles SET pin_hash=?, pin_salt=?, pin_fails=0, pin_lock_until=0, last_seen=?, grade=COALESCE(?,grade), age_years=COALESCE(?,age_years) WHERE id=?",
                                         (pin_hash(pin, salt), salt, t, grade, years, pid))
                    else:
                        if grade is None or years is None:   # a new learner must give both
                            return self.send_json({"error": "need_grade_age", "grades": list(GRADES.get(g["age"], ())),
                                                   "ages": [AGE_MIN, AGE_MAX]}, 400)
                        pid = secrets.token_urlsafe(18)
                        self.con.execute("INSERT INTO profiles(id,name,name_key,group_code,created_at,last_seen,pin_hash,pin_salt,grade,age_years) VALUES(?,?,?,?,?,?,?,?,?,?)",
                                         (pid, name, key, code, t, t, pin_hash(pin, salt), salt, grade, years))
                returning = bool(prof)
                self.con.execute("INSERT INTO activity(profile_id,type,game,detail,at) VALUES(?,?,?,?,?)",
                                 (pid, "join", "", json.dumps({"returning": returning, "grade": grade, "age": years}), t))
                self.con.commit()
            return self.send_json({"id": pid, "name": prof["name"] if prof else name, "code": code, "age": g["age"],
                                   "label": AGES.get(g["age"], ""), "returning": returning, "grade": grade, "age_years": years,
                                   "diff": diff_map(g["difficulty"])})

        if url.path == "/api/reset-pin":
            # facilitator (for their own class) or HQ: learner forgot their PIN; they choose a new one next time
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            pid = str(body.get("profile_id", ""))
            if not PROFILE_RE.match(pid):
                return self.error(400, "invalid player")
            with _db_lock:
                prof = self.con.execute("SELECT name, group_code FROM profiles WHERE id=?", (pid,)).fetchone()
                if not prof:
                    return self.error(404, "unknown player")
            if not self.owns(u, prof["group_code"]):
                return self.error(403, "not your class")
            with _db_lock:
                self.con.execute("UPDATE profiles SET pin_hash='', pin_salt='', pin_fails=0, pin_lock_until=0 WHERE id=?", (pid,))
                self.con.commit()
                audit(self.con, u["username"], "pin_reset", f"{prof['name']} ({prof['group_code']})", self.ip())
            return self.send_json({"ok": True})

        if url.path == "/api/groups/course":
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            code = str(body.get("code", "")).upper()
            course = str(body.get("course", ""))
            if course not in COURSE_TERMS:
                return self.error(400, "invalid course")
            if not self.owns(u, code):
                return self.error(403, "not your class")
            with _db_lock:
                cur = self.con.execute("UPDATE groups SET course=? WHERE code=?", (course, code))
                self.con.commit()
            return self.send_json({"ok": True, "course": course}) if cur.rowcount else self.error(404, "unknown code")

        if url.path == "/api/groups/difficulty":
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            code = str(body.get("code", "")).upper()
            if not self.owns(u, code):
                return self.error(403, "not your class")
            game = body.get("game")
            level = body.get("level")
            if level not in DIFFS or (game != "*" and game not in GAMES):
                return self.error(400, "invalid difficulty")
            with _db_lock:
                g = self.con.execute("SELECT difficulty FROM groups WHERE code=?", (code,)).fetchone()
                if not g:
                    return self.error(404, "unknown code")
                d = diff_map(g["difficulty"])
                for k in (GAMES if game == "*" else [game]):
                    d[k] = level
                self.con.execute("UPDATE groups SET difficulty=? WHERE code=?", (json.dumps(d), code))
                self.con.commit()
            return self.send_json({"ok": True, "difficulty": d})

        if url.path == "/api/groups":
            # a facilitator creates a class from a template
            u = self.session_user()
            if not u:
                return self.error(401, "not logged in")
            tpl = TEMPLATES.get(str(body.get("template", "")))
            if not tpl:
                return self.error(400, "pick a template")
            name = re.sub(r"\s+", " ", str(body.get("name", "")).strip())[:40] or tpl["name"]
            school = re.sub(r"\s+", " ", str(body.get("school", "")).strip())[:60] or u["school"]
            with _db_lock:
                if self.con.execute("SELECT COUNT(*) FROM groups WHERE owner_id=?", (u["id"],)).fetchone()[0] >= 60:
                    return self.error(400, "too many classes")
                for _ in range(20):
                    code = "".join(secrets.choice(CODE_CHARS) for _ in range(5))
                    if not self.con.execute("SELECT 1 FROM groups WHERE code=?", (code,)).fetchone():
                        break
                diff = {g: tpl["level"] for g in GAMES}
                self.con.execute("INSERT INTO groups(code,age,created_at,difficulty,owner_id,name,school) VALUES(?,?,?,?,?,?,?)",
                                 (code, tpl["age"], now_iso(), json.dumps(diff), u["id"], name, school))
                self.con.commit()
                audit(self.con, u["username"], "class_created", code, self.ip(), name)
            return self.send_json({"ok": True, "code": code}, 201)

        if url.path in ("/api/sudo/user-password", "/api/sudo/user-active", "/api/sudo/group-owner", "/api/sudo/delete-player"):
            u = self.session_user()
            if not u or u["role"] != "sudo":
                return self.sudo_denied(u)
            with _db_lock:
                if url.path == "/api/sudo/delete-player":
                    pid = str(body.get("profile_id", ""))
                    if not PROFILE_RE.match(pid):
                        return self.error(400, "invalid player")
                    n = delete_player(self.con, pid)
                    if not n:
                        return self.error(404, "unknown player")
                    audit(self.con, u["username"], "player_deleted", n, self.ip(), "POPIA / data request")
                    return self.send_json({"ok": True})
                if url.path == "/api/sudo/group-owner":
                    code = str(body.get("code", "")).strip().upper()
                    target = self.con.execute("SELECT id FROM users WHERE username=?", (str(body.get("username", "")),)).fetchone()
                    if not target:
                        return self.error(404, "unknown facilitator")
                    cur = self.con.execute("UPDATE groups SET owner_id=? WHERE code=?", (target["id"], code))
                    self.con.commit()
                    if cur.rowcount:
                        audit(self.con, u["username"], "class_moved", code, self.ip(), "to " + str(body.get("username", "")))
                    return self.send_json({"ok": True}) if cur.rowcount else self.error(404, "unknown class code")
                username = str(body.get("username", ""))
                target = self.con.execute("SELECT id, role FROM users WHERE username=?", (username,)).fetchone()
                if not target:
                    return self.error(404, "unknown user")
                if url.path == "/api/sudo/user-password":
                    pw = str(body.get("password", ""))
                    if password_problem(pw, username):
                        return self.error(400, password_problem(pw, username))
                    set_password(self.con, username, pw)   # also logs them out everywhere
                    audit(self.con, u["username"], "password_reset", username, self.ip())
                    return self.send_json({"ok": True})
                active = 1 if body.get("active") else 0
                if target["id"] == u["id"] and not active:
                    return self.error(400, "you can't switch off your own account")
                self.con.execute("UPDATE users SET active=? WHERE id=?", (active, target["id"]))
                if not active:
                    self.con.execute("DELETE FROM sessions WHERE user_id=?", (target["id"],))
                self.con.commit()
                audit(self.con, u["username"], "account_switched_on" if active else "account_switched_off", username, self.ip())
            return self.send_json({"ok": True})

        if url.path == "/api/sudo/users":
            u = self.session_user()
            if not u or u["role"] != "sudo":
                return self.sudo_denied(u)
            username = str(body.get("username", "")).strip()[:40]
            password = str(body.get("password", ""))
            school = str(body.get("school", "")).strip()[:60]
            if not USERNAME_RE.match(username):
                return self.error(400, "username: 3+ letters/numbers")
            if password_problem(password, username):
                return self.error(400, password_problem(password, username))
            with _db_lock:
                try:
                    create_user(self.con, username, password)
                except sqlite3.IntegrityError:
                    return self.error(409, "that username exists")
                self.con.execute("UPDATE users SET school=? WHERE username=?", (school, username))
                self.con.commit()
                audit(self.con, u["username"], "user_created", username, self.ip(), school)
            return self.send_json({"ok": True}, 201)

        if url.path == "/api/activity":
            if not limiter.hit("act:" + self.ip(), ACTIVITY_PER_MINUTE, 60):
                return self.error(429, "slow down")
            pid = str(body.get("profile_id", ""))
            typ = str(body.get("type", ""))
            game = str(body.get("game", ""))
            if not PROFILE_RE.match(pid) or typ not in ACTIVITY_TYPES or (game and game not in GAMES):
                return self.error(400, "invalid activity")
            detail = body.get("detail") if isinstance(body.get("detail"), dict) else {}
            detail = json.dumps(detail)[:2000]
            t = now_iso()
            with _db_lock:
                if not self.con.execute("SELECT 1 FROM profiles WHERE id=?", (pid,)).fetchone():
                    return self.error(404, "unknown profile")
                self.con.execute("INSERT INTO activity(profile_id,type,game,detail,at) VALUES(?,?,?,?,?)", (pid, typ, game, detail, t))
                self.con.execute("UPDATE profiles SET last_seen=? WHERE id=?", (t, pid))
                self.con.commit()
            return self.send_json({"ok": True})

        return self.error(404, "not found")

    def do_DELETE(self):
        url = urlparse(self.path)
        if not self.same_origin_ok():
            return self.error(403, "cross-site request blocked")
        if url.path == "/api/runs":
            u = self.session_user()
            if not u or u["role"] != "sudo":   # deleting data is HQ only
                return self.sudo_denied(u)
            game = parse_qs(url.query).get("game", [""])[0]
            if game not in GAMES:
                return self.error(400, "say which game to clear")
            mine = self.my_codes(u)
            with _db_lock:
                if mine is None:
                    n = self.con.execute("DELETE FROM runs WHERE game=?", (game,)).rowcount
                elif mine:
                    n = self.con.execute("DELETE FROM runs WHERE game=? AND class_code IN (%s)" % ",".join("?" * len(mine)), [game] + mine).rowcount
                else:
                    n = 0
                self.con.commit()
                audit(self.con, u["username"], "results_cleared", game, self.ip(), f"{n} results")
            return self.send_json({"ok": True, "deleted": n})
        if url.path == "/api/groups":
            u = self.session_user()
            if not u or u["role"] != "sudo":   # deleting is HQ only; a teacher asks the Choko team
                return self.sudo_denied(u)
            code = parse_qs(url.query).get("code", [""])[0].upper()
            with _db_lock:
                self.con.execute("DELETE FROM groups WHERE code=?", (code,))
                self.con.commit()
                audit(self.con, u["username"], "class_deleted", code, self.ip())
            return self.send_json({"ok": True})
        return self.error(404, "not found")

    # --- sudo (secret HQ page): everything, for analysis
    def sudo_get(self, url):
        u = self.session_user()
        if not u or u["role"] != "sudo":
            return self.sudo_denied(u)
        qs = parse_qs(url.query)
        with _db_lock:
            if url.path == "/api/sudo/audit":
                rows = self.con.execute("SELECT at, actor, action, target, ip, detail FROM audit ORDER BY id DESC LIMIT 1000").fetchall()
                fails = self.con.execute("SELECT COUNT(*) FROM audit WHERE action IN ('login_failed','2fa_failed','login_locked') AND at > ?",
                                         (datetime.fromtimestamp(time.time() - 86400, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),)).fetchone()[0]
                twofa = self.con.execute("SELECT username, role, totp_secret<>'' AS on2fa FROM users WHERE active=1 ORDER BY id").fetchall()
                return self.send_json({"log": [dict(r) for r in rows], "fails24h": fails,
                                       "accounts": [{"username": r["username"], "role": r["role"], "two_factor": bool(r["on2fa"])} for r in twofa]})
            if url.path == "/api/sudo/overview":
                q = lambda sql, *a: self.con.execute(sql, a).fetchall()
                d_from = qs.get("from", [""])[0][:10]
                d_to = qs.get("to", [""])[0][:10]
                if not re.match(r"^\d{4}-\d\d-\d\d$", d_from): d_from = "0000-01-01"
                if not re.match(r"^\d{4}-\d\d-\d\d$", d_to): d_to = "9999-12-31"
                lo, hi = d_from, d_to + "T99"          # ISO strings compare in date order
                players = q("""SELECT p.id, p.name, p.group_code, p.grade, p.age_years, g.age, g.school, p.created_at, p.last_seen,
                                 (SELECT COUNT(*) FROM activity a WHERE a.profile_id=p.id AND a.type='open' AND a.at BETWEEN ? AND ?) AS opens,
                                 (SELECT COUNT(*) FROM runs r WHERE r.profile_id=p.id AND r.created_at BETWEEN ? AND ?) AS finishes,
                                 (SELECT COUNT(*) FROM activity a WHERE a.profile_id=p.id AND a.type='exit' AND a.at BETWEEN ? AND ?) AS exits,
                                 (SELECT COALESCE(SUM(CAST(json_extract(a.detail,'$.secs') AS INTEGER)),0) FROM activity a WHERE a.profile_id=p.id AND a.at BETWEEN ? AND ?) AS secs
                               FROM profiles p LEFT JOIN groups g ON g.code=p.group_code
                               WHERE EXISTS(SELECT 1 FROM activity a WHERE a.profile_id=p.id AND a.at BETWEEN ? AND ?) OR p.created_at BETWEEN ? AND ?
                               ORDER BY p.last_seen DESC""", lo, hi, lo, hi, lo, hi, lo, hi, lo, hi, lo, hi)
                runs = q("SELECT id, game, player_name, class_code, profile_id, data, created_at FROM runs WHERE created_at BETWEEN ? AND ? ORDER BY id DESC LIMIT 20000", lo, hi)
                acts = q("""SELECT a.id, a.profile_id, p.name, p.group_code, a.type, a.game, a.detail, a.at
                            FROM activity a LEFT JOIN profiles p ON p.id=a.profile_id WHERE a.at BETWEEN ? AND ? ORDER BY a.id DESC LIMIT 400""", lo, hi)
                daily = q("""SELECT substr(at,1,10) AS day, COUNT(*) AS events, COUNT(DISTINCT profile_id) AS players
                             FROM activity WHERE at BETWEEN ? AND ? GROUP BY day ORDER BY day DESC LIMIT 60""", lo, hi)
                games = q("""SELECT game, SUM(type='open') AS opens, SUM(type='exit') AS exits, SUM(type='resume') AS resumes,
                                    SUM(type='finish') AS finishes FROM activity WHERE game<>'' AND at BETWEEN ? AND ? GROUP BY game""", lo, hi)
                groups = q("""SELECT g.code, g.age, g.difficulty, g.name, g.school, u.username AS owner FROM groups g
                              LEFT JOIN users u ON u.id=g.owner_id ORDER BY g.age, g.created_at""")
                users = q("SELECT username, role, school, created_at, active FROM users ORDER BY id")
                # drop-off: for every player and game, the last thing that happened. If it's an exit, that's where they stopped.
                last = {}
                for r in q("""SELECT profile_id, game, type, detail, at FROM activity
                              WHERE game<>'' AND type IN ('open','resume','restart','exit','finish') AND at BETWEEN ? AND ? ORDER BY id""", lo, hi):
                    last[(r["profile_id"], r["game"])] = r
                drop = {}
                for (pid, game), r in last.items():
                    if r["type"] == "finish":
                        continue
                    where = ""
                    if r["type"] == "exit":
                        try: where = json.loads(r["detail"] or "{}").get("where") or ""
                        except ValueError: where = ""
                    where = where or ("Before the first save" if r["type"] != "exit" else "Unknown spot")
                    k = (game, where)
                    drop[k] = drop.get(k, 0) + 1
                started = {}
                for (pid, game) in last:
                    started[game] = started.get(game, 0) + 1
                dropoff = [{"game": g, "where": w, "players": n, "of": started.get(g, 0)} for (g, w), n in drop.items()]
                # return rate: did a player come back on a later day / a week or more after their first visit?
                now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
                ret = {"d1": [0, 0], "w1": [0, 0]}
                by_group = {}
                for r in q("""SELECT a.profile_id, p.group_code, MIN(a.at) AS first, MAX(a.at) AS lastat,
                                     COUNT(DISTINCT substr(a.at,1,10)) AS days FROM activity a JOIN profiles p ON p.id=a.profile_id
                              GROUP BY a.profile_id HAVING MIN(a.at) BETWEEN ? AND ?""", lo, hi):
                    f = datetime.strptime(r["first"][:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc)
                    age_days = (datetime.now(timezone.utc) - f).total_seconds() / 86400
                    l = datetime.strptime(r["lastat"][:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc)
                    gap = (l - f).total_seconds() / 86400
                    bg = by_group.setdefault(r["group_code"], {"d1": [0, 0], "w1": [0, 0]})
                    if age_days >= 1:
                        ok = 1 if r["days"] > 1 else 0
                        ret["d1"][0] += ok; ret["d1"][1] += 1; bg["d1"][0] += ok; bg["d1"][1] += 1
                    if age_days >= 7:
                        ok = 1 if gap >= 7 else 0
                        ret["w1"][0] += ok; ret["w1"][1] += 1; bg["w1"][0] += ok; bg["w1"][1] += 1
                pred, quests, notes_n, hints_n = {}, {}, 0, 0
                for r in q("""SELECT type, game, detail FROM activity WHERE type IN ('predict','quest','note','hint') AND at BETWEEN ? AND ?""", lo, hi):
                    try: d = json.loads(r["detail"] or "{}")
                    except ValueError: d = {}
                    if r["type"] == "predict" and d.get("id"):
                        o = pred.setdefault(str(d["id"])[:20], {"n": 0, "right": 0, "choices": {}})
                        o["n"] += 1; o["right"] += 1 if d.get("right") else 0
                        c = str(d.get("choice")); o["choices"][c] = o["choices"].get(c, 0) + 1
                    elif r["type"] == "quest" and d.get("quest") in QUEST_IDS:
                        quests[d["quest"]] = quests.get(d["quest"], 0) + 1
                    elif r["type"] == "note":
                        notes_n += 1
                    elif r["type"] == "hint":
                        hints_n += 1
                return self.send_json({
                    "learn": {"predict": pred, "playgrounds": quests, "notes": notes_n, "hints": hints_n},
                    "range": {"from": d_from, "to": d_to},
                    "players": [dict(r) for r in players],
                    "runs": [dict(r, data=json.loads(r["data"])) for r in runs],
                    "activity": [dict(r, detail=json.loads(r["detail"] or "{}")) for r in acts],
                    "daily": [dict(r) for r in daily], "games": [dict(r) for r in games],
                    "groups": [dict(r, label=AGES.get(r["age"], ""), difficulty=diff_map(r["difficulty"])) for r in groups],
                    "users": [dict(r) for r in users],
                    "dropoff": dropoff, "retention": ret, "retention_by_group": by_group})
            if url.path == "/api/sudo/player":
                pid = qs.get("id", [""])[0]
                p = self.con.execute("SELECT id, name, group_code, grade, age_years, created_at, last_seen, pin_fails, pin_lock_until FROM profiles WHERE id=?", (pid,)).fetchone()
                if not p:
                    return self.error(404, "unknown player")
                acts = self.con.execute("SELECT type, game, detail, at FROM activity WHERE profile_id=? ORDER BY id DESC LIMIT 500", (pid,)).fetchall()
                runs = self.con.execute("SELECT game, data, created_at FROM runs WHERE profile_id=? ORDER BY id DESC", (pid,)).fetchall()
                return self.send_json({"player": dict(p), "activity": [dict(r, detail=json.loads(r["detail"] or "{}")) for r in acts],
                                       "runs": [dict(r, data=json.loads(r["data"])) for r in runs]})
            if url.path == "/api/sudo/activity.csv":
                rows = self.con.execute("""SELECT a.at, p.name, p.group_code, a.type, a.game, a.detail, a.profile_id
                                           FROM activity a LEFT JOIN profiles p ON p.id=a.profile_id ORDER BY a.id""").fetchall()
                buf = io.StringIO(); w = csv.writer(buf)
                w.writerow(["at", "player", "group_code", "type", "game", "detail", "profile_id"])
                for r in rows:
                    w.writerow([csv_safe(x) for x in r])
                audit(self.con, u["username"], "export_csv", "all activity", self.ip())
                body = buf.getvalue().encode("utf-8-sig")
                self.send_response(200)
                self.send_header("Content-Type", "text/csv; charset=utf-8")
                self.send_header("Content-Disposition", 'attachment; filename="finlit-activity.csv"')
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(body)
                return
        return self.error(404, "not found")

    def send_csv(self, runs, label):
        keys = []
        for r in runs:
            for k in r["data"].keys():
                if k not in keys and k != "name":
                    keys.append(k)
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(["id", "game", "player_name", "class_code", "created_at"] + keys)
        for r in runs:
            w.writerow([csv_safe(x) for x in [r["id"], r["game"], r["name"], r.get("class_code", ""), r["created_at"]] +
                       [json.dumps(v) if isinstance(v, (list, dict)) else v for v in (r["data"].get(k, "") for k in keys)]])
        body = buf.getvalue().encode("utf-8-sig")
        self.send_response(200)
        self.send_header("Content-Type", "text/csv; charset=utf-8")
        self.send_header("Content-Disposition", f'attachment; filename="moneymoves-{label}.csv"')
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


# -------------------------------------------------------------- data safety
def lock_down_files():
    """Only the account running Choko may read the database and backups (macOS/Linux)."""
    for path, mode in ((os.path.dirname(DB_PATH), 0o700), (DB_PATH, 0o600), (BACKUP_DIR, 0o700)):
        try:
            if os.path.exists(path):
                os.chmod(path, mode)
        except OSError:
            pass


def _openssl(args, password):
    exe = shutil.which("openssl")
    if not exe:
        sys.exit("openssl was not found. Install it, or run backup with --no-encrypt (not recommended).")
    env = dict(os.environ, CHOKO_BK_PW=password)
    r = subprocess.run([exe, "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-salt", "-pass", "env:CHOKO_BK_PW"] + args,
                       env=env, capture_output=True)
    if r.returncode != 0:
        sys.exit("Encryption step failed: " + r.stderr.decode(errors="ignore")[:300])


def cli_backup(con, keep, no_encrypt):
    os.makedirs(BACKUP_DIR, exist_ok=True)
    lock_down_files()
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    pw = os.environ.get("MM_BACKUP_PASSWORD", "")
    if not no_encrypt and len(pw) < 12:
        sys.exit("Set MM_BACKUP_PASSWORD (12+ characters) first, e.g.  export MM_BACKUP_PASSWORD='...'\n"
                 "Keep that password somewhere safe (a password manager). Without it the backups can't be opened.")
    fd, tmp = tempfile.mkstemp(suffix=".db", dir=BACKUP_DIR)
    os.close(fd)
    try:
        dst = sqlite3.connect(tmp)
        with _db_lock:
            con.backup(dst)          # consistent copy, even while the server is running
        dst.close()
        if no_encrypt:
            out = os.path.join(BACKUP_DIR, f"choko-{stamp}.db")
            os.replace(tmp, out)
        else:
            out = os.path.join(BACKUP_DIR, f"choko-{stamp}.db.enc")
            _openssl(["-in", tmp, "-out", out], pw)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    os.chmod(out, 0o600)
    olds = sorted(glob.glob(os.path.join(BACKUP_DIR, "choko-*.db*")))
    for old in olds[:-keep] if keep > 0 else []:
        os.remove(old)
    audit(con, "cli", "backup", os.path.basename(out), "", "encrypted" if not no_encrypt else "NOT encrypted")
    print(f"Backup written: {out}\nCopy the backups folder somewhere off this machine too (USB drive or cloud storage).")


def cli_restore(path):
    if not path or not os.path.exists(path):
        sys.exit("Usage: python3 server.py restore backups/choko-YYYYMMDD-HHMMSS.db.enc")
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    out = os.path.join(os.path.dirname(DB_PATH), f"restored-{stamp}.db")
    if path.endswith(".enc"):
        pw = os.environ.get("MM_BACKUP_PASSWORD") or getpass.getpass("Backup password: ")
        try:
            _openssl(["-d", "-in", path, "-out", out], pw)
        except SystemExit:
            if os.path.exists(out):
                os.remove(out)
            sys.exit("Couldn't decrypt that backup: wrong password or a damaged file.")
    else:
        shutil.copyfile(path, out)
    os.chmod(out, 0o600)
    try:
        n = sqlite3.connect(out).execute("SELECT COUNT(*) FROM profiles").fetchone()[0]
    except sqlite3.Error:
        os.remove(out)
        sys.exit("That doesn't look like a Choko backup (or the password is wrong).")
    print(f"Restored to {out} ({n} learners).\nTo use it: stop the server, then start it with  MM_DB_PATH={out} python3 server.py\n"
          f"(or rename it to {os.path.basename(DB_PATH)} after keeping a copy of the current file).")


def cli_cleanup(con, days, dry):
    cutoff = datetime.fromtimestamp(time.time() - days * 86400, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    acut = datetime.fromtimestamp(time.time() - AUDIT_DAYS * 86400, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    old = [r[0] for r in con.execute("SELECT id FROM profiles WHERE last_seen < ?", (cutoff,))]
    nlog = con.execute("SELECT COUNT(*) FROM audit WHERE at < ?", (acut,)).fetchone()[0]
    print(f"Learners not seen for {days} days: {len(old)}.  Security-log lines older than {AUDIT_DAYS} days: {nlog}.")
    if dry:
        print("Dry run: nothing deleted.")
        return
    with _db_lock:
        for pid in old:
            delete_player(con, pid)
        con.execute("DELETE FROM audit WHERE at < ?", (acut,))
        con.execute("DELETE FROM sessions WHERE expires_at < ?", (time.time(),))
        con.commit()
        con.execute("VACUUM")
    audit(con, "cli", "cleanup", f"{len(old)} learners", "", f"older than {days} days")
    print("Done. Deleted data can't be recovered (except from backups made before today).")


def cli_setup_2fa(con, username):
    """Turn on two-factor for an HQ (sudo) account from the machine itself: run this locally, never over
    the public tunnel. Prints the secret and a QR-friendly otpauth URI, then confirms with a 6-digit code."""
    row = con.execute("SELECT totp_secret FROM users WHERE username=?", (username,)).fetchone()
    if not row:
        sys.exit("No such user.")
    if row["totp_secret"]:
        sys.exit(f"'{username}' already has two-factor set up. Use reset-2fa first if you need to redo it.")
    secret = totp_new_secret()
    label = quote("Choko:" + username, safe="")
    uri = f"otpauth://totp/{label}?secret={secret}&issuer={quote('Choko', safe='')}"
    print(f"Secret: {' '.join(secret[i:i + 4] for i in range(0, len(secret), 4))}")
    print(f"Or add it with this URI (works as a QR code too): {uri}")
    code = input("6-digit code from the app: ").strip()
    if not setup_2fa_for_user(con, username, code, secret=secret):
        sys.exit("That code didn't match. Run this again and try the newest code.")
    print(f"Two-factor turned on for '{username}'.")


def cli_remove_demo_codes(con):
    codes = [c for c, _ in DEFAULT_CODES]
    cur = con.execute("DELETE FROM groups WHERE code IN (%s)" % ",".join("?" * len(codes)), codes)
    con.commit()
    audit(con, "cli", "demo_codes_removed", ", ".join(codes), "", f"{cur.rowcount} removed")
    print(f"Removed {cur.rowcount} demo class code(s) ({', '.join(codes)}). Any learners and results already in them are kept.")


def cli_rename_user(con, old, new):
    if not USERNAME_RE.match(new):
        sys.exit("New username: 3+ letters, numbers, dot, underscore or hyphen")
    row = con.execute("SELECT id FROM users WHERE username=?", (old,)).fetchone()
    if not row:
        sys.exit("No such user.")
    try:
        con.execute("UPDATE users SET username=? WHERE id=?", (new, row["id"]))
    except sqlite3.IntegrityError:
        sys.exit("That username already exists.")
    con.execute("DELETE FROM sessions WHERE user_id=?", (row["id"],))
    con.commit()
    audit(con, "cli", "user_renamed", new, "", f"was '{old}'")
    print(f"Renamed '{old}' to '{new}'. They're logged out everywhere and sign in with the new name next time.")


# ------------------------------------------------------------------------- cli
def ask_password(confirm=True):
    pw = getpass.getpass("New password: ")
    if password_problem(pw):
        sys.exit(password_problem(pw).capitalize() + ".")
    if confirm and getpass.getpass("Repeat password: ") != pw:
        sys.exit("Passwords don't match.")
    return pw


def main():
    p = argparse.ArgumentParser(description="Choko local server")
    p.add_argument("command", nargs="?", default="serve",
                   choices=["serve", "set-password", "add-user", "delete-user", "list-users", "add-sudo", "set-code", "list-codes",
                            "backup", "restore", "cleanup", "delete-player", "reset-2fa", "setup-2fa", "remove-demo-codes",
                            "rename-user", "audit"])
    p.add_argument("username", nargs="?")
    p.add_argument("extra", nargs="?", help="age group for set-code (junior, middle or senior), or the new name for rename-user")
    p.add_argument("--host", default="127.0.0.1", help="use 0.0.0.0 to allow other devices on your network")
    p.add_argument("--port", type=int, default=8000)
    p.add_argument("--keep", type=int, default=14, help="backup: how many backups to keep")
    p.add_argument("--no-encrypt", action="store_true", help="backup: write an unencrypted copy (not recommended)")
    p.add_argument("--inactive-days", type=int, default=INACTIVE_DAYS, help="cleanup: delete learners not seen for this many days")
    p.add_argument("--dry-run", action="store_true", help="cleanup: only show what would be deleted")
    a = p.parse_args()

    con = connect()
    init_db(con)
    lock_down_files()

    if a.command == "backup":
        return cli_backup(con, a.keep, a.no_encrypt)
    if a.command == "restore":
        return cli_restore(a.username)
    if a.command == "cleanup":
        return cli_cleanup(con, a.inactive_days, a.dry_run)
    if a.command == "delete-player":
        if not a.username or not PROFILE_RE.match(a.username):
            sys.exit("Usage: python3 server.py delete-player <PROFILE_ID>   (find it in HQ: open the player, it's in the address bar of the request / CSV)")
        who = delete_player(con, a.username)
        if not who:
            sys.exit("No such player.")
        audit(con, "cli", "player_deleted", who, "", "command line")
        print(f"Deleted {who} and all their results and activity.")
        return
    if a.command == "reset-2fa":
        if not a.username:
            sys.exit("Usage: python3 server.py reset-2fa <username>")
        n = con.execute("UPDATE users SET totp_secret='', totp_pending='', totp_last=0 WHERE username=?", (a.username,)).rowcount
        con.execute("DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE username=?)", (a.username,))
        con.commit()
        if not n:
            sys.exit("No such user.")
        audit(con, "cli", "2fa_reset", a.username, "", "command line")
        print(f"Two-factor turned off for '{a.username}'. They set it up again at their next HQ login.")
        return
    if a.command == "setup-2fa":
        if not a.username:
            sys.exit("Usage: python3 server.py setup-2fa <username>   (run this on the machine itself, never over the public tunnel)")
        return cli_setup_2fa(con, a.username)
    if a.command == "remove-demo-codes":
        return cli_remove_demo_codes(con)
    if a.command == "rename-user":
        if not a.username or not a.extra:
            sys.exit("Usage: python3 server.py rename-user <old> <new>")
        return cli_rename_user(con, a.username, a.extra)
    if a.command == "audit":
        for r in con.execute("SELECT at, actor, action, target, ip, detail FROM audit ORDER BY id DESC LIMIT 50"):
            print(f"  {r['at']}  {r['actor']:<14} {r['action']:<22} {r['target']:<24} {r['ip']:<16} {r['detail']}")
        return

    if a.command == "list-users":
        for r in con.execute("SELECT username, role, created_at FROM users ORDER BY id"):
            print(f"  {r['username']}  [{r['role']}]  (created {r['created_at']})")
        return
    if a.command == "list-codes":
        for r in con.execute("SELECT code, age FROM groups ORDER BY age"):
            print(f"  {r['code']}  ->  {AGES.get(r['age'], r['age'])}")
        return
    if a.command == "set-code":
        code = (a.username or "").upper()
        if not CODE_RE.match(code) or a.extra not in AGES:
            sys.exit("Usage: python3 server.py set-code <CODE> <junior|middle|senior>   (code: 3-12 letters/numbers)")
        first = con.execute("SELECT id FROM users ORDER BY id LIMIT 1").fetchone()
        con.execute("INSERT OR REPLACE INTO groups(code,age,created_at,owner_id,name) VALUES(?,?,?,?,?)",
                    (code, a.extra, now_iso(), first["id"] if first else None, AGES[a.extra]))
        con.commit()
        print(f"Added class code {code} ({AGES[a.extra]}). Facilitators can also create classes in the Facilitator page.")
        return
    if a.command == "add-sudo":
        if not a.username:
            sys.exit("Usage: python3 server.py add-sudo <username>")
        try:
            create_user(con, a.username, ask_password(), role="sudo")
            audit(con, "cli", "user_created", a.username, "", "sudo")
        except sqlite3.IntegrityError:
            con.execute("UPDATE users SET role='sudo' WHERE username=?", (a.username,))
            con.commit()
            print(f"'{a.username}' already existed and is now a sudo user (password unchanged).")
            return
        print(f"Added sudo user '{a.username}'. Their page: /hq.html (not linked anywhere in the app).")
        return
    if a.command in ("set-password", "add-user", "delete-user"):
        if not a.username:
            sys.exit(f"Usage: python3 server.py {a.command} <username>")
        if a.command == "add-user":
            try:
                create_user(con, a.username, ask_password())
            except sqlite3.IntegrityError:
                sys.exit("That username already exists.")
            print(f"Added facilitator '{a.username}'.")
        elif a.command == "set-password":
            if not set_password(con, a.username, ask_password()):
                sys.exit("No such user.")
            audit(con, "cli", "password_reset", a.username, "", "command line")
            print(f"Password updated for '{a.username}'. Existing sessions were logged out.")
        else:
            if con.execute("DELETE FROM users WHERE username=?", (a.username,)).rowcount:
                con.commit()
                print(f"Deleted '{a.username}'.")
            else:
                sys.exit("No such user.")
        return

    host_problem = trust_proxy_host_problem(a.host)
    if host_problem:
        sys.exit("Not starting: " + host_problem)
    problems = hosting_problems(con)
    if SECURE_COOKIES and problems:
        sys.exit("Not starting: this looks like an online (HTTPS) setup, and it isn't safe yet:\n  - " + "\n  - ".join(problems))
    if not con.execute("SELECT 1 FROM users WHERE role='sudo'").fetchone():
        print("  No HQ account yet. Create yours:  python3 server.py add-sudo <name>   (then open /hq.html)")
    Handler.con = con
    httpd = ThreadingHTTPServer((a.host, a.port), Handler)
    print(f"\n  Choko is running:  http://{'localhost' if a.host in ('127.0.0.1', '0.0.0.0') else a.host}:{a.port}")
    if a.host == "0.0.0.0":
        print("  Other devices on your network can use this computer's IP address instead of 'localhost'.")
    print(f"  Database: {DB_PATH}")
    print("  Press Ctrl+C to stop.\n")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
