import type { Metadata } from "next";
import { PerformanceReporting } from "@/features/performance-reporting/components/performance-reporting";

export const metadata: Metadata = {
  title: "Performance Reporting",
  description: "Preview, print, and export a synthetic monthly performance report in the browser.",
};

export default function ReportsPage() {
  return <PerformanceReporting />;
}

