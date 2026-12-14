import {
  monthFor,
  monthName,
  monthsForYear,
  targetForYear,
  type SalesMonth,
  type SalesTargets,
} from "../data/sales-fixtures.ts";
import {
  aggregateMonths,
  conversionRate,
  inboxConversionRate,
  targetProgress,
  type MetricTotals,
} from "./sales-metrics.ts";

export type YtdMetricCode =
  | "profit"
  | "quotesDone"
  | "ordersProcessed"
  | "converted"
  | "conversionRate"
  | "enquiries"
  | "inboxConversionRate";

export type YtdSummary = {
  year: number;
  previousYear: number;
  cutoffMonth: number;
  includedMonths: number[];
  missingMonths: number[];
  metrics: MetricTotals;
  previousMetrics: MetricTotals | null;
  targets: SalesTargets;
  targetProgress: { profit: number | null; quotesDone: number | null; ordersProcessed: number | null; conversionRate: number | null };
};

export function monthsUpTo(year: number, cutoffMonth: number): SalesMonth[] {
  return monthsForYear(year).filter((month) => month.month <= cutoffMonth);
}

export function ytdSummary(year: number, cutoffMonth: number): YtdSummary {
  const currentMonths = monthsUpTo(year, cutoffMonth);
  const previousMonths = monthsUpTo(year - 1, cutoffMonth);
  const metrics = aggregateMonths(currentMonths);
  const previousMetrics = previousMonths.length ? aggregateMonths(previousMonths) : null;
  const targets = targetForYear(year);
  const includedMonths = currentMonths.map((month) => month.month);
  const missingMonths = Array.from({ length: cutoffMonth }, (_, index) => index + 1).filter(
    (month) => !includedMonths.includes(month),
  );
  const monthCount = Math.max(1, includedMonths.length);

  return {
    year,
    previousYear: year - 1,
    cutoffMonth,
    includedMonths,
    missingMonths,
    metrics,
    previousMetrics,
    targets,
    targetProgress: {
      profit: targetProgress(metrics.profit, targets.profit * monthCount),
      quotesDone: targetProgress(metrics.quotesDone, targets.quotesDone * monthCount),
      ordersProcessed: targetProgress(metrics.ordersProcessed, targets.ordersProcessed * monthCount),
      conversionRate: targetProgress(metrics.conversionRate, targets.conversionRate),
    },
  };
}

export type YtdSeriesPoint = { month: number; label: string; current: number | null; previous: number | null };

function metricValue(month: SalesMonth | undefined, code: YtdMetricCode): number | null {
  if (!month) return null;
  switch (code) {
    case "profit": return month.profit;
    case "quotesDone": return month.quotesDone;
    case "ordersProcessed": return month.ordersProcessed;
    case "converted": return month.converted;
    case "enquiries": return month.enquiries;
    case "conversionRate": return conversionRate(month.ordersProcessed, month.quotesDone);
    case "inboxConversionRate": return inboxConversionRate(month.converted, month.enquiries);
  }
}

export function ytdSeries(year: number, cutoffMonth: number, code: YtdMetricCode): YtdSeriesPoint[] {
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return {
      month,
      label: monthName(month).slice(0, 3),
      current: month <= cutoffMonth ? metricValue(monthFor(year, month), code) : null,
      previous: metricValue(monthFor(year - 1, month), code),
    };
  });
}

export function cumulativeSeries(year: number, cutoffMonth: number, code: "profit" | "quotesDone" | "ordersProcessed"): YtdSeriesPoint[] {
  let currentRunning: number | null = null;
  let previousRunning: number | null = null;
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const currentValue = metricValue(monthFor(year, month), code);
    const previousValue = metricValue(monthFor(year - 1, month), code);
    if (currentValue !== null) currentRunning = (currentRunning ?? 0) + currentValue;
    if (previousValue !== null) previousRunning = (previousRunning ?? 0) + previousValue;
    return {
      month,
      label: monthName(month).slice(0, 3),
      current: month <= cutoffMonth ? currentRunning : null,
      previous: previousRunning,
    };
  });
}
