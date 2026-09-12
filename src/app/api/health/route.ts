import { NextResponse } from "next/server";
import { db } from "@/server/data/db";
import { sql } from "drizzle-orm";
import { getWhatsAppConfig } from "@/server/env";

export async function GET() {
  const checks: Record<string, { status: "ok" | "error"; message?: string }> = {};

  // 1. Application runtime
  checks.application = { status: "ok" };

  // 2. Database connectivity (PostgreSQL 18)
  try {
    await db.execute(sql`SELECT 1`);
    checks.database = { status: "ok" };
  } catch {
    checks.database = {
      status: "error",
      message: "Database unreachable or connection timed out",
    };
  }

  // 3. WhatsApp Evolution connectivity (best-effort, no secret leakage)
  const config = getWhatsAppConfig();
  if (config.provider === "evolution" && config.evolutionBaseUrl && config.evolutionApiKey) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${config.evolutionBaseUrl.replace(/\/+$/, "")}/instance/fetchInstances`, {
        headers: { apikey: config.evolutionApiKey },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      checks.evolution = res.ok
        ? { status: "ok" }
        : { status: "error", message: `Evolution responded with status ${res.status}` };
    } catch {
      checks.evolution = { status: "error", message: "Evolution unreachable" };
    }
  } else {
    checks.evolution = { status: "ok", message: "Not configured (unconfigured provider)" };
  }

  const allOk = checks.application.status === "ok" && checks.database.status === "ok";
  return NextResponse.json(
    { ok: allOk, checks, timestamp: new Date().toISOString() },
    { status: allOk ? 200 : 503 }
  );
}
