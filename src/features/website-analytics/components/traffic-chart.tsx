"use client";

import { useId, useMemo, useState, type PointerEvent } from "react";
import type { TrafficDay } from "@/features/website-analytics/data/traffic-fixtures";
import { formatCount, formatDate } from "@/features/website-analytics/lib/analytics-metrics";

type TrafficMetric = "activeUsers" | "sessions" | "pageViews";

const trafficMetrics: Array<{ key: TrafficMetric; label: string }> = [
  { key: "activeUsers", label: "Daily active users" },
  { key: "sessions", label: "Sessions" },
  { key: "pageViews", label: "Page views" },
];

function compactNumber(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function niceMaximum(maximum: number) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, maximum)));
  const normalized = maximum / magnitude;
  const nice = normalized <= 2 ? 2 : normalized <= 4 ? 4 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}

export function TrafficChart({ days }: { days: readonly TrafficDay[] }) {
  const [metric, setMetric] = useState<TrafficMetric>("activeUsers");
  const [activeIndex, setActiveIndex] = useState(days.length - 1);
  const gradientId = useId().replaceAll(":", "");
  const metricLabel = trafficMetrics.find((item) => item.key === metric)?.label ?? "Daily active users";

  const geometry = useMemo(() => {
    const width = 820;
    const height = 290;
    const left = 52;
    const right = 18;
    const top = 18;
    const bottom = 42;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const maximum = niceMaximum(Math.max(...days.map((day) => day[metric])));
    const x = (index: number) => left + (plotWidth / Math.max(1, days.length - 1)) * index;
    const y = (value: number) => top + plotHeight - (value / maximum) * plotHeight;
    const points = days.map((day, index) => ({ x: x(index), y: y(day[metric]) }));
    const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
    const baseline = top + plotHeight;
    const areaPath = `${linePath} L ${points.at(-1)?.x ?? left} ${baseline} L ${points[0]?.x ?? left} ${baseline} Z`;
    return { width, height, left, right, top, bottom, plotWidth, plotHeight, maximum, points, linePath, areaPath, baseline };
  }, [days, metric]);

  const safeIndex = Math.min(activeIndex, days.length - 1);
  const activeDay = days[safeIndex];

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const chartX = ((event.clientX - bounds.left) / bounds.width) * geometry.width;
    const plotPosition = Math.min(1, Math.max(0, (chartX - geometry.left) / geometry.plotWidth));
    setActiveIndex(Math.round(plotPosition * (days.length - 1)));
  }

  const labelIndexes = Array.from(new Set([0, Math.round((days.length - 1) * 0.25), Math.round((days.length - 1) * 0.5), Math.round((days.length - 1) * 0.75), days.length - 1]));

  return (
    <section className="rounded-panel border border-line bg-surface/90 p-4 sm:p-5" aria-labelledby="traffic-trend-heading">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Traffic trends</p>
          <h2 id="traffic-trend-heading" className="mt-1 font-display text-lg font-semibold text-ink">Daily website activity</h2>
        </div>
        <div className="inline-flex max-w-full overflow-x-auto rounded-control border border-line bg-canvas p-1" role="group" aria-label="Chart metric">
          {trafficMetrics.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={metric === item.key}
              onClick={() => setMetric(item.key)}
              className={`min-h-11 shrink-0 cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                metric === item.key ? "bg-raised text-ink" : "text-muted hover:text-ink active:bg-signal-soft"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 min-w-0 overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          role="img"
          aria-label={`${metricLabel} by day`}
          onPointerMove={handlePointerMove}
          className="block h-[17rem] min-w-[40rem] w-full touch-pan-y cursor-crosshair"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-signal)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--color-signal)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {Array.from({ length: 5 }, (_, index) => {
            const value = (geometry.maximum / 4) * index;
            const y = geometry.top + geometry.plotHeight - (value / geometry.maximum) * geometry.plotHeight;
            return (
              <g key={value}>
                <line x1={geometry.left} x2={geometry.width - geometry.right} y1={y} y2={y} stroke="var(--color-line)" strokeDasharray={index === 0 ? undefined : "3 5"} />
                <text x={geometry.left - 8} y={y + 3} textAnchor="end" fill="var(--color-muted)" fontSize="9">{compactNumber(value)}</text>
              </g>
            );
          })}
          {labelIndexes.map((index) => (
            <text key={days[index].date} x={geometry.points[index].x} y={geometry.height - 12} textAnchor="middle" fill="var(--color-muted)" fontSize="9">
              {formatDate(days[index].date)}
            </text>
          ))}
          <path d={geometry.areaPath} fill={`url(#${gradientId})`} />
          <path d={geometry.linePath} fill="none" stroke="var(--color-signal)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {geometry.points.map((point, index) => (
            <circle key={days[index].date} cx={point.x} cy={point.y} r={index === safeIndex ? 4.8 : days.length <= 7 ? 3 : 1.6} fill={index === safeIndex ? "var(--color-canvas)" : "var(--color-signal)"} stroke="var(--color-signal)" strokeWidth={index === safeIndex ? 2 : 0} />
          ))}
          <line x1={geometry.points[safeIndex].x} x2={geometry.points[safeIndex].x} y1={geometry.top} y2={geometry.baseline} stroke="var(--color-signal)" strokeOpacity="0.35" strokeDasharray="3 4" />
        </svg>
      </div>

      <label className="mt-3 block">
        <span className="sr-only">Inspect a day in the selected period</span>
        <input
          type="range"
          min={0}
          max={days.length - 1}
          value={safeIndex}
          onChange={(event) => setActiveIndex(Number(event.target.value))}
          aria-label="Inspect traffic by day"
          aria-valuetext={`${formatDate(activeDay.date, { month: "long", day: "numeric", year: "numeric" })}: ${formatCount(activeDay[metric])} ${metricLabel.toLowerCase()}`}
          className="h-11 w-full cursor-pointer accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
        />
      </label>

      <div className="mt-2 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-[1fr_auto] sm:items-center" aria-live="polite">
        <div>
          <span className="block text-muted">{formatDate(activeDay.date, { weekday: "long", month: "long", day: "numeric" })}</span>
          <strong className="mt-1 block text-base text-ink">{metricLabel}: {formatCount(activeDay[metric])}</strong>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted sm:justify-end">
          <span>Sessions <strong className="text-ink">{formatCount(activeDay.sessions)}</strong></span>
          <span>Views <strong className="text-ink">{formatCount(activeDay.pageViews)}</strong></span>
          <span>Engagement <strong className="text-ink">{((activeDay.engagedSessions / activeDay.sessions) * 100).toFixed(1)}%</strong></span>
        </div>
      </div>
    </section>
  );
}

