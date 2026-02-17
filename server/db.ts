
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/postgres",
});

// Using a default fallback connection string to prevent crash on startup,
// but operations will fail if DATABASE_URL is not actually set.
// We'll handle connection errors gracefully in storage.

export const db = drizzle(pool, { schema });
