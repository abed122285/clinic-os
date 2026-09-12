import crypto from "node:crypto";
import fs from "node:fs";
import pg from "pg";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  const journal = JSON.parse(fs.readFileSync("drizzle/meta/_journal.json", "utf8"));
  const query = fs.readFileSync("drizzle/0000_complex_banshee.sql", "utf8");
  const hash = crypto.createHash("sha256").update(query).digest("hex");
  const when = journal.entries[0].when;

  console.log(`[migrations] Baselining tag: ${journal.entries[0].tag}`);
  console.log(`[migrations] Hash: ${hash}`);
  console.log(`[migrations] When: ${when}`);

  await pool.query("CREATE SCHEMA IF NOT EXISTS drizzle;");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at bigint
    );
  `);

  await pool.query("DELETE FROM drizzle.__drizzle_migrations;");
  await pool.query(
    "INSERT INTO drizzle.__drizzle_migrations (id, hash, created_at) VALUES ($1, $2, $3)",
    [1, hash, when]
  );

  console.log("[migrations] Successfully recorded baseline migration in drizzle.__drizzle_migrations.");
  await pool.end();
}

main().catch((err) => {
  console.error("[migrations] Baseline error:", err);
  process.exit(1);
});
