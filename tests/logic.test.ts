import assert from "node:assert/strict";
import test from "node:test";

import { demoInvoiceProducts, demoRecipients, demoSenders } from "../src/features/commercial-invoice/data/invoice-fixtures.ts";
import { calculateInvoice, validateInvoice, type InvoiceDraft } from "../src/features/commercial-invoice/lib/invoice-calculations.ts";
import { syntheticReferenceRecords } from "../src/features/quick-reference/data/reference-fixtures.ts";
import { filterReferenceRecords, formatReferenceCopy } from "../src/features/quick-reference/lib/reference-utils.ts";
import { decorationPositions, demoPricing, demoProducts } from "../src/features/quote-calculator/data/quote-fixtures.ts";
import { calculateDemoQuote } from "../src/features/quote-calculator/lib/quote-pricing.ts";
import { monthsForYear, targetForYear, visibleMembers, type SalesMonth } from "../src/features/sales-dashboard/data/sales-fixtures.ts";
import { calculateSalesMetrics, percentageChange as salesPercentageChange } from "../src/features/sales-dashboard/lib/sales-metrics.ts";
import { ytdSummary } from "../src/features/sales-dashboard/lib/ytd.ts";
import { syntheticTrafficDays } from "../src/features/website-analytics/data/traffic-fixtures.ts";
import { buildAnalyticsReport, summarizeTraffic } from "../src/features/website-analytics/lib/analytics-metrics.ts";

test("sales KPIs derive conversion, target progress, and comparison from monthly export rows", () => {
  const december = monthsForYear(2026).find((month) => month.month === 12) as SalesMonth;
  const metrics = calculateSalesMetrics(december, targetForYear(2026));

  assert.equal(metrics.profit, 32_257.95);
  assert.equal(metrics.quotesDone, 104);
  assert.equal(metrics.ordersProcessed, 73);
  assert.equal(metrics.conversionRate, 70.2);
  assert.equal(metrics.profitTargetProgress, 20.8);
  assert.equal(metrics.quotesTargetProgress, 41.6);
  assert.equal(salesPercentageChange(metrics.quotesDone, 227), -54.2);
});

test("sales fixture keeps recorded months, anonymises members, and aggregates the year to date", () => {
  assert.equal(monthsForYear(2025).length, 10);
  assert.equal(monthsForYear(2026).length, 12);
  assert.deepEqual(visibleMembers.map((member) => member.memberName), ["Account Manager A", "Account Manager B", "Account Manager C"]);

  const summary = ytdSummary(2026, 12);
  assert.equal(summary.metrics.months, 12);
  assert.equal(summary.metrics.profit, 1_853_777.45);
  assert.equal(summary.metrics.quotesDone, 3_150);
  assert.equal(summary.metrics.ordersProcessed, 2_042);
  assert.equal(summary.metrics.conversionRate, 64.8);
  assert.deepEqual(summary.includedMonths, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(summary.previousMetrics?.conversionRate, 63);
});

test("analytics summaries use active user-days and non-overlapping comparison rows", () => {
  const sample = syntheticTrafficDays.slice(-7);
  const summary = summarizeTraffic(sample);
  const report = buildAnalyticsReport(7);

  assert.equal(summary.activeUserDays, sample.reduce((sum, day) => sum + day.activeUsers, 0));
  assert.equal(summary.sessions, sample.reduce((sum, day) => sum + day.sessions, 0));
  assert.equal(summary.engagementRate, (summary.engagedSessions / summary.sessions) * 100);
  assert.deepEqual(report.days, syntheticTrafficDays.slice(-7));
  assert.deepEqual(report.previousDays, syntheticTrafficDays.slice(-14, -7));
  assert.equal(report.channels.reduce((sum, channel) => sum + channel.sessions, 0), report.summary.sessions);
  assert.equal(buildAnalyticsReport(60).previousSummary, null);
});

test("quote pricing applies transparent per-unit charges, discount, rounding, and optional fees", () => {
  const product = demoProducts[0];
  const position = decorationPositions.find((item) => item.value === "right-sleeve");
  assert.ok(position);

  const result = calculateDemoQuote({
    product,
    quantity: 50,
    decorationMethod: "screen-print",
    detailCount: 2,
    position: "right-sleeve",
    includeSetupFee: true,
    includeDeliveryCharge: true,
  });
  const gross = product.baseUnitPrice + demoPricing.screenPrintBasePerUnit
    + demoPricing.screenPrintPerColourPerUnit * 2 + position.surchargePerUnit;
  const expectedUnitPrice = Math.round(gross * (1 - demoPricing.volumeDiscountRate) * 100) / 100;

  assert.equal(result.unitPrice, expectedUnitPrice);
  assert.equal(result.merchandiseSubtotal, expectedUnitPrice * 50);
  assert.equal(result.total, result.merchandiseSubtotal + demoPricing.setupFee + demoPricing.deliveryCharge);
});

test("invoice calculation and validation share line, shipping, and grand-total rules", () => {
  const draft: InvoiceDraft = {
    reference: "DEMO-INV-TEST",
    date: "2026-10-28",
    senderId: demoSenders[0].id,
    recipientId: demoRecipients[0].id,
    includeShipping: true,
    shipping: "12.35",
    lines: [
      { id: "one", productId: demoInvoiceProducts[0].id, description: "Synthetic item", quantity: "3", unitPrice: "9.99" },
      { id: "two", productId: demoInvoiceProducts[1].id, description: "Another synthetic item", quantity: "2", unitPrice: "18.75" },
    ],
  };
  const invoice = calculateInvoice(draft, demoSenders, demoRecipients, demoInvoiceProducts);

  assert.deepEqual(validateInvoice(draft), {});
  assert.equal(invoice.lines[0].lineTotal, 29.97);
  assert.equal(invoice.subtotal, 67.47);
  assert.equal(invoice.total, 79.82);

  const errors = validateInvoice({
    ...draft,
    lines: [{ ...draft.lines[0], description: "x".repeat(181), quantity: "0" }],
  });
  assert.equal(errors["line-one-description"], "Use 180 characters or fewer.");
  assert.equal(errors["line-one-quantity"], "Use a whole number from 1 to 10,000.");
});

test("Quick Reference combines category and text filters and copies the selected record", () => {
  const results = filterReferenceRecords(syntheticReferenceRecords, "unique demo label", "Shipping & Logistics");

  assert.equal(results.length, 1);
  assert.equal(results[0].code, "LOG-402");
  const copied = formatReferenceCopy(results[0]);
  assert.match(copied, /Dispatch label check \(LOG-402\)/);
  assert.match(copied, /SYN-TRACK-804-221/);
});
