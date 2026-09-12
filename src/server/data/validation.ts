import {
  type ContentStatus,
  type KnowledgeCategory,
  type PriceType,
} from "@/lib/types";
import { isValidContentStatus, isValidKnowledgeCategory } from "./repository";

type Errors = Record<string, string>;

type Valid<T> = { ok: true; value: T } | { ok: false; errors: Errors };

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function requireText(errors: Errors, field: string, value: unknown, max: number, label: string): string {
  const text = str(value);
  if (!text) errors[field] = `${label} is required.`;
  else if (text.length > max) errors[field] = `${label} must be ${max} characters or fewer.`;
  return text;
}

function parseStatus(errors: Errors, value: unknown): ContentStatus {
  if (!isValidContentStatus(value)) errors.status = "Choose a valid status.";
  return isValidContentStatus(value) ? value : "draft";
}

export interface ServiceInput {
  name: string;
  description: string;
  departmentId: string;
  durationMinutes: number;
  price: number;
  currency: string;
  priceType: PriceType;
  requiresConsultation: boolean;
  depositAmount: number;
  bookingEnabled: boolean;
  status: ContentStatus;
}

export function validateService(body: unknown, validDepartmentIds: string[]): Valid<ServiceInput> {
  const errors: Errors = {};
  const data = (body ?? {}) as Record<string, unknown>;

  const name = requireText(errors, "name", data.name, 80, "Service name");
  const description = str(data.description).slice(0, 300);

  const departmentId = str(data.departmentId);
  if (!departmentId) errors.departmentId = "Department is required.";
  else if (!validDepartmentIds.includes(departmentId)) errors.departmentId = "Choose a valid department.";

  const rawDuration = Number(data.durationMinutes);
  let durationMinutes = NaN;
  if (!Number.isFinite(rawDuration) || !Number.isInteger(rawDuration) || rawDuration <= 0 || rawDuration > 480) {
    errors.durationMinutes = "Duration must be a whole number between 1 and 480 minutes.";
  } else {
    durationMinutes = rawDuration;
  }

  const rawPrice = Number(data.price);
  let price = NaN;
  if (!Number.isFinite(rawPrice) || rawPrice < 0 || Math.round(rawPrice * 100) !== rawPrice * 100) {
    errors.price = "Price must be zero or a positive amount.";
  } else {
    price = rawPrice;
  }

  let currency = str(data.currency).toUpperCase();
  if (!currency) currency = "SAR";
  if (!/^[A-Z]{3}$/.test(currency)) errors.currency = "Currency must be a 3-letter code (e.g. SAR).";

  const validPriceTypes = ["fixed", "starting_from", "consultation_only", "custom"];
  let priceType: PriceType = "fixed";
  if (data.priceType && typeof data.priceType === "string") {
    if (validPriceTypes.includes(data.priceType)) {
      priceType = data.priceType as PriceType;
    } else {
      errors.priceType = "Invalid price type.";
    }
  }

  const requiresConsultation = Boolean(data.requiresConsultation);

  let depositAmount = 0;
  if (data.depositAmount !== undefined && data.depositAmount !== null && data.depositAmount !== "") {
    const rawDeposit = Number(data.depositAmount);
    if (!Number.isFinite(rawDeposit) || rawDeposit < 0) {
      errors.depositAmount = "Deposit amount must be zero or a positive amount.";
    } else {
      depositAmount = rawDeposit;
    }
  }

  const status = parseStatus(errors, data.status);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      description,
      departmentId,
      durationMinutes,
      price,
      currency,
      priceType,
      requiresConsultation,
      depositAmount,
      bookingEnabled: Boolean(data.bookingEnabled),
      status,
    },
  };
}

export interface KnowledgeInput {
  category: KnowledgeCategory;
  title: string;
  content: string;
  departmentId?: string | null;
  status: ContentStatus;
}

export function validateKnowledge(body: unknown, validDepartmentIds?: string[]): Valid<KnowledgeInput> {
  const errors: Errors = {};
  const data = (body ?? {}) as Record<string, unknown>;

  const title = requireText(errors, "title", data.title, 120, "Title");
  const content = requireText(errors, "content", data.content, 5000, "Content");

  const category: unknown = data.category;
  if (!isValidKnowledgeCategory(category)) errors.category = "Choose a valid category.";
  const safeCategory = isValidKnowledgeCategory(category) ? category : "general";

  const departmentId = str(data.departmentId) || null;
  if (departmentId && validDepartmentIds && !validDepartmentIds.includes(departmentId)) {
    errors.departmentId = "Choose a valid department.";
  }

  const status = parseStatus(errors, data.status);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { category: safeCategory, title, content, departmentId, status } };
}

