"use client";

import { useMemo, useState } from "react";
import {
  defaultSalesMonth,
  defaultSalesYear,
  monthName,
  monthsForYear,
  salesYears,
} from "@/features/sales-dashboard/data/sales-fixtures";
import { CompanyProfitView } from "./company-profit-view";
import { OverviewView } from "./overview-view";
import { TeamMembersView } from "./team-members-view";
import { YtdView } from "./ytd-view";

const DASHBOARD_TABS = [
  { value: "overview", label: "Overview" },
  { value: "company-profit", label: "Company Profit" },
  { value: "ytd", label: "YTD" },
  { value: "team-members", label: "Team Members" },
] as const;

type DashboardTab = (typeof DASHBOARD_TABS)[number]["value"];

export function SalesDashboard() {
  const [year, setYear] = useState<number>(defaultSalesYear);
  const [month, setMonth] = useState<number>(defaultSalesMonth);
  const [tab, setTab] = useState<DashboardTab>("overview");

  const yearMonths = useMemo(() => monthsForYear(year), [year]);
  const monthOptions = useMemo(() => {
    if (tab === "ytd") return Array.from({ length: 12 }, (_, index) => index + 1);
    return yearMonths.map((candidate) => candidate.month);
  }, [tab, yearMonths]);
  const effectiveMonth = monthOptions.includes(month) ? month : monthOptions.at(-1) ?? 1;

  function changeYear(nextYear: number) {
    setYear(nextYear);
    const nextMonths = monthsForYear(nextYear).map((candidate) => candidate.month);
    if (!nextMonths.includes(effectiveMonth)) setMonth(nextMonths.at(-1) ?? 1);
  }

  function changeTab(nextTab: DashboardTab) {
    setTab(nextTab);
    const nextMonths = nextTab === "ytd" ? Array.from({ length: 12 }, (_, index) => index + 1) : yearMonths.map((candidate) => candidate.month);
    if (!nextMonths.includes(effectiveMonth)) setMonth(nextMonths.at(-1) ?? 1);
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">Anonymised sales workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Sales dashboard</h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Two years of monthly company KPIs, targets, profit, year-on-year comparisons, and account manager views. Team names are anonymised for this demo.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="grid gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Year</span>
              <select
                aria-label="Year"
                value={year}
                onChange={(event) => changeYear(Number(event.target.value))}
                className="min-h-10 rounded-control border border-line bg-surface px-3 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                {[...salesYears].sort((left, right) => right - left).map((candidate) => (
                  <option key={candidate} value={candidate}>{candidate}</option>
                ))}
              </select>
            </label>
            {tab !== "company-profit" ? (
              <label className="grid gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{tab === "ytd" ? "Through month" : "Reporting month"}</span>
                <select
                  aria-label={tab === "ytd" ? "Through month" : "Reporting month"}
                  value={effectiveMonth}
                  onChange={(event) => setMonth(Number(event.target.value))}
                  className="min-h-10 rounded-control border border-line bg-surface px-3 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                >
                  {monthOptions.map((candidate) => (
                    <option key={candidate} value={candidate}>{monthName(candidate)}</option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-1 rounded-control border border-line bg-surface p-1" role="tablist" aria-label="Sales dashboard views">
          {DASHBOARD_TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={tab === item.value}
              onClick={() => changeTab(item.value)}
              className={`min-h-9 cursor-pointer rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                tab === item.value ? "bg-signal-soft text-ink" : "text-muted hover:bg-raised hover:text-ink active:bg-signal-soft"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <div role="tabpanel" aria-label={DASHBOARD_TABS.find((item) => item.value === tab)?.label}>
        {tab === "overview" ? <OverviewView month={yearMonths.find((candidate) => candidate.month === effectiveMonth) ?? yearMonths[0]} /> : null}
        {tab === "company-profit" ? <CompanyProfitView year={year} /> : null}
        {tab === "ytd" ? <YtdView year={year} cutoffMonth={effectiveMonth} /> : null}
        {tab === "team-members" ? <TeamMembersView year={year} month={effectiveMonth} /> : null}
      </div>
    </div>
  );
}
