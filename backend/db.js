const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'civiclens.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'citizen',  -- citizen | admin | zoneadmin | cityhead
    trust_points INTEGER NOT NULL DEFAULT 0,
    zone TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS workforce (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    id_card_num TEXT UNIQUE NOT NULL,
    trade_type TEXT NOT NULL,  -- Electrician | Plumber | Road | Sanitation | General
    shift_start TEXT NOT NULL,
    shift_end TEXT NOT NULL,
    is_team_leader INTEGER NOT NULL DEFAULT 0,
    phone TEXT,
    zone TEXT,
    available INTEGER NOT NULL DEFAULT 1,
    experience_years INTEGER NOT NULL DEFAULT 0,
    success_rate REAL NOT NULL DEFAULT 0.0,
    current_workload INTEGER NOT NULL DEFAULT 0,
    specialization TEXT
  );

  CREATE TABLE IF NOT EXISTS issues (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    ml_severity_score INTEGER DEFAULT 0,
    ml_category TEXT,
    ml_notes TEXT,
    image_path TEXT,
    image_hash TEXT,
    lat REAL,
    lng REAL,
    address TEXT,
    status TEXT NOT NULL DEFAULT 'Pending',
    escalation_level INTEGER NOT NULL DEFAULT 1,
    assigned_leader_id TEXT,
    reporter_id TEXT NOT NULL,
    aggregated_reporter_ids TEXT DEFAULT '[]',
    upvote_count INTEGER DEFAULT 1,
    is_super_issue INTEGER DEFAULT 0,
    parent_issue_id TEXT,
    sla_deadline TEXT,
    mismatch_detected BOOLEAN DEFAULT 0,
    match_probability REAL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    resolved_at TEXT,
    FOREIGN KEY(reporter_id) REFERENCES users(id),
    FOREIGN KEY(assigned_leader_id) REFERENCES workforce(id)
  );

  CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    issue_id TEXT,
    action TEXT NOT NULL,
    actor_id TEXT,
    actor_name TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS petitions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    goal INTEGER NOT NULL DEFAULT 500,
    signatures INTEGER NOT NULL DEFAULT 1,
    creator_id TEXT NOT NULL,
    creator_name TEXT NOT NULL,
    issue_id TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(creator_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS assets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL, -- Operational | Maintenance | Warning | Critical
    health INTEGER NOT NULL DEFAULT 100,
    location TEXT,
    last_service TEXT,
    assigned_team_id TEXT,
    FOREIGN KEY(assigned_team_id) REFERENCES workforce(id)
  );
`);

module.exports = db;
