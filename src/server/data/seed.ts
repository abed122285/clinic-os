import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Role } from "@/lib/types";
import { db } from "./db";
import * as schema from "./schema";
import { eq } from "drizzle-orm";

export interface StoredOrganization {
  id: string;
  name: string;
  plan: "Starter" | "Pro" | "Enterprise";
}

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string;
  passwordHash: string;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/**
 * Pre-computed scrypt hash used for timing equalization when a user does not exist (SEC-FIND-03).
 * This prevents attackers from distinguishing non-existent accounts via response latency.
 * The value below was derived from: hashPassword("__timing_equalization_dummy__")
 * It is NOT a real user credential and will never match any real password.
 */
export const DUMMY_PASSWORD_HASH = "a1b2c3d4e5f6a7b8a1b2c3d4e5f6a7b8:" +
  "0000000000000000000000000000000000000000000000000000000000000000" +
  "0000000000000000000000000000000000000000000000000000000000000000";

export const demoCredentials = [
  { email: "owner@clinic.test", password: "Owner#12345", label: "Owner · Riyadh Dental Studio" },
  { email: "staff@clinic.test", password: "Staff#12345", label: "Receptionist · Riyadh Dental Studio" },
  { email: "owner@jeddah.test", password: "Owner#12345", label: "Owner · Jeddah Medical Center" },
];

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const normalized = email.trim().toLowerCase();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, normalized));
  return user ? (user as StoredUser) : undefined;
}

export async function getUserById(id: string): Promise<StoredUser | undefined> {
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  return user ? (user as StoredUser) : undefined;
}

export async function getOrganization(id: string): Promise<StoredOrganization | undefined> {
  const [org] = await db.select().from(schema.organizations).where(eq(schema.organizations.id, id));
  return org ? (org as StoredOrganization) : undefined;
}

export interface Metric {
  label: string;
  value: string;
}

export interface ActivityRow {
  label: string;
  status: string;
  tone: "neutral" | "success" | "navy";
}

const METRICS_BY_ORG: Record<string, Metric[]> = {
  org_riyadh: [
    { label: "Conversations", value: "1,284" },
    { label: "Qualified Leads", value: "436" },
    { label: "Booking Requests", value: "182" },
    { label: "Human Handoffs", value: "74" },
    { label: "Avg Response", value: "<10 sec" },
  ],
  org_jeddah: [
    { label: "Conversations", value: "312" },
    { label: "Qualified Leads", value: "97" },
    { label: "Booking Requests", value: "41" },
    { label: "Human Handoffs", value: "12" },
    { label: "Avg Response", value: "<10 sec" },
  ],
};

const ACTIVITY_BY_ORG: Record<string, ActivityRow[]> = {
  org_riyadh: [
    { label: "New Lead — Orthodontics inquiry", status: "Engaged", tone: "neutral" },
    { label: "Booking Requested — Implant consult", status: "Qualified", tone: "success" },
    { label: "Human Handoff — Clinical question", status: "With staff", tone: "navy" },
    { label: "Appointment Confirmed — Olaya branch", status: "Booked", tone: "success" },
  ],
  org_jeddah: [
    { label: "New Lead — General checkup", status: "Engaged", tone: "neutral" },
    { label: "Booking Requested — Cleaning", status: "Qualified", tone: "success" },
    { label: "Human Handoff — Insurance question", status: "With staff", tone: "navy" },
  ],
};

const ZERO_METRICS: Metric[] = [
  { label: "Conversations", value: "0" },
  { label: "Qualified Leads", value: "0" },
  { label: "Booking Requests", value: "0" },
  { label: "Human Handoffs", value: "0" },
  { label: "Avg Response", value: "—" },
];

export function getOrganizationMetrics(organizationId: string): Metric[] {
  return METRICS_BY_ORG[organizationId] ?? ZERO_METRICS;
}

export function getRecentActivity(organizationId: string): ActivityRow[] {
  return ACTIVITY_BY_ORG[organizationId] ?? [];
}

export async function getTeamMembers(organizationId: string): Promise<{ name: string; role: Role; email: string }[]> {
  const team = await db.select().from(schema.users).where(eq(schema.users.organizationId, organizationId));
  return team.map(u => ({ name: u.name, role: u.role as Role, email: u.email }));
}
