"use client";

import { useMemo, useState } from "react";
import { monthsForYear, previousMonth, sameMonthPreviousYear, targetForYear, type SalesMonth, type SalesTargets } from "@/features/sales-dashboard/data/sales-fixtures";
import {
  calculateSalesMetrics,
  conversionRate,
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
  inboxConversionRate,
  type ExploratoryMetric,
} from "@/features/sales-dashboard/lib/sales-metrics";
import { MonthlyTrendChart } from "./sales-charts";
import { ComparisonSection, DataNote, Delta, MetricCard, ProgressBar, Section, type ComparisonStat } from "./sales-ui";

const trendMetrics: Array<{ key: ExploratoryMetric; label: string }> = [
  { key: "profit", label: "Profit" },
  { key: "quotesDone", label: "Quotes" },
  { key: "ordersProcessed", label: "Orders" },
  { key: "conversionRate", label: "Conversion" },
];

function monthMetricValue(month: SalesMonth, metric: ExploratoryMetric): number | null {
  switch (metric) {
    case "profit": return month.profit;
    case "quotesDone": return month.quotesDone;
    case "ordersProcessed": return month.ordersProcessed;
    case "conversionRate": return conversionRate(month.ordersProcessed, month.quotesDone);
  }
}

function metricFormat(metric: ExploratoryMetric, value: number) {
  if (metric === "profit") return formatCompactCurrency(value);
  if (metric === "conversionRate") return formatPercent(value);
  return formatNumber(value);
}

function comparisonStats(current: SalesMonth, previous: SalesMonth | undefined, footNote: string, conversionTarget: number): ComparisonStat[] {
  const currentConversion = conversionRate(current.ordersProcessed, current.quotesDone);
  const previousConversion = previous ? conversionRate(previous.ordersProcessed, previous.quotesDone) : null;
  const currentInbox = inboxConversionRate(current.converted, current.enquiries);
  const previousInbox = previous ? inboxConversionRate(previous.converted, previous.enquiries) : null;
  return [
    { label: "Quotes done", value: formatNumber(current.quotesDone), current: current.quotesDone, previous: previous?.quotesDone ?? null, footNote },
    { label: "Orders processed", value: formatNumber(current.ordersProcessed), current: current.ordersProcessed, previous: previous?.ordersProcessed ?? null, footNote },
    { label: "Conversion rate", value: formatPercent(currentConversion), current: currentConversion, previous: previousConversion, kind: "points", footNote: `Target ${formatPercent(conversionTarget)}` },
    { label: "Converted", value: formatNumber(current.converted), current: current.converted, previous: previous?.converted ?? null, footNote },
    { label: "Active marketing enquiries", value: formatNumber(current.enquiries), current: current.enquiries, previous: previous?.enquiries ?? null, footNote },
    { label: "Sales inbox conversion", value: formatPercent(currentInbox), current: currentInbox, previous: previousInbox, kind: "points", footNote },
  ];
}

function ComparisonBlock({ eyebrow, current, previous, previousLabel, footNote, targets }: { eyebrow: string; current: SalesMonth; previous: SalesMonth | undefined; previousLabel: string; footNote: string; targets: SalesTargets }) {
  const metrics = calculateSalesMetrics(current, targets);
  return (
    <ComparisonSection
      eyebrow={eyebrow}
      title={`${current.label} compared with ${previousLabel}`}
      description={previous ? `Values for ${current.label} compared with ${previous.label}.` : `No comparable month exists for ${current.label}.`}
      profitLabel="Monthly profit"
      profitValue={formatCurrency(current.profit)}
      profitCurrent={current.profit}
      profitPrevious={previous?.profit ?? null}
      profitNote={previous ? `${formatCurrency(previous.profit)} for ${previous.label}` : "No prior month"}
      profitTargetLabel={`Target ${formatCurrency(targets.profit)}`}
      profitProgress={metrics.profitTargetProgress}
      profitProgressLabel={`${current.label} profit target progress`}
      stats={comparisonStats(current, previous, footNote, targets.conversionRate)}
      notes={
        !previous ? (
          <div className="mt-3">
            <DataNote>No comparable month exists in the demo data, so this comparison stays empty.</DataNote>
          </div>
        ) : null
      }
    />
  );
}

