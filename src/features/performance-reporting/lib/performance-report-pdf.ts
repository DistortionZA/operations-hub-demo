import type { SyntheticSalesMonth } from "@/features/performance-reporting/data/reporting-sales";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  percentageChange,
  type SalesMetrics,
} from "@/features/performance-reporting/data/reporting-sales";
import { createPdfBlob, pdfLine as line, pdfRectangle as rectangle, pdfText as text } from "@/lib/pdf";

export type PerformanceReportPdfInput = {
  month: SyntheticSalesMonth;
  metrics: SalesMetrics;
  previousMonth?: SyntheticSalesMonth;
  previousMetrics?: SalesMetrics;
};

function signedChange(current: number, previous: number, suffix = "%") {
  const change = percentageChange(current, previous);
  if (change === null) return "Not available";
  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}${suffix}`;
}

function buildContent({ month, metrics, previousMonth, previousMetrics }: PerformanceReportPdfInput) {
  const commands: string[] = [];
  const profitVariance = metrics.companyProfit - month.targets.companyProfit;
  const targetWidth = Math.min(480, Math.max(0, (metrics.profitTargetProgress / 100) * 480));

  commands.push(rectangle(0, 690, 612, 102, "0.03 0.07 0.12"));
  commands.push(rectangle(46, 704, 38, 3, "0.35 0.65 1"));
  commands.push(text("OPERATIONS HUB | PORTFOLIO DEMO", 46, 760, 9, "F2", "0.35 0.65 1"));
  commands.push(text("Performance Report", 46, 730, 24, "F2", "1 1 1"));
  commands.push(text(month.label, 46, 711, 11, "F1", "0.78 0.84 0.92"));
  commands.push(text("SYNTHETIC DATA", 474, 752, 8, "F2", "1 1 1"));
  commands.push(text("Generated locally", 474, 736, 8, "F1", "0.78 0.84 0.92"));

  commands.push(text("EXECUTIVE SUMMARY", 46, 658, 8, "F2", "0.35 0.48 0.65"));
  commands.push(rectangle(46, 570, 250, 70, "0.96 0.98 1", "0.83 0.87 0.92"));
  commands.push(text("REVENUE", 62, 616, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text(formatCurrency(metrics.revenue, month.currency), 62, 590, 22, "F2"));
  commands.push(text(`Target ${formatCurrency(month.targets.revenue, month.currency)} | ${formatPercent(metrics.revenueTargetProgress)}`, 62, 577, 8));
  commands.push(rectangle(316, 570, 250, 70, "0.96 0.98 1", "0.83 0.87 0.92"));
  commands.push(text("COMPANY PROFIT", 332, 616, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text(formatCurrency(metrics.companyProfit, month.currency), 332, 590, 22, "F2"));
  commands.push(text(`Target ${formatCurrency(month.targets.companyProfit, month.currency)} | ${formatPercent(metrics.profitTargetProgress)}`, 332, 577, 8));

  commands.push(text("PROFIT VERSUS TARGET", 46, 538, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text(formatPercent(metrics.profitTargetProgress), 46, 508, 20, "F2"));
  commands.push(text(
    `${profitVariance >= 0 ? "Above target" : "Remaining"}: ${formatCurrency(Math.abs(profitVariance), month.currency)}`,
    156,
    513,
    10,
    "F2",
    profitVariance >= 0 ? "0.07 0.48 0.34" : "0.18 0.23 0.31",
  ));
  commands.push(rectangle(46, 486, 480, 8, "0.88 0.91 0.95"));
  commands.push(rectangle(46, 486, targetWidth, 8, "0.35 0.65 1"));
  commands.push(text("Monthly company-profit target progress, calculated from the selected fixture month.", 46, 468, 8, "F1", "0.35 0.48 0.65"));

  commands.push(text("SALES ACTIVITY", 46, 430, 8, "F2", "0.35 0.48 0.65"));
  const activities = [
    ["Quotes received", formatNumber(metrics.quotesReceived)],
    ["Orders processed", formatNumber(metrics.ordersProcessed)],
    ["Conversion rate", formatPercent(metrics.conversionRate)],
  ];
  activities.forEach(([label, value], index) => {
    const x = 46 + index * 180;
    commands.push(rectangle(x, 370, 160, 46, "1 1 1", "0.83 0.87 0.92"));
    commands.push(text(label, x + 12, 397, 8, "F1", "0.35 0.48 0.65"));
    commands.push(text(value, x + 12, 379, 14, "F2"));
  });

  commands.push(text("MONTH-OVER-MONTH", 46, 338, 8, "F2", "0.35 0.48 0.65"));
  if (previousMetrics && previousMonth) {
    commands.push(text(`${month.shortLabel} compared with ${previousMonth.shortLabel}`, 46, 319, 10, "F2"));
    commands.push(line(46, 304, 566, 304));
    const comparisons: Array<[string, string, string]> = [
      ["Revenue", formatCurrency(metrics.revenue, month.currency), signedChange(metrics.revenue, previousMetrics.revenue)],
      ["Company profit", formatCurrency(metrics.companyProfit, month.currency), signedChange(metrics.companyProfit, previousMetrics.companyProfit)],
      ["Quotes", formatNumber(metrics.quotesReceived), signedChange(metrics.quotesReceived, previousMetrics.quotesReceived)],
      ["Orders", formatNumber(metrics.ordersProcessed), signedChange(metrics.ordersProcessed, previousMetrics.ordersProcessed)],
      ["Conversion", formatPercent(metrics.conversionRate), `${metrics.conversionRate - previousMetrics.conversionRate >= 0 ? "+" : ""}${(metrics.conversionRate - previousMetrics.conversionRate).toFixed(1)} pp`],
    ];
    comparisons.forEach(([label, value, change], index) => {
      const y = 282 - index * 29;
      commands.push(text(label, 46, y, 9));
      commands.push(text(value, 330, y, 9, "F2"));
      commands.push(text(change, 482, y, 9, "F2", change.startsWith("-") ? "0.72 0.18 0.25" : "0.07 0.48 0.34"));
      commands.push(line(46, y - 10, 566, y - 10, "0.9 0.92 0.95", 0.6));
    });
  } else {
    commands.push(text("No preceding demo month is available for comparison.", 46, 315, 10, "F2"));
    commands.push(text(`${month.label} is the first month in this synthetic dataset.`, 46, 294, 9, "F1", "0.35 0.48 0.65"));
  }

  commands.push(line(46, 74, 566, 74));
  commands.push(text("Portfolio demonstration only - all values are synthetic and locally stored.", 46, 54, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text("No production systems, customer information, or external data sources are connected.", 46, 40, 8, "F1", "0.35 0.48 0.65"));
  commands.push(text("Operations Hub | Portfolio Demo", 432, 22, 7, "F1", "0.55 0.25 0.24"));
  return commands.join("\n");
}

export function createPerformanceReportPdf(input: PerformanceReportPdfInput) {
  return createPdfBlob([buildContent(input)]);
}
