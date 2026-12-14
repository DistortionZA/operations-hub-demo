"use client";

import { useMemo, useState } from "react";
import { TrafficChart } from "@/features/website-analytics/components/traffic-chart";
import type { AcquisitionChannel } from "@/features/website-analytics/data/traffic-fixtures";
import {
  buildAnalyticsReport,
  formatCount,
  formatDate,
  percentageChange,
  type AnalyticsPeriod,
  type AnalyticsReport,
} from "@/features/website-analytics/lib/analytics-metrics";

const periods: AnalyticsPeriod[] = [7, 30, 60];

function Sparkline({ values }: { values: number[] }) {
  const width = 180;
  const height = 42;
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const range = Math.max(1, maximum - minimum);
  const points = values.map((value, index) => ({
    x: (index / Math.max(1, values.length - 1)) * width,
    y: height - 3 - ((value - minimum) / range) * (height - 6),
  }));
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="h-11 w-full overflow-visible">
      <path d={path} fill="none" stroke="var(--color-signal)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function MetricChange({ current, previous, points = false }: { current: number; previous?: number; points?: boolean }) {
  if (previous === undefined) return <span className="text-muted">Prior baseline unavailable</span>;
  const change = points ? current - previous : percentageChange(current, previous);
  if (change === null) return <span className="text-muted">No comparable baseline</span>;
  const positive = change >= 0;

  return (
    <span className={positive ? "text-success" : "text-negative"}>
      <span className="sr-only">{positive ? "Increased" : "Decreased"} by </span>
      <span aria-hidden="true">{positive ? "↑" : "↓"} </span>
      {Math.abs(change).toFixed(1)}{points ? " pp" : "%"}
    </span>
  );
}

function MetricCard({
  label,
  value,
  previous,
  formatted,
  trend,
  points,
}: {
  label: string;
  value: number;
  previous?: number;
  formatted: string;
  trend: number[];
  points?: boolean;
}) {
  return (
    <article className="flex min-h-40 min-w-0 flex-col overflow-hidden rounded-panel border border-line bg-surface/90 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">{formatted}</p>
      <p className="mt-1 text-xs font-semibold"><MetricChange current={value} previous={previous} points={points} /></p>
      <div className="mt-auto pt-3"><Sparkline values={trend} /></div>
    </article>
  );
}

