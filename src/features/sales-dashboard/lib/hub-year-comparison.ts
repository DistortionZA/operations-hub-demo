import {
  monthName,
  monthsForYear,
  targetForYear,
  type SalesMonth,
} from "../data/sales-fixtures.ts";
import {
  conversionRate,
  inboxConversionRate,
  sumValues,
} from "./sales-metrics.ts";

export type YearComparisonMetric =
  | "MONTHLY_PROFIT"
  | "QUOTES_DONE"
  | "ORDERS_PROCESSED"
  | "LEADS"
  | "CONVERTED"
  | "CONVERSION_RATE"
  | "SALES_INBOX_ENQUIRIES"
  | "SALES_INBOX_CONVERSION_RATE";

export type YearComparisonPoint = {
  month: number;
  label: string;
  monthlyProfit: number | null;
  quotesDone: number | null;
  ordersProcessed: number | null;
  leads: number | null;
  converted: number | null;
  conversionRate: number | null;
  salesInboxEnquiries: number | null;
  salesInboxDecidedEnquiries: number | null;
  salesInboxConversionRate: number | null;
};

export type YearComparisonData = {
  selectedYear: number;
  previousYear: number;
  selected: YearComparisonPoint[];
  previous: YearComparisonPoint[];
};

export type YearToDateData = {
  selectedYear: number;
  cutoffMonth: number;
  includedMonths: number[];
  missingMonths: number[];
  isComplete: boolean;
  ytdActual: number | null;
  ytdTarget: number | null;
  variance: number | null;
  achievementRate: number | null;
  annualTarget: number | null;
  projectedYearEnd: number | null;
  cumulativeActualByMonth: Array<number | null>;
  cumulativeTargetByMonth: Array<number | null>;
};

export type YtdComparisonMetric = Exclude<YearComparisonMetric, "LEADS" | "MONTHLY_PROFIT">;

export type YtdChartPoint = { label: string; current: number | null; previous: number | null };

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function comparisonPoint(month: SalesMonth): YearComparisonPoint {
  return {
    month: month.month,
    label: MONTH_LABELS[month.month - 1] ?? monthName(month.month).slice(0, 3),
    monthlyProfit: month.profit,
    quotesDone: month.quotesDone,
    ordersProcessed: month.ordersProcessed,
    leads: null,
    converted: month.converted,
    conversionRate: conversionRate(month.ordersProcessed, month.quotesDone),
    salesInboxEnquiries: month.enquiries,
    salesInboxDecidedEnquiries: null,
    salesInboxConversionRate: inboxConversionRate(month.converted, month.enquiries),
  };
}

export function buildYearComparison(year: number): YearComparisonData {
  return {
    selectedYear: year,
    previousYear: year - 1,
    selected: monthsForYear(year).map(comparisonPoint),
    previous: monthsForYear(year - 1).map(comparisonPoint),
  };
}

export function buildYearToDate(year: number, cutoffMonth: number): YearToDateData {
  const recorded = monthsForYear(year).filter((month) => month.month <= cutoffMonth);
  const includedMonths = recorded.map((month) => month.month);
  const missingMonths = Array.from({ length: cutoffMonth }, (_, index) => index + 1).filter(
    (month) => !includedMonths.includes(month),
  );
  const ytdActual = sumValues(recorded.map((month) => month.profit));
  const monthCount = Math.max(1, includedMonths.length);
  const ytdTarget = targetForYear(year).profit * monthCount;
  return {
    selectedYear: year,
    cutoffMonth,
    includedMonths,
    missingMonths,
    isComplete: recorded.length === cutoffMonth,
    ytdActual,
    ytdTarget,
    variance: ytdActual === null ? null : ytdActual - ytdTarget,
    achievementRate: ytdActual === null || ytdTarget <= 0 ? null : Math.round((ytdActual / ytdTarget) * 1000) / 10,
    annualTarget: targetForYear(year).profit * 12,
    projectedYearEnd: ytdActual === null ? null : Math.round((ytdActual / monthCount) * 12),
    cumulativeActualByMonth: [],
    cumulativeTargetByMonth: [],
  };
}

export function yearComparisonValue(point: YearComparisonPoint, metric: YearComparisonMetric) {
  switch (metric) {
    case "MONTHLY_PROFIT": return point.monthlyProfit;
    case "QUOTES_DONE": return point.quotesDone;
    case "ORDERS_PROCESSED": return point.ordersProcessed;
    case "LEADS": return point.leads;
    case "CONVERTED": return point.converted;
    case "CONVERSION_RATE": return point.conversionRate;
    case "SALES_INBOX_ENQUIRIES": return point.salesInboxEnquiries;
    case "SALES_INBOX_CONVERSION_RATE": return point.salesInboxConversionRate;
  }
}

export function sumYearComparisonMetric(points: YearComparisonPoint[], code: YearComparisonMetric): number | null {
  const values = points
    .map((point) => yearComparisonValue(point, code))
    .filter((value): value is number => value !== null && Number.isFinite(value));
  return values.length ? values.reduce((total, value) => total + value, 0) : null;
}