export function OverviewView({ month }: { month: SalesMonth }) {
  const [trendMetric, setTrendMetric] = useState<ExploratoryMetric>("profit");
  const targets = targetForYear(month.year);
  const metrics = useMemo(() => calculateSalesMetrics(month, targets), [month, targets]);
  const previous = previousMonth(month.year, month.month);
  const previousMetrics = previous ? calculateSalesMetrics(previous, targetForYear(previous.year)) : undefined;
  const lastYear = sameMonthPreviousYear(month.year, month.month);
  const yearMonths = monthsForYear(month.year);
  const recordedMonths = yearMonths.map((candidate) => candidate.month);
  const missingMonths = Array.from({ length: 12 }, (_, index) => index + 1).filter((value) => !recordedMonths.includes(value));
  const trendPoints = yearMonths.map((candidate) => ({
    month: candidate.month,
    label: candidate.shortLabel,
    value: monthMetricValue(candidate, trendMetric),
  }));

  return (
    <div className="space-y-5">
      <section aria-labelledby="summary-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="summary-heading" className="font-display text-lg font-semibold text-ink">{month.label} summary</h2>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">All amounts in GBP</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <MetricCard
            label="Monthly profit"
            value={formatCurrency(metrics.profit)}
            target={`Target ${formatCurrency(targets.profit)}`}
            targetProgress={metrics.profitTargetProgress}
            comparison={<Delta current={metrics.profit} previous={previousMetrics?.profit} />}
          />
          <MetricCard
            label="Quotes done"
            value={formatNumber(metrics.quotesDone)}
            target={`Target ${formatNumber(targets.quotesDone)}`}
            targetProgress={metrics.quotesTargetProgress}
            comparison={<Delta current={metrics.quotesDone} previous={previousMetrics?.quotesDone} />}
          />
          <MetricCard
            label="Orders processed"
            value={formatNumber(metrics.ordersProcessed)}
            target={`Target ${formatNumber(targets.ordersProcessed)}`}
            targetProgress={metrics.ordersTargetProgress}
            comparison={<Delta current={metrics.ordersProcessed} previous={previousMetrics?.ordersProcessed} />}
          />
          <MetricCard
            label="Conversion rate"
            value={formatPercent(metrics.conversionRate)}
            target={`Target ${formatPercent(targets.conversionRate)}`}
            targetProgress={metrics.conversionTargetProgress}
            comparison={<Delta current={metrics.conversionRate} previous={previousMetrics?.conversionRate} kind="points" />}
          />
          <MetricCard
            label="Active marketing enquiries"
            value={formatNumber(metrics.enquiries)}
            footer="Inbox conversion"
            comparison={<span className="text-ink">{formatPercent(metrics.inboxConversionRate)}</span>}
          />
        </div>
        {missingMonths.length ? (
          <div className="mt-3">
            <DataNote>
              {month.year} has {recordedMonths.length} recorded months. No rows exist for {missingMonths.map((value) => new Date(month.year, value - 1, 1).toLocaleString("en-GB", { month: "long" })).join(" and ")}.
            </DataNote>
          </div>
        ) : null}
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(18rem,0.8fr)]">
        <Section
          eyebrow="Monthly movement"
          title={`Profit and activity trend, ${month.year}`}
          action={
            <div className="inline-flex flex-wrap rounded-control border border-line bg-canvas p-1" role="group" aria-label="Chart metric">
              {trendMetrics.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={trendMetric === item.key}
                  onClick={() => setTrendMetric(item.key)}
                  className={`min-h-9 cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                    trendMetric === item.key ? "bg-raised text-ink" : "text-muted hover:text-ink active:bg-signal-soft"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
        >
          <MonthlyTrendChart
            points={trendPoints}
            label={trendMetrics.find((item) => item.key === trendMetric)?.label ?? "Value"}
            formatAxis={(value) => metricFormat(trendMetric, value)}
            activeMonth={month.month}
            description={`${trendMetrics.find((item) => item.key === trendMetric)?.label} by month for ${month.year}`}
          />
        </Section>

        <Section eyebrow="Monthly target" title="Profit versus target">
          <div className="mt-5 rounded-panel border border-signal/25 bg-signal-soft/55 p-5">
            <p className="text-sm text-muted">Target achieved</p>
            <p className="mt-1 font-display text-4xl font-semibold tracking-[-0.04em] text-ink">{formatPercent(metrics.profitTargetProgress)}</p>
            <div className="mt-5">
              <ProgressBar value={metrics.profitTargetProgress} label="Monthly profit target progress" />
            </div>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <dt className="text-muted">Monthly profit</dt>
              <dd className="font-semibold text-ink">{formatCurrency(metrics.profit)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <dt className="text-muted">Profit target</dt>
              <dd className="font-semibold text-ink">{formatCurrency(targets.profit)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">{metrics.profit !== null && metrics.profit >= targets.profit ? "Above target" : "Remaining"}</dt>
              <dd className={metrics.profit !== null && metrics.profit >= targets.profit ? "font-semibold text-success" : "font-semibold text-ink"}>
                {metrics.profit === null ? "—" : formatCurrency(Math.abs(metrics.profit - targets.profit))}
              </dd>
            </div>
          </dl>
        </Section>
      </div>

      <div className="space-y-5">
        <ComparisonBlock eyebrow="Month over month" current={month} previous={previous} previousLabel={previous?.label ?? "the previous month"} footNote="vs previous month" targets={targets} />
        <ComparisonBlock eyebrow="Year over year" current={month} previous={lastYear} previousLabel={lastYear?.label ?? "the previous year"} footNote="vs previous year" targets={targets} />
      </div>
    </div>
  );
}
