export type Company = "alpha" | "bravo";

export type Category = "Paint" | "Hardware" | "Plumbing" | "Electrical";

export type SaleRecord = {
  id: string;
  company: Company;
  date: string; // ISO date, e.g. "2026-01-08"
  product: string;
  category: Category;
  quantity: number;
  unitPrice: number;
};


