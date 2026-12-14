"use client";

import { useMemo, useState } from "react";
import {
  defaultSalesMonthKey,
  syntheticSalesMonths,
  type SalesMonthKey,
  type SyntheticSalesMonth,
} from "@/features/performance-reporting/data/reporting-sales";
import {
  calculateSalesMetrics,
  formatCurrency,
  formatNumber,
  formatPercent,
  percentageChange,
  type SalesMetrics,
} from "@/features/performance-reporting/data/reporting-sales";
import { createPerformanceReportPdf } from "@/features/performance-reporting/lib/performance-report-pdf";
import { downloadBlob } from "@/lib/browser-download";

function comparison(current: number, previous: number | undefined, kind: "percent" | "points" = "percent") {
  if (previous === undefined) return { label: "First demo month", positive: null };
  const change = kind === "points" ? current - previous : percentageChange(current, previous);
  if (change === null) return { label: "Not available", positive: null };
  return {
    label: `${change >= 0 ? "+" : ""}${change.toFixed(1)}${kind === "points" ? " pp" : "%"}`,
    positive: change >= 0,
  };
}

function Comparison({ current, previous, kind }: { current: number; previous?: number; kind?: "percent" | "points" }) {
  const result = comparison(current, previous, kind);
  return <span className={result.positive === null ? "report-muted" : result.positive ? "report-positive" : "report-negative"}>{result.label}</span>;
}

function SummaryCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="report-card rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </article>
  );
}

