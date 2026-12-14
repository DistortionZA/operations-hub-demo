import type { SalesMonth, SalesTargets } from "../data/sales-fixtures.ts";

export type SalesMetrics = {
  profit: number | null;
  quotesDone: number | null;
  ordersProcessed: number | null;
  enquiries: number | null;
  converted: number | null;
  conversionRate: number | null;
  inboxConversionRate: number | null;
  profitTargetProgress: number | null;
  quotesTargetProgress: number | null;
  ordersTargetProgress: number | null;
  conversionTargetProgress: number | null;
};

export type ExploratoryMetric = "profit" | "quotesDone" | "ordersProcessed" | "conversionRate";

const round1 = (value: number) => Math.round(value * 10) / 10;

export function conversionRate(orders: number | null, quotes: number | null): number | null {
  if (orders === null || quotes === null || quotes <= 0) return null;
  return round1((orders / quotes) * 100);
}

export function inboxConversionRate(converted: number | null, enquiries: number | null): number | null {
  if (converted === null || enquiries === null || enquiries <= 0) return null;
  return round1((converted / enquiries) * 100);
}

export function targetProgress(value: number | null, target: number | null | undefined): number | null {
  if (value === null || target === null || target === undefined || target <= 0) return null;
  return round1((value / target) * 100);
}

export function calculateSalesMetrics(month: SalesMonth, targets: SalesTargets): SalesMetrics {
  const conversion = conversionRate(month.ordersProcessed, month.quotesDone);
  return {
    profit: month.profit,
    quotesDone: month.quotesDone,
    ordersProcessed: month.ordersProcessed,
    enquiries: month.enquiries,
    converted: month.converted,
    conversionRate: conversion,
    inboxConversionRate: inboxConversionRate(month.converted, month.enquiries),
    profitTargetProgress: targetProgress(month.profit, targets.profit),
    quotesTargetProgress: targetProgress(month.quotesDone, targets.quotesDone),
    ordersTargetProgress: targetProgress(month.ordersProcessed, targets.ordersProcessed),
    conversionTargetProgress: targetProgress(conversion, targets.conversionRate),
  };
}

export function sumValues(values: Array<number | null>): number | null {
  const present = values.filter((value): value is number => value !== null && Number.isFinite(value));
  return present.length ? Math.round(present.reduce((total, value) => total + value, 0) * 100) / 100 : null;
}

export type MetricTotals = {
  months: number;
  profit: number | null;
  quotesDone: number | null;
  ordersProcessed: number | null;
  enquiries: number | null;
  converted: number | null;
  conversionRate: number | null;
  inboxConversionRate: number | null;
};

export function aggregateMonths(months: readonly SalesMonth[]): MetricTotals {
  const ordersProcessed = sumValues(months.map((month) => month.ordersProcessed));
  const quotesDone = sumValues(months.map((month) => month.quotesDone));
  const converted = sumValues(months.map((month) => month.converted));
  const enquiries = sumValues(months.map((month) => month.enquiries));
  return {
    months: months.length,
    profit: sumValues(months.map((month) => month.profit)),
    quotesDone,
    ordersProcessed,
    enquiries,
    converted,
    conversionRate: conversionRate(ordersProcessed, quotesDone),
    inboxConversionRate: inboxConversionRate(converted, enquiries),
  };
}

export function sideBySideChange(current: number | null, previous: number | null) {
  if (current === null || previous === null) return null;
  if (previous === 0) return null;
  return round1(((current - previous) / Math.abs(previous)) * 100);
}

export function percentageChange(current: number | null, previous: number | null) {
  return sideBySideChange(current, previous);
}

export function formatCurrency(value: number | null, currency = "GBP") {
  if (value === null) return "—";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactCurrency(value: number | null, currency = "GBP") {
  if (value === null) return "—";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatNumber(value: number | null) {
  if (value === null) return "—";
  return new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(value);
}

export function formatPercent(value: number | null) {
  if (value === null) return "—";
  return `${value.toFixed(1)}%`;
}

export function formatSignedPercent(value: number | null) {
  if (value === null) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

export function formatPoints(value: number | null) {
  if (value === null) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)} pp`;
}
