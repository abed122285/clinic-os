const DEFAULT_TIMEZONE = "Asia/Riyadh";
const DEFAULT_START_HOUR = 22; // 10:00 PM
const DEFAULT_END_HOUR = 8;    // 8:00 AM

export function getTimezoneOffsetString(date: Date, timezone: string): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "longOffset",
    });
    const parts = formatter.formatToParts(date);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value;
    if (tzPart && tzPart.startsWith("GMT")) {
      const offset = tzPart.slice(3);
      return offset === "" ? "+00:00" : offset;
    }
  } catch {
    // fallback
  }
  return "+03:00";
}

export function getLocalParts(
  date: Date,
  timezone: string = DEFAULT_TIMEZONE
): { year: number; month: number; day: number; hour: number; minute: number } {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "numeric",
    hour12: false,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const parts = formatter.formatToParts(date);
  const getVal = (type: string) => parseInt(parts.find((p) => p.type === type)?.value || "0", 10);

  return {
    year: getVal("year"),
    month: getVal("month"),
    day: getVal("day"),
    hour: getVal("hour"),
    minute: getVal("minute"),
  };
}

/**
 * Checks if the given date falls into quiet hours in the specified timezone.
 * By default: from 22:00 to 08:00 (exclusive of 08:00).
 */
export function isWithinQuietHours(
  date: Date,
  timezone: string = DEFAULT_TIMEZONE,
  startHour: number = DEFAULT_START_HOUR,
  endHour: number = DEFAULT_END_HOUR
): boolean {
  const { hour } = getLocalParts(date, timezone);
  if (startHour > endHour) {
    // Crosses midnight: e.g. 22:00 to 08:00
    return hour >= startHour || hour < endHour;
  }
  // Normal daytime window: e.g. 13:00 to 15:00
  return hour >= startHour && hour < endHour;
}

/**
 * Calculates the next allowable send time after quiet hours end.
 * If currently within quiet hours (e.g. 23:00), calculates tomorrow at 08:00 AM.
 * If currently within morning quiet hours (e.g. 05:00), calculates today at 08:00 AM.
 */
export function getNextAllowedSendTime(
  date: Date,
  timezone: string = DEFAULT_TIMEZONE,
  startHour: number = DEFAULT_START_HOUR,
  endHour: number = DEFAULT_END_HOUR
): Date {
  if (!isWithinQuietHours(date, timezone, startHour, endHour)) {
    return date;
  }

  const { year, month, day, hour } = getLocalParts(date, timezone);
  
  // Format target date
  let targetYear = year;
  let targetMonth = month;
  let targetDay = day;

  if (hour >= startHour) {
    // Falls after 22:00 -> push to tomorrow
    const nextDay = new Date(Date.UTC(year, month - 1, day + 1));
    targetYear = nextDay.getUTCFullYear();
    targetMonth = nextDay.getUTCMonth() + 1;
    targetDay = nextDay.getUTCDate();
  }

  const mm = String(targetMonth).padStart(2, "0");
  const dd = String(targetDay).padStart(2, "0");
  const hh = String(endHour).padStart(2, "0");

  const offset = getTimezoneOffsetString(date, timezone);
  const isoStr = `${targetYear}-${mm}-${dd}T${hh}:00:00.000${offset}`;
  return new Date(isoStr);
}