export function ytdComparisonValue(points: YearComparisonPoint[], code: YtdComparisonMetric): number | null {
  if (code === "CONVERSION_RATE") {
    const orders = sumYearComparisonMetric(points, "ORDERS_PROCESSED");
    const quotes = sumYearComparisonMetric(points, "QUOTES_DONE");
    return orders === null || quotes === null || quotes <= 0 ? null : Math.round((orders / quotes) * 1000) / 10;
  }
  if (code === "SALES_INBOX_CONVERSION_RATE") {
    const salesInboxPoints = points.filter((point) => point.salesInboxEnquiries !== null && point.converted !== null);
    const converted = salesInboxPoints
      .map((point) => point.converted)
      .filter((value): value is number => value !== null && Number.isFinite(value));
    const enquiries = salesInboxPoints
      .map((point) => point.salesInboxEnquiries)
      .filter((value): value is number => value !== null && Number.isFinite(value));
    if (converted.length === 0 || enquiries.length === 0) return null;
    const convertedTotal = converted.reduce((total, value) => total + value, 0);
    const enquiriesTotal = enquiries.reduce((total, value) => total + value, 0);
    return enquiriesTotal <= 0 ? null : Math.round((convertedTotal / enquiriesTotal) * 1000) / 10;
  }
  return sumYearComparisonMetric(points, code);
}

export function ytdChartPoints(comparison: YearComparisonData, cutoffMonth: number, code: YearComparisonMetric): YtdChartPoint[] {
  return comparison.selected.map((point) => {
    const previousPoint = comparison.previous.find((candidate) => candidate.month === point.month);
    return {
      label: point.label,
      current: chartValue(point.month <= cutoffMonth ? yearComparisonValue(point, code) : null),
      previous: chartValue(previousPoint ? yearComparisonValue(previousPoint, code) : null),
    };
  });
}

function chartValue(value: number | null): number | null {
  return value === null || !Number.isFinite(value) ? null : value;
}

export type PreviousYearComparisonState = "unavailable" | "negative" | "neutral" | "positive";

export function previousYearComparisonState(value: number | null, previousYear: number | null): PreviousYearComparisonState {
  if (value === null || previousYear === null) return "unavailable";
  if (value > previousYear) return "positive";
  if (value < previousYear) return "negative";
  return "neutral";
}

export function calculatePreviousDifference(current: number | null, previous: number | null): number | null {
  return current === null || previous === null ? null : current - previous;
}

export function calculatePreviousPercentageChange(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null || previous === 0) return null;
  return Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;
}

export type ComparisonBadgeDetails = { icon: "↑" | "↓" | "−"; values: string[]; accessibleLabel: string } | null;

function magnitude(value: number, format: "number" | "currency") {
  const absolute = Math.abs(value);
  return format === "currency"
    ? new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 }).format(absolute)
    : absolute.toLocaleString("en-GB", { maximumFractionDigits: 1 });
}

export function comparisonBadgeDetails({
  absoluteChange = null,
  percentageChange = null,
  percentagePointChange = null,
  state,
  absoluteFormat = "number",
}: {
  absoluteChange?: number | null;
  percentageChange?: number | null;
  percentagePointChange?: number | null;
  state: PreviousYearComparisonState;
  absoluteFormat?: "number" | "currency";
}): ComparisonBadgeDetails {
  if (state === "unavailable") return null;
  const icon = state === "positive" ? "↑" : state === "negative" ? "↓" : "−";
  const values = [
    percentagePointChange === null ? absoluteChange === null ? null : magnitude(absoluteChange, absoluteFormat) : `${Math.abs(percentagePointChange).toFixed(1)} pts`,
    percentageChange === null ? null : `${Math.abs(percentageChange).toFixed(1)}%`,
  ].filter((value): value is string => Boolean(value));
  const direction = state === "positive" ? "Up" : state === "negative" ? "Down" : "No change";
  const accessibleValues = [
    percentagePointChange === null ? absoluteChange === null ? null : magnitude(absoluteChange, absoluteFormat) : `${Math.abs(percentagePointChange).toFixed(1)} percentage points`,
    percentageChange === null ? null : `${Math.abs(percentageChange).toFixed(1)} percent`,
  ].filter((value): value is string => Boolean(value));
  return { icon, values, accessibleLabel: `${direction} ${accessibleValues.join(", ")} versus last year`.replace(/\s+/g, " ").trim() };
}

export type AnimatedMetricFormat = "currency" | "number" | "percent";

const fractionDigitFallback = (format: AnimatedMetricFormat) => format === "currency" ? 2 : format === "percent" ? 1 : 0;

export function normalizeFractionDigits(format: AnimatedMetricFormat, value?: number | null) {
  if (value === undefined || value === null || !Number.isFinite(value)) return fractionDigitFallback(format);
  return Math.min(20, Math.max(0, Math.trunc(value)));
}

export function formatAnimatedMetricValue(value: number | null | undefined, format: AnimatedMetricFormat, maximumFractionDigits?: number, minimumFractionDigits?: number) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const maxDigits = normalizeFractionDigits(format, maximumFractionDigits);
  if (format === "currency") {
    const requestedMinimum = normalizeFractionDigits(format, minimumFractionDigits);
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: maxDigits,
      minimumFractionDigits: Math.min(requestedMinimum, maxDigits),
    }).format(value);
  }
  if (format === "percent") return `${value.toFixed(maxDigits)}%`;
  const requestedMinimum = normalizeFractionDigits(format, minimumFractionDigits);
  return new Intl.NumberFormat("en-GB", {
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: Math.min(requestedMinimum, maxDigits),
  }).format(value);
}

export function getAccessibleMetricText(value: number | null | undefined, format: AnimatedMetricFormat, maximumFractionDigits?: number, minimumFractionDigits?: number) {
  return formatAnimatedMetricValue(value, format, maximumFractionDigits, minimumFractionDigits);
}

export function shouldAnimateMetricValue(from: number | null, to: number | null, reduceMotion: boolean) {
  return !reduceMotion && to !== null && Number.isFinite(to) && from !== to;
}
