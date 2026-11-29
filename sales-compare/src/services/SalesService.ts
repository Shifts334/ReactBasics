import type { SaleRecord } from "../types/sales";


export async function fetchSales(): Promise<SaleRecord[]> {
  const baseUrl = import.meta.env.VITE_API_URL;
  if (!baseUrl){
    throw new Error("VITE_API_URL is not set. Check your .env file.");
  }
  const url = `${baseUrl}/sales.json` ;
  
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load sales data: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as SaleRecord[];
}

    