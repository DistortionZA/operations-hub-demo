"use client";

import { buildYearComparison, buildYearToDate } from "@/features/sales-dashboard/lib/hub-year-comparison";
import { YearToDateView } from "./year-to-date-view";

export function YtdView({ year, cutoffMonth }: { year: number; cutoffMonth: number }) {
  return <YearToDateView data={buildYearToDate(year, cutoffMonth)} comparison={buildYearComparison(year)} />;
}
