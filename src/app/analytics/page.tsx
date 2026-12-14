import type { Metadata } from "next";
import { WebsiteAnalyticsDashboard } from "@/features/website-analytics/components/website-analytics-dashboard";

export const metadata: Metadata = {
  title: "Website Analytics",
  description: "Review synthetic traffic trends, acquisition channels, locations, and top pages.",
};

export default function AnalyticsPage() {
  return <WebsiteAnalyticsDashboard />;
}