function ReportPreview({ month, metrics, previousMonth, previousMetrics }: { month: SyntheticSalesMonth; metrics: SalesMetrics; previousMonth?: SyntheticSalesMonth; previousMetrics?: SalesMetrics }) {
  const profitVariance = metrics.companyProfit - month.targets.companyProfit;
  const comparisons = [
    { label: "Revenue", value: formatCurrency(metrics.revenue, month.currency), current: metrics.revenue, previous: previousMetrics?.revenue },
    { label: "Company profit", value: formatCurrency(metrics.companyProfit, month.currency), current: metrics.companyProfit, previous: previousMetrics?.companyProfit },
    { label: "Quotes received", value: formatNumber(metrics.quotesReceived), current: metrics.quotesReceived, previous: previousMetrics?.quotesReceived },
    { label: "Orders processed", value: formatNumber(metrics.ordersProcessed), current: metrics.ordersProcessed, previous: previousMetrics?.ordersProcessed },
    { label: "Conversion rate", value: formatPercent(metrics.conversionRate), current: metrics.conversionRate, previous: previousMetrics?.conversionRate, kind: "points" as const },
  ];

  return (
    <article id="performance-report-preview" className="report-document overflow-hidden rounded-panel border border-line bg-white text-slate-800 shadow-[0_22px_70px_rgba(0,0,0,0.22)]" aria-labelledby="report-title">
      <header className="report-header bg-[#131111] px-5 py-7 text-white sm:px-8 sm:py-9">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#eb625b]">Operations Hub | Portfolio Demo</p>
            <h2 id="report-title" className="mt-3 font-display text-3xl font-semibold tracking-tight">Performance report</h2>
            <p className="mt-1 text-sm text-slate-300">{month.label} · Synthetic USD</p>
          </div>
          <div className="w-fit rounded-md border border-white/20 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-200">Synthetic data</div>
        </div>
      </header>

      <div className="report-body space-y-8 px-5 py-7 sm:px-8 sm:py-9">
        <section aria-labelledby="executive-summary-heading">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Executive summary</p>
          <h3 id="executive-summary-heading" className="mt-1 font-display text-xl font-semibold text-slate-950">{month.shortLabel} performance at a glance</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <SummaryCard label="Revenue" value={formatCurrency(metrics.revenue, month.currency)} detail={`Target ${formatCurrency(month.targets.revenue, month.currency)} · ${formatPercent(metrics.revenueTargetProgress)} achieved`} />
            <SummaryCard label="Company profit" value={formatCurrency(metrics.companyProfit, month.currency)} detail={`Target ${formatCurrency(month.targets.companyProfit, month.currency)} · ${formatPercent(metrics.profitTargetProgress)} achieved`} />
          </div>
        </section>

        <section className="report-section grid gap-5 rounded-xl border border-slate-200 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5" aria-labelledby="target-heading">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Monthly target</p>
            <h3 id="target-heading" className="mt-1 font-display text-lg font-semibold text-slate-950">Profit versus target</h3>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="Company profit target progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(metrics.profitTargetProgress))} aria-valuetext={`${formatPercent(metrics.profitTargetProgress)} of target`}>
              <div className="h-full rounded-full bg-[#d43a32]" style={{ width: `${Math.min(100, Math.max(0, metrics.profitTargetProgress))}%` }} />
            </div>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-3xl font-semibold tracking-[-0.03em] text-slate-950">{formatPercent(metrics.profitTargetProgress)}</p>
            <p className={`mt-1 text-xs font-semibold ${profitVariance >= 0 ? "text-emerald-700" : "text-slate-600"}`}>
              {profitVariance >= 0 ? "Above target" : "Remaining"} {formatCurrency(Math.abs(profitVariance), month.currency)}
            </p>
          </div>
        </section>

        <section aria-labelledby="activity-heading">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Sales activity</p>
          <h3 id="activity-heading" className="mt-1 font-display text-lg font-semibold text-slate-950">Quotes, orders, and conversion</h3>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
            {[
              ["Quotes received", formatNumber(metrics.quotesReceived)],
              ["Orders processed", formatNumber(metrics.ordersProcessed)],
              ["Conversion rate", formatPercent(metrics.conversionRate)],
            ].map(([label, value]) => (
              <div key={label} className="report-stat bg-white p-4">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-slate-950">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="comparison-heading">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Month over month</p>
          <h3 id="comparison-heading" className="mt-1 font-display text-lg font-semibold text-slate-950">
            {previousMonth ? `${month.shortLabel} compared with ${previousMonth.shortLabel}` : "Comparison begins with the next demo month"}
          </h3>
          {previousMetrics ? (
            <div className="mt-4 overflow-x-auto">
              <table className="report-table w-full min-w-[32rem] border-collapse text-left text-sm">
                <thead><tr className="border-b border-slate-300 text-[10px] uppercase tracking-[0.12em] text-slate-500"><th className="py-2 pr-4 font-bold">Metric</th><th className="px-4 py-2 text-right font-bold">Current</th><th className="py-2 pl-4 text-right font-bold">Change</th></tr></thead>
                <tbody>{comparisons.map((item) => <tr key={item.label} className="border-b border-slate-200 last:border-0"><th scope="row" className="py-3 pr-4 font-medium text-slate-700">{item.label}</th><td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-950">{item.value}</td><td className="py-3 pl-4 text-right font-semibold tabular-nums"><Comparison current={item.current} previous={item.previous} kind={item.kind} /></td></tr>)}</tbody>
              </table>
            </div>
          ) : <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">{month.label} is the first month in this synthetic dataset, so no preceding demo month is available.</p>}
        </section>
      </div>

      <footer className="report-footer border-t border-slate-200 bg-slate-50 px-5 py-5 text-xs leading-5 text-slate-500 sm:px-8">
        Portfolio demonstration only. All figures are synthetic, locally stored, and disconnected from production systems, customer information, and external data sources.
      </footer>
    </article>
  );
}

export function PerformanceReporting() {
  const [selectedKey, setSelectedKey] = useState<SalesMonthKey>(defaultSalesMonthKey);
  const [exportState, setExportState] = useState<"idle" | "exporting">("idle");
  const selectedIndex = syntheticSalesMonths.findIndex((candidate) => candidate.key === selectedKey);
  const month = syntheticSalesMonths[selectedIndex] ?? syntheticSalesMonths[syntheticSalesMonths.length - 1];
  const previousMonth = selectedIndex > 0 ? syntheticSalesMonths[selectedIndex - 1] : undefined;
  const metrics = useMemo(() => calculateSalesMetrics(month), [month]);
  const previousMetrics = useMemo(() => previousMonth ? calculateSalesMetrics(previousMonth) : undefined, [previousMonth]);

  function exportPdf() {
    if (exportState === "exporting") return;
    setExportState("exporting");
    try {
      downloadBlob(
        createPerformanceReportPdf({ month, metrics, previousMonth, previousMetrics }),
        `operations-hub-performance-report-${month.key}.pdf`,
      );
    } finally {
      setExportState("idle");
    }
  }

  return (
    <div className="space-y-6">
      <header className="reports-workspace-controls border-b border-line pb-5">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">Synthetic reporting workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Performance reporting</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Preview and export a client-side report built from local synthetic September and October reporting fixtures.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <span id="report-month-selector" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Reporting month</span>
              <div className="inline-flex w-full rounded-control border border-line bg-surface p-1 sm:w-auto" role="group" aria-labelledby="report-month-selector">
                {syntheticSalesMonths.map((candidate) => <button key={candidate.key} type="button" aria-pressed={selectedKey === candidate.key} onClick={() => setSelectedKey(candidate.key)} className={`min-h-11 flex-1 cursor-pointer rounded-md px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal sm:flex-none ${selectedKey === candidate.key ? "bg-signal-soft text-ink" : "text-muted hover:bg-raised hover:text-ink active:bg-signal-soft"}`}>{candidate.shortLabel}</button>)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button type="button" onClick={() => window.print()} className="min-h-11 cursor-pointer rounded-control border border-line px-4 text-sm font-semibold text-muted transition-colors hover:border-signal/50 hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal">Print</button>
          <button type="button" onClick={exportPdf} disabled={exportState === "exporting"} className="min-h-10 cursor-pointer rounded-control bg-signal-solid px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#c73730] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal disabled:cursor-wait disabled:opacity-60">{exportState === "exporting" ? "Exporting…" : "Export PDF"}</button>
            </div>
          </div>
        </div>
      </header>

      <div className="reports-preview-label flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Report preview</p><p className="mt-1 text-xs text-muted">PDF values and headings follow the selected preview.</p></div>
      </div>
      <ReportPreview month={month} metrics={metrics} previousMonth={previousMonth} previousMetrics={previousMetrics} />
    </div>
  );
}
