import { Pool } from "pg";

// Neon (Vercel Postgres) requires SSL; an explicit ssl option also silences
// the "no SSL" warning pg logs in serverless environments. Short idle
// timeout avoids holding stale connections that Neon closes.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 10000,
});

export default pool;