export interface FaqInput {
  question: string;
  answer: string;
  category?: string;
  departmentId?: string | null;
  status: ContentStatus;
}

export function validateFaq(body: unknown, validDepartmentIds?: string[]): Valid<FaqInput> {
  const errors: Errors = {};
  const data = (body ?? {}) as Record<string, unknown>;

  const question = requireText(errors, "question", data.question, 200, "Question");
  const answer = requireText(errors, "answer", data.answer, 2000, "Answer");
  const category = str(data.category) || "general";
  const departmentId = str(data.departmentId) || null;
  if (departmentId && validDepartmentIds && !validDepartmentIds.includes(departmentId)) {
    errors.departmentId = "Choose a valid department.";
  }
  const status = parseStatus(errors, data.status);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { question, answer, category, departmentId, status } };
}

export interface DepartmentInput {
  name: string;
  description: string;
  status: ContentStatus;
}

export function validateDepartment(body: unknown): Valid<DepartmentInput> {
  const errors: Errors = {};
  const data = (body ?? {}) as Record<string, unknown>;

  const name = requireText(errors, "name", data.name, 80, "Department name");
  const description = str(data.description).slice(0, 300);
  const status = parseStatus(errors, data.status);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, description, status } };
}

export interface WorkingHourInput {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateWorkingHour(body: unknown): Valid<WorkingHourInput> {
  const errors: Errors = {};
  const data = (body ?? {}) as Record<string, unknown>;

  const dayOfWeek = Number(data.dayOfWeek);
  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    errors.dayOfWeek = "Day of week must be an integer between 0 (Sunday) and 6 (Saturday).";
  }

  const isClosed = Boolean(data.isClosed);
  const openTime = str(data.openTime);
  const closeTime = str(data.closeTime);

  if (!isClosed) {
    if (!TIME_REGEX.test(openTime)) errors.openTime = "Open time must be in HH:MM format.";
    if (!TIME_REGEX.test(closeTime)) errors.closeTime = "Close time must be in HH:MM format.";
    if (TIME_REGEX.test(openTime) && TIME_REGEX.test(closeTime) && openTime >= closeTime) {
      errors.closeTime = "Close time must be after open time.";
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      dayOfWeek,
      openTime: isClosed ? "" : openTime,
      closeTime: isClosed ? "" : closeTime,
      isClosed,
    },
  };
}

export interface BookingRulesInput {
  minNoticeHours: number;
  cancellationWindowHours: number;
  maxAdvanceDays: number;
  autoConfirm: boolean;
  requiresDeposit: boolean;
  depositPercentage: number;
  slotIntervalMinutes: number;
  timezone: string;
}

export function validateBookingRules(body: unknown): Valid<BookingRulesInput> {
  const errors: Errors = {};
  const data = (body ?? {}) as Record<string, unknown>;

  const minNoticeHours = Number(data.minNoticeHours ?? 2);
  if (!Number.isInteger(minNoticeHours) || minNoticeHours < 0 || minNoticeHours > 168) {
    errors.minNoticeHours = "Minimum notice must be between 0 and 168 hours.";
  }

  const cancellationWindowHours = Number(data.cancellationWindowHours ?? 24);
  if (!Number.isInteger(cancellationWindowHours) || cancellationWindowHours < 0 || cancellationWindowHours > 168) {
    errors.cancellationWindowHours = "Cancellation window must be between 0 and 168 hours.";
  }

  const maxAdvanceDays = Number(data.maxAdvanceDays ?? 30);
  if (!Number.isInteger(maxAdvanceDays) || maxAdvanceDays < 1 || maxAdvanceDays > 365) {
    errors.maxAdvanceDays = "Max advance booking days must be between 1 and 365 days.";
  }

  const slotIntervalMinutes = Number(data.slotIntervalMinutes ?? 30);
  if (![15, 20, 30, 45, 60].includes(slotIntervalMinutes)) {
    errors.slotIntervalMinutes = "Slot interval must be 15, 20, 30, 45, or 60 minutes.";
  }

  const depositPercentage = Number(data.depositPercentage ?? 0);
  if (!Number.isInteger(depositPercentage) || depositPercentage < 0 || depositPercentage > 100) {
    errors.depositPercentage = "Deposit percentage must be between 0 and 100.";
  }

  const timezone = str(data.timezone) || "Asia/Riyadh";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      minNoticeHours,
      cancellationWindowHours,
      maxAdvanceDays,
      autoConfirm: Boolean(data.autoConfirm ?? true),
      requiresDeposit: Boolean(data.requiresDeposit ?? false),
      depositPercentage,
      slotIntervalMinutes,
      timezone,
    },
  };
}

