import pg from "pg";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/clinic_os_test",
});

async function main() {
  console.log("Applying auth tables migration to PostgreSQL...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "sessions" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
      "session_token_hash" text NOT NULL,
      "expires_at" timestamp NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "last_active_at" timestamp DEFAULT now() NOT NULL,
      "user_agent" text,
      "ip_address" text
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "sessions_token_hash_idx" ON "sessions" ("session_token_hash");
    CREATE INDEX IF NOT EXISTS "sessions_user_id_idx" ON "sessions" ("user_id");
    CREATE INDEX IF NOT EXISTS "sessions_org_id_idx" ON "sessions" ("organization_id");
    CREATE INDEX IF NOT EXISTS "sessions_expires_at_idx" ON "sessions" ("expires_at");

    CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "token_hash" text NOT NULL,
      "expires_at" timestamp NOT NULL,
      "used_at" timestamp,
      "created_at" timestamp DEFAULT now() NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "password_reset_token_hash_idx" ON "password_reset_tokens" ("token_hash");
    CREATE INDEX IF NOT EXISTS "password_reset_user_id_idx" ON "password_reset_tokens" ("user_id");
    CREATE INDEX IF NOT EXISTS "password_reset_expires_at_idx" ON "password_reset_tokens" ("expires_at");
  `);

  console.log("Auth tables and indexes successfully created in PostgreSQL!");
  await pool.end();
}

main().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
