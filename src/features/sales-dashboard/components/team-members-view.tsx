"use client";

import { memberMonthsFor, memberMonthsThrough, monthName, targetForYear, visibleMembers } from "@/features/sales-dashboard/data/sales-fixtures";
import {
  conversionRate,
  formatCurrency,
  formatNumber,
  formatPercent,
  sumValues,
} from "@/features/sales-dashboard/lib/sales-metrics";
import { DataNote, Section } from "./sales-ui";

export function TeamMembersView({ year, month }: { year: number; month: number }) {
  const monthRows = memberMonthsFor(year, month).filter((row) =>
    visibleMembers.some((member) => member.memberKey === row.memberKey),
  );
  const historyRows = memberMonthsThrough(year, month).filter((row) =>
    visibleMembers.some((member) => member.memberKey === row.memberKey),
  );

  if (!monthRows.length) {
    return (
      <Section eyebrow="Team" title={`${monthName(month)} ${year}`}>
        <p className="mt-4 text-sm text-muted">No team member rows exist for this month.</p>
      </Section>
    );
  }

  const teamQuotes = sumValues(monthRows.map((row) => row.quotesDone));
  const teamOrders = sumValues(monthRows.map((row) => row.ordersProcessed));
  const teamProfit = sumValues(monthRows.map((row) => row.profit));

  return (
    <div className="space-y-5">
      <Section
        eyebrow="Team"
        title={`${monthName(month)} ${year}`}
        description="Three dashboard account managers, labelled A to C for this demo. Profit is reported from July 2026."
      >
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleMembers.map((member) => {
            const row = monthRows.find((candidate) => candidate.memberKey === member.memberKey);
            const history = historyRows.filter((candidate) => candidate.memberKey === member.memberKey);
            const ytdQuotes = sumValues(history.map((candidate) => candidate.quotesDone));
            const ytdOrders = sumValues(history.map((candidate) => candidate.ordersProcessed));
            const ytdProfit = sumValues(history.map((candidate) => candidate.profit));
            const rowConversion = conversionRate(row?.ordersProcessed ?? null, row?.quotesDone ?? null);
            return (
              <article key={member.memberKey} className="flex flex-col rounded-panel border border-line bg-surface/90 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">{member.memberName}</h3>
                    <p className="mt-0.5 text-xs text-muted">Dashboard account manager</p>
                  </div>
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {year}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Quotes</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{formatNumber(row?.quotesDone ?? null)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Orders</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{formatNumber(row?.ordersProcessed ?? null)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Conversion</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{formatPercent(rowConversion)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Profit</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{formatCurrency(row?.profit ?? null)}</dd>
                  </div>
                </dl>
                <div className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-3 text-[11px] text-muted">
                  <div>
                    <p>YTD quotes</p>
                    <p className="mt-0.5 font-semibold text-ink">{formatNumber(ytdQuotes)}</p>
                  </div>
                  <div>
                    <p>YTD orders</p>
                    <p className="mt-0.5 font-semibold text-ink">{formatNumber(ytdOrders)}</p>
                  </div>
                  <div>
                    <p>YTD profit</p>
                    <p className="mt-0.5 font-semibold text-ink">{formatCurrency(ytdProfit)}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-3">
          <DataNote>
            Team member profit is not equal to company profit. Some profit is booked outside the account manager rows, and administration rows are excluded from this view.
          </DataNote>
        </div>
      </Section>

      <Section eyebrow="Ledger" title={`Team totals, ${monthName(month)} ${year}`}>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-sm">
            <caption className="sr-only">Team member KPIs for {monthName(month)} {year}</caption>
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.12em] text-muted">
                <th scope="col" className="pb-2 pr-3 font-medium">Member</th>
                <th scope="col" className="pb-2 pr-3 text-right font-medium">Quotes</th>
                <th scope="col" className="pb-2 pr-3 text-right font-medium">Orders</th>
                <th scope="col" className="pb-2 pr-3 text-right font-medium">Conversion</th>
                <th scope="col" className="pb-2 text-right font-medium">Profit</th>
              </tr>
            </thead>
            <tbody>
              {visibleMembers.map((member) => {
                const row = monthRows.find((candidate) => candidate.memberKey === member.memberKey);
                return (
                  <tr key={member.memberKey} className="border-b border-line/70">
                    <th scope="row" className="py-2.5 pr-3 text-left font-medium text-ink">{member.memberName}</th>
                    <td className="py-2.5 pr-3 text-right text-ink">{formatNumber(row?.quotesDone ?? null)}</td>
                    <td className="py-2.5 pr-3 text-right text-ink">{formatNumber(row?.ordersProcessed ?? null)}</td>
                    <td className="py-2.5 pr-3 text-right text-ink">{formatPercent(conversionRate(row?.ordersProcessed ?? null, row?.quotesDone ?? null))}</td>
                    <td className="py-2.5 text-right text-ink">{formatCurrency(row?.profit ?? null)}</td>
                  </tr>
                );
              })}
              <tr className="bg-canvas/70">
                <th scope="row" className="py-2.5 pr-3 text-left font-semibold text-ink">Team total</th>
                <td className="py-2.5 pr-3 text-right font-semibold text-ink">{formatNumber(teamQuotes)}</td>
                <td className="py-2.5 pr-3 text-right font-semibold text-ink">{formatNumber(teamOrders)}</td>
                <td className="py-2.5 pr-3 text-right font-semibold text-ink">{formatPercent(conversionRate(teamOrders, teamQuotes))}</td>
                <td className="py-2.5 text-right font-semibold text-ink">{formatCurrency(teamProfit)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Monthly profit target per account manager: {formatCurrency(targetForYear(year).profit / Math.max(1, visibleMembers.length))} if split evenly. The company target is {formatCurrency(targetForYear(year).profit)}.
        </p>
      </Section>
    </div>
  );
}
