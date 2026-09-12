#!/usr/bin/env node
/**
 * Safe file-store backup for Clinic OS.
 *
 * Copies `.data/workspace.json` to `backups/workspace-YYYYMMDD-HHMMSS.json`
 * and prunes backups older than 7 days.
 *
 * This is a self-contained script (no project imports) so it can run
 * from a cron job or systemd timer without booting Next.js.
 *
 * Usage:
 *   node scripts/backup-data.mjs
 *   node scripts/backup-data.mjs --keep-days 14
 *   node scripts/backup-data.mjs --data-dir .data --backup-dir backups
 *
 * Exits 0 on success, 1 on any error. Logs are written to stdout/stderr.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { argv, cwd, exit } from "node:process";

function parseArgs(argv) {
  const args = { keepDays: 7, dataDir: ".data", backupDir: "backups" };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--keep-days") args.keepDays = Number(argv[++i]);
    else if (a === "--data-dir") args.dataDir = argv[++i];
    else if (a === "--backup-dir") args.backupDir = argv[++i];
    else if (a === "-h" || a === "--help") {
      console.log(
        "Usage: node scripts/backup-data.mjs [--keep-days N] [--data-dir PATH] [--backup-dir PATH]"
      );
      exit(0);
    } else {
      console.error(`Unknown argument: ${a}`);
      exit(2);
    }
  }
  if (!Number.isFinite(args.keepDays) || args.keepDays < 1) {
    console.error("--keep-days must be a positive integer");
    exit(2);
  }
  return args;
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

function main() {
  const args = parseArgs(argv.slice(2));
  const root = resolve(cwd());
  const dataFile = join(root, args.dataDir, "workspace.json");
  const backupDir = join(root, args.backupDir);

  if (!existsSync(dataFile)) {
    console.error(`Data file not found: ${dataFile}`);
    exit(1);
  }

  mkdirSync(backupDir, { recursive: true });

  const stamp = timestamp();
  const target = join(backupDir, `workspace-${stamp}.json`);

  // Copy bytes (read + write) to avoid relying on copyFile which can be
  // platform-specific about metadata/permissions.
  const bytes = readFileSync(dataFile);
  writeFileSync(target, bytes, { mode: 0o600 });
  const size = statSync(target).size;
  console.log(JSON.stringify({ event: "backup_written", file: target, size, ts: new Date().toISOString() }));

  // Prune backups older than --keep-days. Filename pattern: workspace-YYYYMMDD-HHMMSS.json
  const cutoff = Date.now() - args.keepDays * 24 * 60 * 60 * 1000;
  const entries = readdirSync(backupDir);
  let removed = 0;
  for (const name of entries) {
    if (!/^workspace-\d{8}-\d{6}\.json$/.test(name)) continue;
    const full = join(backupDir, name);
    const stat = statSync(full);
    if (stat.mtimeMs < cutoff) {
      rmSync(full);
      removed += 1;
    }
  }
  if (removed > 0) {
    console.log(JSON.stringify({ event: "backup_pruned", removed, keepDays: args.keepDays, ts: new Date().toISOString() }));
  }
}

try {
  main();
} catch (err) {
  console.error("Backup failed:", err instanceof Error ? err.message : String(err));
  exit(1);
}
