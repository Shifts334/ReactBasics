import type { Company, SaleRecord } from "../types/sales";

/** Amount of a single sale: quantity × unit price. */
export function saleAmount(sale: SaleRecord): number {
  return sale.quantity * sale.unitPrice;
}

/** Sum of all sale amounts for one company. 0 means the company had no sales. */
export function totalForCompany(
  sales: readonly SaleRecord[],
  company: Company,
): number {
  return sales
    .filter((s) => s.company === company)
    .reduce((sum, s) => sum + saleAmount(s), 0);
}

/** "2026-01-08" -> "2026-01" */
export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** Every "YYYY-MM" key from first to last, inclusive: ("2026-01", "2026-03") -> ["2026-01", "2026-02", "2026-03"] */
function monthRange(first: string, last: string): string[] {
  const months: string[] = [];
  let [year, month] = first.split("-").map(Number);
  const [endYear, endMonth] = last.split("-").map(Number);
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
  }
  return months;
}

/**
 * Totals grouped by month ("YYYY-MM"), optionally limited to one company.
 * Covers every month from the company's first to last sale (or the whole dataset
 * when no company is given); a month with no sales is 0. Keys are in chronological order.
 */
export function monthlyTotals(
  sales: readonly SaleRecord[],
  company?: Company,
): Record<string, number> {
  const rows = company ? sales.filter((s) => s.company === company) : sales;
  if (rows.length === 0) return {};

  const keys = rows.map((s) => monthKey(s.date)).sort();
  const totals: Record<string, number> = {};
  for (const key of monthRange(keys[0], keys[keys.length - 1])) {
    totals[key] = 0;
  }

  for (const s of rows) {
    totals[monthKey(s.date)] += saleAmount(s);
  }
  return totals;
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
