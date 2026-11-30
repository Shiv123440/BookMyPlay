import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { runSeedIfNeeded } from './seed';

const isVercel = process.env.VERCEL === '1';
const dataDir = isVercel ? '/tmp/data' : path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const uploadsDir = isVercel ? '/tmp/uploads' : path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'bookmyplay.db');
const db = new Database(dbPath);

// Enable WAL mode for high concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('PLAYER', 'OWNER', 'COACH', 'ADMIN')),
    full_name TEXT NOT NULL,
    primary_sport TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS turfs (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    sports TEXT NOT NULL, -- JSON array of strings
    hourly_rate_inr INTEGER NOT NULL CHECK (hourly_rate_inr > 0),
    opening_time TEXT NOT NULL, -- "06:00"
    closing_time TEXT NOT NULL, -- "23:00"
    slot_duration_minutes INTEGER NOT NULL DEFAULT 60,
    amenities TEXT, -- JSON array of strings
    turf_size TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS turf_images (
    id TEXT PRIMARY KEY,
    turf_id TEXT NOT NULL,
    image_url TEXT NOT NULL,
    is_cover INTEGER NOT NULL DEFAULT 0,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (turf_id) REFERENCES turfs(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS turf_availability_blocks (
    id TEXT PRIMARY KEY,
    turf_id TEXT NOT NULL,
    block_date TEXT NOT NULL, -- "YYYY-MM-DD"
    start_time TEXT NOT NULL, -- "HH:MM"
    end_time TEXT NOT NULL,   -- "HH:MM"
    reason TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (turf_id) REFERENCES turfs(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    turf_id TEXT NOT NULL,
    player_id TEXT NOT NULL,
    booking_date TEXT NOT NULL, -- "YYYY-MM-DD"
    start_time TEXT NOT NULL,   -- "HH:MM"
    end_time TEXT NOT NULL,     -- "HH:MM"
    duration_hours INTEGER NOT NULL DEFAULT 1,
    hourly_rate_inr INTEGER NOT NULL,
    total_amount_inr INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED')),
    rejection_reason TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (turf_id) REFERENCES turfs(id) ON DELETE RESTRICT,
    FOREIGN KEY (player_id) REFERENCES users(id) ON DELETE CASCADE
  );

  -- Atomic partial unique index: exactly one accepted booking per slot
  CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_accepted_slot 
  ON bookings (turf_id, booking_date, start_time) 
  WHERE status = 'ACCEPTED';

  CREATE INDEX IF NOT EXISTS idx_turfs_city ON turfs(city, is_active);
  CREATE INDEX IF NOT EXISTS idx_turfs_owner ON turfs(owner_id);
  CREATE INDEX IF NOT EXISTS idx_bookings_player ON bookings(player_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_bookings_turf ON bookings(turf_id, booking_date, status);
  CREATE INDEX IF NOT EXISTS idx_blocks_turf ON turf_availability_blocks(turf_id, block_date);
`);

// Prime sample data if empty
try {
  runSeedIfNeeded(db);
} catch (e) {
  console.error('Seed check failed:', e);
}

export default db;
