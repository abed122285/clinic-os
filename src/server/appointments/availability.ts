import {
  appointmentsRepository,
  servicesRepository,
  workingHoursRepository,
  bookingRulesRepository,
  branchWorkingHoursRepository,
  branchBookingRulesRepository,
} from "@/server/data/repository";

const CLINIC_TIMEZONE = "Asia/Riyadh";

const WORKING_HOURS: Record<number, { open: string; close: string; closed: boolean }> = {
  0: { open: "09:00", close: "21:00", closed: false }, // Sunday
  1: { open: "09:00", close: "21:00", closed: false }, // Monday
  2: { open: "09:00", close: "21:00", closed: false }, // Tuesday
  3: { open: "09:00", close: "21:00", closed: false }, // Wednesday
  4: { open: "09:00", close: "21:00", closed: false }, // Thursday
  5: { open: "", close: "", closed: true }, // Friday closed
  6: { open: "09:00", close: "21:00", closed: false }, // Saturday
};

function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getClinicWorkingHours(date: string): { open: string; close: string; closed: boolean } {
  const d = new Date(date + "T12:00:00+03:00");
  const day = d.getDay();
  return WORKING_HOURS[day] ?? { open: "09:00", close: "21:00", closed: false };
}

export async function getClinicWorkingHoursForOrg(
  organizationId: string,
  date: string,
  branchId?: string | null
): Promise<{ open: string; close: string; closed: boolean }> {
  const d = new Date(date + "T12:00:00+03:00");
  const day = d.getDay();
  try {
    if (branchId) {
      const bHours = await branchWorkingHoursRepository.getForDay(organizationId, branchId, day);
      if (bHours) {
        return {
          open: bHours.openTime,
          close: bHours.closeTime,
          closed: bHours.isClosed,
        };
      }
    }
    const dbHours = await workingHoursRepository.getForDay(organizationId, day);
    if (dbHours) {
      return {
        open: dbHours.openTime,
        close: dbHours.closeTime,
        closed: dbHours.isClosed,
      };
    }
  } catch {
    // Fallback on error
  }
  return WORKING_HOURS[day] ?? { open: "09:00", close: "21:00", closed: false };
}

export function isClinicClosed(date: string): boolean {
  return getClinicWorkingHours(date).closed;
}

export async function isClinicClosedForOrg(organizationId: string, date: string, branchId?: string | null): Promise<boolean> {
  const hours = await getClinicWorkingHoursForOrg(organizationId, date, branchId);
  return hours.closed;
}

export interface SlotResult {
  slots: string[];
  reason: string | null;
  closed: boolean;
}

export async function getAvailableSlots(
  organizationId: string,
  serviceId: string | null,
  date: string,
  branchId?: string | null
): Promise<SlotResult> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { slots: [], reason: "Invalid date format.", closed: false };
  }

  const service = serviceId ? (await servicesRepository.get(organizationId, serviceId)) : null;
  const duration = service?.durationMinutes ?? 30;

  let slotInterval = 30;
  try {
    if (branchId) {
      const bRules = await branchBookingRulesRepository.get(organizationId, branchId);
      if (bRules?.slotIntervalMinutes) {
        slotInterval = bRules.slotIntervalMinutes;
      }
    } else {
      const rules = await bookingRulesRepository.get(organizationId);
      if (rules?.slotIntervalMinutes) {
        slotInterval = rules.slotIntervalMinutes;
      }
    }
  } catch {
    // Fallback to 30
  }

  const workingHours = await getClinicWorkingHoursForOrg(organizationId, date, branchId);
  if (workingHours.closed) {
    return { slots: [], reason: "Clinic is closed on this date.", closed: true };
  }

  const openMin = parseTimeToMinutes(workingHours.open);
  const closeMin = parseTimeToMinutes(workingHours.close);

  const existing = (await appointmentsRepository
      .listByDate(organizationId, date, branchId))
    .filter((a) => a.status !== "CANCELLED" && a.status !== "NO_SHOW");

  const slots: string[] = [];
  for (let start = openMin; start + duration <= closeMin; start += slotInterval) {
    const end = start + duration;

    const overlaps = existing.some((appt) => {
      const apptStart = parseTimeToMinutes(appt.startTime);
      const apptEnd = parseTimeToMinutes(appt.endTime);
      return start < apptEnd && end > apptStart;
    });

    if (!overlaps) {
      slots.push(formatMinutesToTime(start));
    }
  }

  // Limit to reasonable number for AI presentation
  return { slots: slots.slice(0, 12), reason: slots.length === 0 ? "No available slots for this date." : null, closed: false };
}

export async function isSlotAvailable(
  organizationId: string,
  date: string,
  startTime: string,
  durationMinutes: number,
  branchId?: string | null
): Promise<{ available: boolean; reason?: string }> {
  const workingHours = await getClinicWorkingHoursForOrg(organizationId, date, branchId);
  if (workingHours.closed) return { available: false, reason: "Clinic is closed." };

  const openMin = parseTimeToMinutes(workingHours.open);
  const closeMin = parseTimeToMinutes(workingHours.close);
  const startMin = parseTimeToMinutes(startTime);
  const endMin = startMin + durationMinutes;

  if (startMin < openMin || endMin > closeMin) {
    return { available: false, reason: "Requested time is outside clinic working hours." };
  }

  const existing = (await appointmentsRepository.listByDate(organizationId, date, branchId)).filter((a) => a.status !== "CANCELLED");
  for (const appt of existing) {
    const s = parseTimeToMinutes(appt.startTime);
    const e = parseTimeToMinutes(appt.endTime);
    if (startMin < e && endMin > s) {
      return { available: false, reason: "Slot is no longer available." };
    }
  }

  return { available: true };
}

export async function getServiceDuration(organizationId: string, serviceId: string | null): Promise<number> {
  if (!serviceId) return 30;
  const service = (await servicesRepository.get(organizationId, serviceId));
  return service?.durationMinutes ?? 30;
}

export function resolveRiyadhDate(input: string): string | null {
  const now = new Date();
  // Get Riyadh date components
  const riyadhNow = new Date(now.toLocaleString("en-US", { timeZone: CLINIC_TIMEZONE }));
  const todayStr = `${riyadhNow.getFullYear()}-${String(riyadhNow.getMonth() + 1).padStart(2, "0")}-${String(riyadhNow.getDate()).padStart(2, "0")}`;

  const lower = input.toLowerCase().trim();
  if (lower === "today" || lower === "اليوم") return todayStr;
  if (lower === "tomorrow" || lower === "غدا" || lower === "غداً" || lower === "بكرة") {
    const t = new Date(riyadhNow);
    t.setDate(t.getDate() + 1);
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  }

  // Try to parse YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;

  // Try to parse DD/MM/YYYY or MM/DD/YYYY
  const dmy = input.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const d = dmy[1].padStart(2, "0");
    const m = dmy[2].padStart(2, "0");
    const y = dmy[3];
    return `${y}-${m}-${d}`;
  }

  return null;
}

export const CLINIC_TZ = CLINIC_TIMEZONE;
export const CLINIC_WORKING_HOURS = WORKING_HOURS;
