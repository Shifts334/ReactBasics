import type { Company, SaleRecord } from "../types/sales";

/** Guards against null/undefined/NaN sneaking in from the JSON payload. */
function safeNumber(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Amount of a single sale: quantity × unit price. */
export function saleAmount(sale: SaleRecord): number {
  return safeNumber(sale.quantity) * safeNumber(sale.unitPrice);
}

/** Sum of all sale amounts for one company. Returns 0 when there are no matching sales. */
export function totalForCompany(
  sales: readonly SaleRecord[] | null | undefined,
  company: Company,
): number {
  if (!sales || sales.length === 0) return 0;
  return sales
    .filter((s) => s.company === company)
    .reduce((sum, s) => sum + saleAmount(s), 0);
}

/** "2026-01-08" -> "2026-01" */
export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** Totals grouped by month ("YYYY-MM"), optionally limited to one company. Keys are sorted chronologically. */
export function monthlyTotals(
  sales: readonly SaleRecord[],
  company?: Company,
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const s of sales) {
    if (company && s.company !== company) continue;
    const key = monthKey(s.date);
    totals[key] = (totals[key] ?? 0) + saleAmount(s);
  }
  return Object.fromEntries(
    Object.entries(totals).sort(([a], [b]) => a.localeCompare(b)),
  );
}

/**
 * Percentage change from previous to current: (current - previous) / previous × 100.
 * previous = 0: returns 0 if current is also 0, otherwise ±Infinity.
 */
export function growthPercent(current: number, previous: number): number {
  if (previous === 0) {
    if (current === 0) return 0;
    return current > 0 ? Infinity : -Infinity;
  }
  return ((current - previous) / Math.abs(previous)) * 100;
}

export type Leader = Company | "tie";

/** Which company sold more in a given month (or overall, if you pass overall totals). */
export function monthLeader(alphaTotal: number, bravoTotal: number): Leader {
  if (alphaTotal > bravoTotal) return "alpha";
  if (bravoTotal > alphaTotal) return "bravo";
  return "tie";
}

export type MonthFilter = "all" | string; // "all" or "YYYY-MM"

/** Filters sales by month. Defaults to "all", which returns every row. */
export function filterByMonth(
  sales: readonly SaleRecord[],
  month: MonthFilter = "all",
): SaleRecord[] {
  if (month === "all") return [...sales];
  return sales.filter((s) => monthKey(s.date) === month);
}

export type SortColumn = keyof SaleRecord | "amount";
export type SortDirection = "asc" | "desc";

/** Returns a sorted copy of the rows; the input array is never mutated. */
export function sortRows(
  rows: readonly SaleRecord[],
  column: SortColumn,
  direction: SortDirection = "asc",
): SaleRecord[] {
  const factor = direction === "asc" ? 1 : -1;
  const valueOf = (r: SaleRecord) =>
    column === "amount" ? saleAmount(r) : r[column];

  return [...rows].sort((a, b) => {
    const va = valueOf(a);
    const vb = valueOf(b);
    if (typeof va === "number" && typeof vb === "number") {
      return (va - vb) * factor;
    }
    return String(va).localeCompare(String(vb)) * factor;
  });
}
