import type { SaleRecord } from "../types/sales";

export async function fetchSales(): Promise<SaleRecord[]> {
  const res = await fetch("import.meta.env.VITE_API_URL/sales.json");
  if (!res.ok) {
    throw new Error(`Failed to load sales data: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as SaleRecord[];
}

    