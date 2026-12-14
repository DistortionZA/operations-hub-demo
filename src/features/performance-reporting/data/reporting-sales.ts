// Original synthetic weekly model for the Performance Reporting tab.
// The Sales Dashboard now uses the anonymised monthly export fixture instead.

export type SalesMonthKey = "2026-09" | "2026-10";

export type SalesPeriod = {
  label: string;
  revenue: number;
  companyProfit: number;
  quotesReceived: number;
  ordersProcessed: number;
};

export type SyntheticSalesMonth = {
  key: SalesMonthKey;
  label: string;
  shortLabel: string;
  currency: "USD";
  targets: {
    revenue: number;
    companyProfit: number;
  };
  periods: readonly SalesPeriod[];
};

export const syntheticSalesMonths: readonly SyntheticSalesMonth[] = [
  {
    key: "2026-09",
    label: "September 2026",
    shortLabel: "September",
    currency: "USD",
    targets: { revenue: 120_000, companyProfit: 28_000 },
    periods: [
      { label: "Week 1", revenue: 18_500, companyProfit: 4_100, quotesReceived: 18, ordersProcessed: 8 },
      { label: "Week 2", revenue: 22_400, companyProfit: 5_200, quotesReceived: 22, ordersProcessed: 10 },
      { label: "Week 3", revenue: 19_750, companyProfit: 4_650, quotesReceived: 19, ordersProcessed: 9 },
      { label: "Week 4", revenue: 26_300, companyProfit: 6_300, quotesReceived: 25, ordersProcessed: 12 },
      { label: "Week 5", revenue: 24_150, companyProfit: 5_750, quotesReceived: 23, ordersProcessed: 11 },
    ],
  },
  {
    key: "2026-10",
    label: "October 2026",
    shortLabel: "October",
    currency: "USD",
    targets: { revenue: 132_000, companyProfit: 32_000 },
    periods: [
      { label: "Week 1", revenue: 21_600, companyProfit: 5_100, quotesReceived: 20, ordersProcessed: 10 },
      { label: "Week 2", revenue: 24_700, companyProfit: 5_900, quotesReceived: 24, ordersProcessed: 12 },
      { label: "Week 3", revenue: 23_900, companyProfit: 5_600, quotesReceived: 23, ordersProcessed: 11 },
      { label: "Week 4", revenue: 28_100, companyProfit: 6_800, quotesReceived: 27, ordersProcessed: 14 },
      { label: "Week 5", revenue: 30_600, companyProfit: 7_500, quotesReceived: 29, ordersProcessed: 15 },
    ],
  },
] as const;

export const defaultSalesMonthKey: SalesMonthKey = "2026-10";

export type SalesMetrics = {
  revenue: number;
  companyProfit: number;
  quotesReceived: number;
  ordersProcessed: number;
  conversionRate: number;
  revenueTargetProgress: number;
  profitTargetProgress: number;
};

function total(month: SyntheticSalesMonth, field: "revenue" | "companyProfit" | "quotesReceived" | "ordersProcessed") {
  return month.periods.reduce((sum, period) => sum + period[field], 0);
}

export function calculateSalesMetrics(month: SyntheticSalesMonth): SalesMetrics {
  const revenue = total(month, "revenue");
  const companyProfit = total(month, "companyProfit");
  const quotesReceived = total(month, "quotesReceived");
  const ordersProcessed = total(month, "ordersProcessed");

  return {
    revenue,
    companyProfit,
    quotesReceived,
    ordersProcessed,
    conversionRate: quotesReceived === 0 ? 0 : (ordersProcessed / quotesReceived) * 100,
    revenueTargetProgress: month.targets.revenue === 0 ? 0 : (revenue / month.targets.revenue) * 100,
    profitTargetProgress: month.targets.companyProfit === 0 ? 0 : (companyProfit / month.targets.companyProfit) * 100,
  };
}

export function percentageChange(current: number, previous: number) {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatCurrency(value: number, currency: SyntheticSalesMonth["currency"] = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}
