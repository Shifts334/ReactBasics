import type { Company } from "../types/sales";
import type { Leader } from "./sales";

const EMPTY = "—";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

/** 1234.5 -> "$1,234.50" */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return EMPTY;
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

/**
 * Signed percent with one decimal: 12.5 -> "+12.5%", -4 -> "-4.0%", 0 -> "0.0%".
 * null/undefined/NaN -> "—". ±Infinity (growth from a zero month) -> "New" / "-∞".
 */
export function formatPercent(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return EMPTY;
  if (value === Infinity) return "New";
  if (value === -Infinity) return "-∞";

  const fixed = Math.abs(value).toFixed(1);
  if (fixed === "0.0") return "0.0%"; // avoids "+0.0%" / "-0.0%"
  return `${value > 0 ? "+" : "-"}${fixed}%`;
}

/**
 * "2026-01" (from monthKey) -> "Jan 2026". Parses the string directly, no Date object.
 * Returns the input unchanged if it isn't a valid "YYYY-MM" key.
 */
export function formatMonth(key: string): string {
  const [year, month] = key.split("-");
  const name = MONTH_NAMES[Number(month) - 1];
  if (!year || !name) return key;
  return `${name} ${year}`;
}

/** Display name from the Company type's values: "alpha" -> "Alpha", "tie" -> "Tie". */
export function formatCompany(company: Company | Leader): string {
  return company.charAt(0).toUpperCase() + company.slice(1);
}

