import { Pool, PoolClient } from 'pg';
import { runSeedIfNeeded } from './seed';

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
  pgInitPromise?: Promise<void>;
};

const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 5,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPg.pgPool = pool;
}

function convertPlaceholders(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

export interface DbClient {
  get<T = any>(sql: string, ...params: any[]): Promise<T | undefined>;
  all<T = any>(sql: string, ...params: any[]): Promise<T[]>;
  run(sql: string, ...params: any[]): Promise<{ rowCount: number }>;
}

async function initSchemaAndSeed(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(`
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
        owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        description TEXT,
        address TEXT NOT NULL,
        city TEXT NOT NULL,
        sports TEXT NOT NULL,
        hourly_rate_inr INTEGER NOT NULL CHECK (hourly_rate_inr > 0),
        opening_time TEXT NOT NULL,
        closing_time TEXT NOT NULL,
        slot_duration_minutes INTEGER NOT NULL DEFAULT 60,
        amenities TEXT,
        turf_size TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS turf_images (
        id TEXT PRIMARY KEY,
        turf_id TEXT NOT NULL REFERENCES turfs(id) ON DELETE CASCADE,
        image_url TEXT NOT NULL,
        is_cover INTEGER NOT NULL DEFAULT 0,
        display_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS turf_availability_blocks (
        id TEXT PRIMARY KEY,
        turf_id TEXT NOT NULL REFERENCES turfs(id) ON DELETE CASCADE,
        block_date TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        reason TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        turf_id TEXT NOT NULL REFERENCES turfs(id) ON DELETE CASCADE,
        player_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        booking_date TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        duration_hours INTEGER NOT NULL DEFAULT 1,
        hourly_rate_inr INTEGER NOT NULL,
        total_amount_inr INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED')),
        rejection_reason TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_accepted_slot
      ON bookings (turf_id, booking_date, start_time)
      WHERE status = 'ACCEPTED';
    `);

    const rawDb: DbClient = {
      async get<T = any>(sql: string, ...params: any[]) {
        const res = await client.query(convertPlaceholders(sql), params);
        return res.rows[0] as T | undefined;
      },
      async all<T = any>(sql: string, ...params: any[]) {
        const res = await client.query(convertPlaceholders(sql), params);
        return res.rows as T[];
      },
      async run(sql: string, ...params: any[]) {
        const res = await client.query(convertPlaceholders(sql), params);
        return { rowCount: res.rowCount ?? 0 };
      },
    };

    await runSeedIfNeeded(rawDb);
  } finally {
    client.release();
  }
}

async function ensureReady(): Promise<void> {
  if (!globalForPg.pgInitPromise) {
    globalForPg.pgInitPromise = initSchemaAndSeed().catch((err) => {
      globalForPg.pgInitPromise = undefined;
      throw err;
    });
  }
  await globalForPg.pgInitPromise;
}

const db = {
  async get<T = any>(sql: string, ...params: any[]): Promise<T | undefined> {
    await ensureReady();
    const res = await pool.query(convertPlaceholders(sql), params);
    return res.rows[0] as T | undefined;
  },

  async all<T = any>(sql: string, ...params: any[]): Promise<T[]> {
    await ensureReady();
    const res = await pool.query(convertPlaceholders(sql), params);
    return res.rows as T[];
  },

  async run(sql: string, ...params: any[]): Promise<{ rowCount: number }> {
    await ensureReady();
    const res = await pool.query(convertPlaceholders(sql), params);
    return { rowCount: res.rowCount ?? 0 };
  },

  async transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
    await ensureReady();
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');
      const tx: DbClient = {
        async get<R = any>(sql: string, ...params: any[]) {
          const res = await client.query(convertPlaceholders(sql), params);
          return res.rows[0] as R | undefined;
        },
        async all<R = any>(sql: string, ...params: any[]) {
          const res = await client.query(convertPlaceholders(sql), params);
          return res.rows as R[];
        },
        async run(sql: string, ...params: any[]) {
          const res = await client.query(convertPlaceholders(sql), params);
          return { rowCount: res.rowCount ?? 0 };
        },
      };
      const result = await fn(tx);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

export default db;
