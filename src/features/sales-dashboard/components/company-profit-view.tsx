"use client";

import { monthFor, monthName, monthsForYear, targetForYear } from "@/features/sales-dashboard/data/sales-fixtures";
import {
  aggregateMonths,
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
  targetProgress,
} from "@/features/sales-dashboard/lib/sales-metrics";
import { ComparisonBarChart } from "./sales-charts";
import { DataNote, Section } from "./sales-ui";

export function CompanyProfitView({ year }: { year: number }) {
  const months = monthsForYear(year);
  const totals = aggregateMonths(months);
  const targets = targetForYear(year);
  const points = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return {
      month,
      label: monthName(month).slice(0, 3),
      current: monthFor(year, month)?.profit ?? null,
      previous: monthFor(year - 1, month)?.profit ?? null,
    };
  });
  const recordedProfitMonths = months.filter((month) => month.profit !== null);
  const bestMonth = recordedProfitMonths.reduce<(typeof recordedProfitMonths)[number] | null>(
    (best, month) => (best === null || (month.profit ?? 0) > (best.profit ?? 0) ? month : best),
    null,
  );
  const targetHitMonths = recordedProfitMonths.filter((month) => (month.profit ?? 0) >= targets.profit).length;
  const averageProfit = totals.profit === null || recordedProfitMonths.length === 0 ? null : totals.profit / recordedProfitMonths.length;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-panel border border-line bg-surface/90 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Recorded profit, {year}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{formatCurrency(totals.profit)}</p>
          <p className="mt-2 text-xs text-muted">{recordedProfitMonths.length} months with a profit value</p>
        </div>
        <div className="rounded-panel border border-line bg-surface/90 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Monthly average</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{formatCurrency(averageProfit)}</p>
          <p className="mt-2 text-xs text-muted">Across recorded months only</p>
        </div>
        <div className="rounded-panel border border-line bg-surface/90 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Best month</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{formatCurrency(bestMonth?.profit ?? null)}</p>
          <p className="mt-2 text-xs text-muted">{bestMonth ? bestMonth.label : "No profit data"}</p>
        </div>
        <div className="rounded-panel border border-line bg-surface/90 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Months at or above target</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{targetHitMonths} / {recordedProfitMonths.length}</p>
          <p className="mt-2 text-xs text-muted">Target {formatCurrency(targets.profit)} per month</p>
        </div>
      </div>

      <Section
        eyebrow="Profit movement"
        title={`Monthly profit, ${year} versus ${year - 1}`}
        description={`Dashed line shows the ${formatCurrency(targets.profit)} monthly target.`}
      >
        <ComparisonBarChart
          points={points}
          format={formatCompactCurrency}
          currentLabel={String(year)}
          previousLabel={String(year - 1)}
          reference={targets.profit}
          description={`Monthly profit for ${year} and ${year - 1} against the monthly target`}
        />
      </Section>

      <Section eyebrow="Ledger" title="Monthly profit detail">
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-sm">
            <caption className="sr-only">Monthly profit, target, variance, and progress for {year}</caption>
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.12em] text-muted">
                <th scope="col" className="pb-2 pr-3 font-medium">Month</th>
                <th scope="col" className="pb-2 pr-3 text-right font-medium">Profit</th>
                <th scope="col" className="pb-2 pr-3 text-right font-medium">Target</th>
                <th scope="col" className="pb-2 pr-3 text-right font-medium">Variance</th>
                <th scope="col" className="pb-2 text-right font-medium">Progress</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 12 }, (_, index) => {
                const monthNumber = index + 1;
                const month = monthFor(year, monthNumber);
                const variance = month?.profit === null || month?.profit === undefined ? null : month.profit - targets.profit;
                return (
                  <tr key={monthNumber} className="border-b border-line/70 last:border-0">
                    <th scope="row" className="py-2.5 pr-3 text-left font-medium text-ink">{monthName(monthNumber)}</th>
                    <td className="py-2.5 pr-3 text-right text-ink">{month ? formatCurrency(month.profit) : "No data"}</td>
                    <td className="py-2.5 pr-3 text-right text-muted">{formatCurrency(targets.profit)}</td>
                    <td className={`py-2.5 pr-3 text-right font-medium ${variance === null ? "text-muted" : variance >= 0 ? "text-success" : "text-negative"}`}>
                      {variance === null ? "—" : `${variance >= 0 ? "+" : "−"}${formatCurrency(Math.abs(variance))}`}
                    </td>
                    <td className="py-2.5 text-right text-ink">{formatPercent(targetProgress(month?.profit ?? null, targets.profit))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3">
          <DataNote>Profit values are the sales dashboard monthly company profit. The anonymised demo keeps the real totals.</DataNote>
        </div>
      </Section>
    </div>
  );
}