function AcquisitionBreakdown({ report }: { report: AnalyticsReport }) {
  const [selected, setSelected] = useState<AcquisitionChannel>(report.channels[0].channel);
  const selectedChannel = report.channels.find((channel) => channel.channel === selected) ?? report.channels[0];

  return (
    <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="acquisition-heading">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Source mix</p>
      <h2 id="acquisition-heading" className="mt-1 font-display text-lg font-semibold text-ink">Traffic acquisition</h2>

      <div className="mt-5 rounded-panel border border-signal/25 bg-signal-soft/55 p-4" aria-live="polite">
        <p className="text-xs text-muted">Selected channel</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <strong className="text-base text-ink">{selectedChannel.channel}</strong>
          <span className="font-display text-2xl font-semibold text-ink">{selectedChannel.share.toFixed(1)}%</span>
        </div>
        <p className="mt-1 text-xs text-muted">{formatCount(selectedChannel.sessions)} sessions</p>
      </div>

      <ul className="mt-5 space-y-3">
        {report.channels.map((channel) => (
          <li key={channel.channel}>
            <button
              type="button"
              aria-pressed={selected === channel.channel}
              onClick={() => setSelected(channel.channel)}
              className="block min-h-11 w-full cursor-pointer rounded-control p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              <span className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-ink">{channel.channel}</span>
                <span className="text-muted">{channel.share.toFixed(1)}% · {formatCount(channel.sessions)}</span>
              </span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-canvas">
                <span className="block h-full rounded-full bg-signal transition-[width]" style={{ width: `${channel.share}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const locationPositions: Record<string, { left: string; top: string }> = {
  Northport: { left: "48%", top: "16%" },
  Larkspur: { left: "18%", top: "42%" },
  "Meridian Bay": { left: "47%", top: "70%" },
  Pinehaven: { left: "72%", top: "32%" },
  Stonebridge: { left: "79%", top: "69%" },
};

function LocationDistribution({ report }: { report: AnalyticsReport }) {
  const [selected, setSelected] = useState(report.locations[0].name);
  const selectedLocation = report.locations.find((location) => location.name === selected) ?? report.locations[0];
  const maximum = Math.max(...report.locations.map((location) => location.activeUserDays));

  return (
    <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="locations-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Geographic distribution</p>
          <h2 id="locations-heading" className="mt-1 font-display text-lg font-semibold text-ink">Visitor locations</h2>
        </div>
        <p className="text-xs text-muted">Fictional regional map</p>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(16rem,0.8fr)]">
        <div className="relative min-h-72 overflow-hidden rounded-panel border border-line bg-canvas/80">
          <div className="absolute inset-0 opacity-60" aria-hidden="true" style={{ backgroundImage: "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
          <div className="absolute inset-x-[12%] top-1/2 h-px -rotate-6 bg-signal/20" aria-hidden="true" />
          <div className="absolute inset-y-[15%] left-1/2 w-px rotate-12 bg-signal/20" aria-hidden="true" />
          {report.locations.map((location) => {
            const position = locationPositions[location.name] ?? { left: "50%", top: "50%" };
            const size = 40 + (location.activeUserDays / maximum) * 24;
            const active = selected === location.name;
            return (
              <button
                key={location.name}
                type="button"
                aria-pressed={active}
                aria-label={`${location.name}, ${location.region}: ${formatCount(location.activeUserDays)} active user-days, ${location.share.toFixed(1)} percent`}
                onClick={() => setSelected(location.name)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border text-[10px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                  active ? "border-signal bg-signal text-canvas" : "border-signal/50 bg-signal-soft text-signal hover:border-signal hover:text-ink"
                }`}
                style={{ left: position.left, top: position.top, width: size, height: size }}
              >
                {location.name.split(" ").map((part) => part[0]).join("")}
              </button>
            );
          })}
          <span className="absolute bottom-3 left-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">Synthetic coordinate field</span>
        </div>

        <div className="min-w-0">
          <div className="rounded-control border border-line bg-canvas/65 p-4" aria-live="polite">
            <p className="text-xs text-muted">Selected location</p>
            <p className="mt-1 font-display text-xl font-semibold text-ink">{selectedLocation.name}</p>
            <p className="text-xs text-muted">{selectedLocation.region}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-sm">
              <div><dt className="text-xs text-muted">Active user-days</dt><dd className="mt-1 font-semibold text-ink">{formatCount(selectedLocation.activeUserDays)}</dd></div>
              <div><dt className="text-xs text-muted">Share</dt><dd className="mt-1 font-semibold text-ink">{selectedLocation.share.toFixed(1)}%</dd></div>
            </dl>
          </div>
          <ol className="mt-3 space-y-1" aria-label="Locations ranked by active users">
            {report.locations.map((location, index) => (
              <li key={location.name}>
                <button
                  type="button"
                  aria-pressed={selected === location.name}
                  onClick={() => setSelected(location.name)}
                  className={`grid min-h-11 w-full cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-control px-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${selected === location.name ? "bg-signal-soft" : "hover:bg-raised active:bg-signal-soft"}`}
                >
                  <span className="font-mono text-muted">{index + 1}</span>
                  <span className="truncate font-medium text-ink">{location.name}</span>
                  <span className="text-muted">{location.share.toFixed(1)}%</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TopPagesTable({ report }: { report: AnalyticsReport }) {
  return (
    <section className="min-w-0 rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="top-pages-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Content performance</p>
          <h2 id="top-pages-heading" className="mt-1 font-display text-lg font-semibold text-ink">Top pages</h2>
        </div>
        <p className="text-xs text-muted">Sorted by page views</p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">Top fictional website pages for the selected period</caption>
          <thead>
            <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
              <th scope="col" className="pb-3 pr-4 font-medium">Page</th>
              <th scope="col" className="pb-3 pr-4 text-right font-medium">Views</th>
              <th scope="col" className="pb-3 text-right font-medium">Share</th>
            </tr>
          </thead>
          <tbody>
            {report.pages.map((page) => (
              <tr key={page.path} className="border-b border-line/80 last:border-0">
                <th scope="row" className="py-3 pr-4 font-medium text-ink">
                  <span className="block">{page.title}</span>
                  <span className="mt-0.5 block font-mono text-[10px] font-normal text-muted">{page.path}</span>
                </th>
                <td className="py-3 pr-4 text-right font-semibold tabular-nums text-ink">{formatCount(page.pageViews)}</td>
                <td className="py-3 text-right tabular-nums text-muted">{page.share.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function WebsiteAnalyticsDashboard() {
  const [period, setPeriod] = useState<AnalyticsPeriod>(30);
  const report = useMemo(() => buildAnalyticsReport(period), [period]);
  const previous = report.previousSummary;
  const startDate = report.days[0].date;
  const endDate = report.days[report.days.length - 1].date;
  const metrics = [
    {
      label: "Active user-days",
      value: report.summary.activeUserDays,
      previous: previous?.activeUserDays,
      formatted: formatCount(report.summary.activeUserDays),
      trend: report.days.map((day) => day.activeUsers),
    },
    {
      label: "Sessions",
      value: report.summary.sessions,
      previous: previous?.sessions,
      formatted: formatCount(report.summary.sessions),
      trend: report.days.map((day) => day.sessions),
    },
    {
      label: "Page views",
      value: report.summary.pageViews,
      previous: previous?.pageViews,
      formatted: formatCount(report.summary.pageViews),
      trend: report.days.map((day) => day.pageViews),
    },
    {
      label: "Engagement rate",
      value: report.summary.engagementRate,
      previous: previous?.engagementRate,
      formatted: `${report.summary.engagementRate.toFixed(1)}%`,
      trend: report.days.map((day) => (day.engagedSessions / day.sessions) * 100),
      points: true,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">Synthetic website workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Website analytics</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Explore 60 days of locally modelled traffic activity across trends, channels, locations, and content.
            </p>
          </div>
          <div>
            <span id="period-selector-label" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Reporting period</span>
            <div className="inline-flex w-full rounded-control border border-line bg-surface p-1 sm:w-auto" role="group" aria-labelledby="period-selector-label">
              {periods.map((candidate) => (
                <button
                  key={candidate}
                  type="button"
                  aria-pressed={period === candidate}
                  onClick={() => setPeriod(candidate)}
                  className={`min-h-11 flex-1 cursor-pointer rounded-md px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal sm:flex-none ${period === candidate ? "bg-signal-soft text-ink" : "text-muted hover:bg-raised hover:text-ink active:bg-signal-soft"}`}
                >
                  {candidate} days
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section aria-labelledby="analytics-summary-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="analytics-summary-heading" className="font-display text-lg font-semibold text-ink">Traffic summary</h2>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{formatDate(startDate)} – {formatDate(endDate)} · local fixture</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">
          Active user-days is the sum of each day&apos;s active-user count; it is not a period-level unique-user estimate.
        </p>
        {!previous ? (
          <p className="mt-3 rounded-control border border-line bg-surface/70 px-4 py-3 text-xs leading-5 text-muted">
            A preceding 60-day baseline is intentionally unavailable because this standalone fixture contains exactly 60 days. The 7- and 30-day views include equal-length period comparisons.
          </p>
        ) : null}
      </section>

      <TrafficChart key={period} days={report.days} />
      <LocationDistribution report={report} />

      <div className="grid gap-4 xl:grid-cols-[minmax(17rem,0.75fr)_minmax(0,1.45fr)] xl:items-start">
        <AcquisitionBreakdown report={report} />
        <TopPagesTable report={report} />
      </div>
    </div>
  );
}

