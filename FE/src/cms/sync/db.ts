import pg from "pg";

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getDb(): pg.Pool {
  if (!pool) {
    const connectionString =
      process.env.DATABASE_URL ??
      "postgresql://eneden:eneden@localhost:5432/eneden_db";

    pool = new Pool({ connectionString });
  }

  return pool;
}
