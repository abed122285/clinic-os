#!/usr/bin/env node
/**
 * PostgreSQL 18 Automated Backup Script for Clinic OS.
 *
 * Dumps the database specified by DATABASE_URL into:
 *   backups/clinic_os-YYYYMMDD-HHMMSS.sql
 * (or .dump custom archive) and prunes backups older than 7 days.
 *
 * Usage:
 *   node scripts/backup-postgres.mjs
 *   node scripts/backup-postgres.mjs --keep-days 14
 *   node scripts/backup-postgres.mjs --backup-dir /var/backups/clinicos
 *
 * Restore command:
 *   psql "<DATABASE_URL>" < backups/clinic_os-YYYYMMDD-HHMMSS.sql
 */

import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { argv, env, exit } from "node:process";
import * as dotenv from "dotenv";

// Load .env.local or .env
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

function parseArgs(argsList) {
  const args = { keepDays: 7, backupDir: "backups" };
  for (let i = 0; i < argsList.length; i += 1) {
    const a = argsList[i];
    if (a === "--keep-days") args.keepDays = Number(argsList[++i]);
    else if (a === "--backup-dir") args.backupDir = argsList[++i];
    else if (a === "-h" || a === "--help") {
      console.log(
        "Usage: node scripts/backup-postgres.mjs [--keep-days N] [--backup-dir PATH]"
      );
      exit(0);
    }
  }
  return args;
}

function findPgDump() {
  // Check PATH first
  try {
    execSync("pg_dump --version", { stdio: "ignore" });
    return "pg_dump";
  } catch {
    // Windows default standard location for PostgreSQL 18
    const winPath = "C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe";
    if (existsSync(winPath)) return `"${winPath}"`;
    return null;
  }
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function timestamp() {
  const d = new Date();
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `-${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`
  );
}

function pruneOldBackups(backupDir, keepDays) {
  const now = Date.now();
  const maxAgeMs = keepDays * 24 * 60 * 60 * 1000;
  const files = readdirSync(backupDir);

  for (const f of files) {
    if (!f.startsWith("clinic_os-") || (!f.endsWith(".sql") && !f.endsWith(".dump"))) {
      continue;
    }
    const fullPath = join(backupDir, f);
    try {
      const stats = statSync(fullPath);
      const ageMs = now - stats.mtimeMs;
      if (ageMs > maxAgeMs) {
        rmSync(fullPath, { force: true });
        console.log(`[backup] Pruned old backup: ${f}`);
      }
    } catch (err) {
      console.warn(`[backup] Could not check/prune ${f}:`, err.message);
    }
  }
}

function main() {
  const args = parseArgs(argv.slice(2));
  const dbUrl = env.DATABASE_URL;

  if (!dbUrl) {
    console.error("[backup] ERROR: DATABASE_URL environment variable is not defined.");
    exit(1);
  }

  const pgDumpBin = findPgDump();
  if (!pgDumpBin) {
    console.error(
      "[backup] ERROR: pg_dump utility not found. Please install PostgreSQL client tools or add to PATH."
    );
    exit(1);
  }

  const outDir = resolve(args.backupDir);
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }

  const fileName = `clinic_os-${timestamp()}.sql`;
  const filePath = join(outDir, fileName);

  console.log(`[backup] Starting PostgreSQL 18 backup...`);
  console.log(`[backup] Output destination: ${filePath}`);

  try {
    let dumpCmd = `${pgDumpBin} --clean --if-exists --no-owner --file="${filePath}"`;
    const execEnv = { ...env };

    try {
      const parsedUrl = new URL(dbUrl);
      const host = parsedUrl.hostname || "localhost";
      const port = parsedUrl.port || "5432";
      const username = decodeURIComponent(parsedUrl.username || "postgres");
      const password = decodeURIComponent(parsedUrl.password || "");
      const dbname = decodeURIComponent(parsedUrl.pathname.replace(/^\//, "") || "clinic_os_test");

      if (password) {
        execEnv.PGPASSWORD = password;
      }
      dumpCmd += ` -h "${host}" -p ${port} -U "${username}" -d "${dbname}"`;
    } catch {
      // Fallback to connection string if URL parsing fails
      dumpCmd += ` --dbname="${dbUrl}"`;
    }

    execSync(dumpCmd, {
      stdio: "inherit",
      env: execEnv,
    });

    const stats = statSync(filePath);
    console.log(`[backup] Backup completed successfully. Size: ${(stats.size / 1024).toFixed(1)} KB`);

    pruneOldBackups(outDir, args.keepDays);
    console.log(`[backup] Retention check completed (keeping ${args.keepDays} days).`);
  } catch (err) {
    console.error(`[backup] ERROR during pg_dump execution:`, err.message);
    exit(1);
  }
}

main();
