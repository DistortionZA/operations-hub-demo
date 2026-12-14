"use client";

import type { ReactNode } from "react";
import { formatPercent, percentageChange } from "@/features/sales-dashboard/lib/sales-metrics";

export function ProgressBar({ value, label }: { value: number | null; label: string }) {
  const width = value === null ? 0 : Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === null ? 0 : Math.min(100, Math.round(value))}
      aria-valuetext={value === null ? "No target" : `${formatPercent(value)} of target`}
      className="h-1.5 overflow-hidden rounded-full bg-canvas"
    >
      <div className="h-full rounded-full bg-signal transition-[width]" style={{ width: `${width}%` }} />
    </div>
  );
}

export function Delta({
  current,
  previous,
  kind = "percent",
  emptyLabel = "—",
}: {
  current: number | null;
  previous: number | null | undefined;
  kind?: "percent" | "points";
  emptyLabel?: string;
}) {
  if (current === null || previous === null || previous === undefined) return <span className="text-muted">{emptyLabel}</span>;
  const change = kind === "points" ? current - previous : percentageChange(current, previous);
  if (change === null) return <span className="text-muted">{emptyLabel}</span>;
  const positive = change >= 0;
  const text = kind === "points" ? `${Math.abs(change).toFixed(1)} pp` : `${Math.abs(change).toFixed(1)}%`;
  return (
    <span className={positive ? "text-success" : "text-negative"}>
      <span className="sr-only">{positive ? "Increased" : "Decreased"} by </span>
      <span aria-hidden="true">{positive ? "↑" : "↓"} </span>
      {text}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  comparison,
  target,
  targetProgress,
  footer,
}: {
  label: string;
  value: string;
  comparison?: ReactNode;
  target?: string;
  targetProgress?: number | null;
  footer?: ReactNode;
}) {
  return (
    <article className="flex min-h-44 flex-col rounded-panel border border-line bg-surface/90 p-4 sm:p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-3 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-ink">{value}</p>
      {target !== undefined && targetProgress !== undefined ? (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-[11px] text-muted">
            <span>{target}</span>
            <span className="font-medium text-ink">{formatPercent(targetProgress)}</span>
          </div>
          <ProgressBar value={targetProgress} label={`${label} target progress`} />
        </div>
      ) : (
        <div className="mt-5 h-[1.875rem]" aria-hidden="true" />
      )}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
        <span className="text-muted">{footer ?? "vs previous month"}</span>
        <span className="font-semibold">{comparison}</span>
      </div>
    </article>
  );
}

export function StatCard({
  label,
  value,
  current,
  previous,
  kind = "percent",
  footNote,
  progress,
  progressNote = "of YTD target",
}: {
  label: string;
  value: string;
  current: number | null;
  previous: number | null;
  kind?: "percent" | "points";
  footNote?: string;
  progress?: number | null;
  progressNote?: string;
}) {
  return (
    <article className="rounded-panel border border-line bg-surface/90 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">{value}</p>
      {progress !== undefined ? (
        <div className="mt-3">
          <ProgressBar value={progress} label={`${label} target progress`} />
          <p className="mt-1.5 text-[11px] text-muted">{formatPercent(progress)} {progressNote}</p>
        </div>
      ) : null}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
        <span className="text-muted">{footNote ?? "vs previous year"}</span>
        <span className="font-semibold"><Delta current={current} previous={previous} kind={kind} emptyLabel="No prior data" /></span>
      </div>
    </article>
  );
}

export type ComparisonStat = {
  label: string;
  value: string;
  current: number | null;
  previous: number | null;
  kind?: "percent" | "points";
  footNote?: string;
  progress?: number | null;
  progressNote?: string;
};

export function ComparisonSection({
  eyebrow,
  title,
  description,
  profitLabel,
  profitValue,
  profitCurrent,
  profitPrevious,
  profitNote,
  profitTargetLabel,
  profitProgress,
  profitProgressLabel,
  stats,
  notes,
}: {
  eyebrow: string;
  title: string;
  description: string;
  profitLabel: string;
  profitValue: string;
  profitCurrent: number | null;
  profitPrevious: number | null;
  profitNote: string;
  profitTargetLabel: string;
  profitProgress: number | null;
  profitProgressLabel: string;
  stats: ComparisonStat[];
  notes?: ReactNode;
}) {
  return (
    <Section eyebrow={eyebrow} title={title} description={description}>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-panel border border-signal/25 bg-signal-soft/55 p-5 sm:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{profitLabel}</p>
              <p className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-ink">{profitValue}</p>
              <p className="mt-1 text-xs text-muted">{profitNote}</p>
            </div>
            <p className="text-sm font-semibold"><Delta current={profitCurrent} previous={profitPrevious} emptyLabel="No prior data" /></p>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3 text-[11px] text-muted">
              <span>{profitTargetLabel}</span>
              <span className="font-medium text-ink">{formatPercent(profitProgress)}</span>
            </div>
            <ProgressBar value={profitProgress} label={profitProgressLabel} />
          </div>
        </div>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
      {notes}
    </Section>
  );
}

export function Section({
  eyebrow,
  title,
  description,
  action,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-panel border border-line bg-surface/90 p-4 sm:p-5" aria-labelledby={`section-${title.replaceAll(/\s+/g, "-").toLowerCase()}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {eyebrow ? <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{eyebrow}</p> : null}
          <h2 id={`section-${title.replaceAll(/\s+/g, "-").toLowerCase()}`} className="mt-1 font-display text-lg font-semibold text-ink">{title}</h2>
          {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DataNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-control border border-line bg-canvas/70 px-3 py-2 text-xs leading-5 text-muted">{children}</p>
  );
}
