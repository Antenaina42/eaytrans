import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  if (typeof value === "object" && value !== null && "toString" in value) {
    const parsed = Number(String(value));
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function calculateVolumeM3(
  lengthCm?: number | null,
  widthCm?: number | null,
  heightCm?: number | null
): number {
  const l = Number(lengthCm ?? 0);
  const w = Number(widthCm ?? 0);
  const h = Number(heightCm ?? 0);
  if (l <= 0 || w <= 0 || h <= 0) return 0;
  return Number(((l * w * h) / 1_000_000).toFixed(6));
}

export function formatVolume(volumeM3: unknown): string {
  const val = toNumber(volumeM3, 0);
  return `${val.toLocaleString("fr-FR", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 4,
  })} m³`;
}

export function formatWeight(weightKg: unknown): string {
  const val = toNumber(weightKg, 0);
  return `${val.toLocaleString("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} kg`;
}

export function formatCurrency(amount: unknown, currency = "EUR"): string {
  const val = toNumber(amount, 0);
  if (currency === "MGA") {
    return `${Math.round(val).toLocaleString("fr-FR")} Ar`;
  }
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateRange(
  startDate: Date | string | null | undefined,
  endDate?: Date | string | null | undefined
): string {
  if (!startDate) return "—";
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  if (Number.isNaN(start.getTime())) return "—";
  if (!endDate) return formatDate(start);
  const end = typeof endDate === "string" ? new Date(endDate) : endDate;
  if (Number.isNaN(end.getTime())) return formatDate(start);

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();
  if (sameDay) return formatDate(start);

  const sameMonthAndYear =
    start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();
  if (sameMonthAndYear) {
    const startDay = new Intl.DateTimeFormat("fr-FR", { day: "2-digit" }).format(start);
    return `Du ${startDay} au ${formatDate(end)}`;
  }

  return `Du ${formatDate(start)} au ${formatDate(end)}`;
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function generateReference(prefix = "COL"): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export function serializePrisma<T>(data: T): T {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      if (
        value !== null &&
        typeof value === "object" &&
        value.constructor?.name === "Decimal"
      ) {
        return Number(value.toString());
      }
      if (typeof value === "bigint") {
        return Number(value);
      }
      return value;
    })
  );
}
