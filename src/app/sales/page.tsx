import type { Metadata } from "next";
import { SalesDashboard } from "@/features/sales-dashboard/components/sales-dashboard";

export const metadata: Metadata = {
  title: "Sales Dashboard",
  description: "Explore two years of anonymised monthly sales KPIs, profit, targets, year-on-year comparisons, and team views.",
};

export default function SalesPage() {
  return <SalesDashboard />;
}

