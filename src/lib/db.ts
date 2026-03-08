import Database from "better-sqlite3";
import path from "path";

const dbPath =
  process.env.DATABASE_PATH ||
  path.join(process.cwd(), "key_dispatch.db");
const db = new Database(dbPath);

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS key_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_label TEXT NOT NULL,
    mechanic_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'requested',
    requested_at TEXT NOT NULL DEFAULT (datetime('now')),
    delivering_at TEXT,
    delivered_at TEXT,
    returned_at TEXT,
    cancelled_at TEXT
  )
`);

// Migration: add cancelled_at if missing (for existing DBs)
try {
  db.exec("ALTER TABLE key_requests ADD COLUMN cancelled_at TEXT");
} catch {
  // Column already exists
}

export default db;
