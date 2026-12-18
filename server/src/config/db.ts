import { Pool } from "pg";
import { env } from "./env";

/**
 * Shared PostgreSQL connection pool.
 * Used by Better Auth (managed tables: user, session, account, verification)
 * and by feature modules once real queries are implemented.
 */
export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
});

export async function checkDbConnection(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("SELECT 1");
  } finally {
    client.release();
  }
}
