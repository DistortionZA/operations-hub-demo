"use client";

import { useId, useMemo } from "react";

function niceMaximum(maximum: number) {
  if (!Number.isFinite(maximum) || maximum <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(maximum));
  const normalized = maximum / magnitude;
  const nice = normalized <= 2 ? 2 : normalized <= 4 ? 4 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}

type TrendPoint = { month: number; label: string; value: number | null };

export function MonthlyTrendChart({
  points,
  label,
  formatAxis,
  activeMonth,
  description,
}: {
  points: TrendPoint[];
  label: string;
  formatAxis: (value: number) => string;
  activeMonth?: number;
  description: string;
}) {
  const gradientId = useId().replaceAll(":", "");
  const geometry = useMemo(() => {
    const width = 760;
    const height = 286;
    const left = 64;
    const right = 18;
    const top = 18;
    const bottom = 40;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const values = points.map((point) => point.value).filter((value): value is number => value !== null);
    const maximum = niceMaximum(values.length ? Math.max(...values) : 1);
    const x = (index: number) => left + (plotWidth / Math.max(1, points.length - 1)) * index;
    const y = (value: number) => top + plotHeight - (value / maximum) * plotHeight;
    const segments: Array<Array<{ x: number; y: number }>> = [];
    let segment: Array<{ x: number; y: number }> = [];
    points.forEach((point, index) => {
      if (point.value === null) {
        if (segment.length > 1) segments.push(segment);
        segment = [];
      } else {
        segment.push({ x: x(index), y: y(point.value) });
      }
    });
    if (segment.length > 1) segments.push(segment);
    return { width, height, left, right, top, bottom, plotWidth, plotHeight, maximum, x, y, segments };
  }, [points]);

  return (
    <div className="mt-5 min-w-0 overflow-x-auto pb-1">
      <svg viewBox={`0 0 ${geometry.width} ${geometry.height}`} role="img" aria-label={description} className="block h-[17rem] w-full min-w-[38rem]">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--color-signal)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--color-signal)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {Array.from({ length: 5 }, (_, index) => {
          const value = (geometry.maximum / 4) * index;
          const y = geometry.y(value);
          return (
            <g key={value}>
              <line x1={geometry.left} x2={geometry.width - geometry.right} y1={y} y2={y} stroke="var(--color-line)" strokeDasharray={index === 0 ? undefined : "3 5"} />
              <text x={geometry.left - 9} y={y + 3} textAnchor="end" fill="var(--color-muted)" fontSize="9">
                {formatAxis(value)}
              </text>
            </g>
          );
        })}
        {geometry.segments.map((segment, index) => {
          const path = segment.map((point, pointIndex) => `${pointIndex === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
          const baseline = geometry.top + geometry.plotHeight;
          const area = `${path} L ${segment.at(-1)?.x ?? geometry.left} ${baseline} L ${segment[0]?.x ?? geometry.left} ${baseline} Z`;
          return (
            <g key={index}>
              <path d={area} fill={`url(#${gradientId})`} />
              <path d={path} fill="none" stroke="var(--color-signal)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
        {points.map((point, index) => (
          <g key={point.month}>
            {activeMonth === point.month ? (
              <line x1={geometry.x(index)} x2={geometry.x(index)} y1={geometry.top} y2={geometry.top + geometry.plotHeight} stroke="var(--color-signal)" strokeOpacity="0.3" strokeDasharray="3 4" />
            ) : null}
            {point.value !== null ? (
              <circle
                cx={geometry.x(index)}
                cy={geometry.y(point.value)}
                r={activeMonth === point.month ? 5 : 3.5}
                fill={activeMonth === point.month ? "var(--color-canvas)" : "var(--color-signal)"}
                stroke="var(--color-signal)"
                strokeWidth="2"
              >
                <title>{`${point.label}: ${formatAxis(point.value)}`}</title>
              </circle>
            ) : null}
            <text x={geometry.x(index)} y={geometry.height - 11} textAnchor="middle" fill="var(--color-muted)" fontSize="10">
              {point.label}
            </text>
          </g>
        ))}
        <text x={geometry.left} y={geometry.height - 26} fill="var(--color-muted)" fontSize="9">
          {label}
        </text>
      </svg>
    </div>
  );
}

type ComparisonPoint = { month: number; label: string; current: number | null; previous: number | null };

export function ComparisonBarChart({
  points,
  format,
  currentLabel,
  previousLabel,
  reference,
  description,
  height = 236,
}: {
  points: ComparisonPoint[];
  format: (value: number) => string;
  currentLabel: string;
  previousLabel: string;
  reference?: number;
  description: string;
  height?: number;
}) {
  const geometry = useMemo(() => {
    const width = 560;
    const left = 58;
    const right = 18;
    const top = 20;
    const bottom = 34;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const values = points.flatMap((point) => [point.current, point.previous]).filter((value): value is number => value !== null);
    const maximum = niceMaximum(Math.max(reference ?? 0, ...(values.length ? values : [1])));
    const groupWidth = plotWidth / points.length;
    const barWidth = Math.min(14, groupWidth * 0.28);
    return { width, left, right, top, plotHeight, maximum, groupWidth, barWidth, plotWidth };
  }, [points, reference, height]);

  const y = (value: number) => geometry.top + geometry.plotHeight - (value / geometry.maximum) * geometry.plotHeight;

  return (
    <div className="mt-4 min-w-0 overflow-x-auto">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-[11px] text-muted">
        <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-sm bg-signal" aria-hidden="true" />{currentLabel}</span>
        <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-sm bg-info" aria-hidden="true" />{previousLabel}</span>
        {reference !== undefined ? <span className="inline-flex items-center gap-2"><span className="h-px w-5 border-t border-dashed border-muted" aria-hidden="true" />Target</span> : null}
      </div>
      <svg viewBox={`0 0 ${geometry.width} ${height}`} role="img" aria-label={description} className="block h-auto w-full">
        {Array.from({ length: 5 }, (_, index) => {
          const value = (geometry.maximum / 4) * index;
          const lineY = y(value);
          return (
            <g key={value}>
              <line x1={geometry.left} x2={geometry.width - geometry.right} y1={lineY} y2={lineY} stroke="var(--color-line)" strokeDasharray={index === 0 ? undefined : "3 5"} />
              <text x={geometry.left - 9} y={lineY + 3} textAnchor="end" fill="var(--color-muted)" fontSize="9">{format(value)}</text>
            </g>
          );
        })}
        {reference !== undefined && reference > 0 ? (
          <line x1={geometry.left} x2={geometry.width - geometry.right} y1={y(reference)} y2={y(reference)} stroke="var(--color-muted)" strokeDasharray="5 5" strokeWidth="1.2" />
        ) : null}
        {points.map((point, index) => {
          const center = geometry.left + geometry.groupWidth * index + geometry.groupWidth / 2;
          const baseline = geometry.top + geometry.plotHeight;
          return (
            <g key={point.month}>
              {point.current !== null ? (
                <rect
                  x={center - geometry.barWidth - 1}
                  y={y(point.current)}
                  width={geometry.barWidth}
                  height={Math.max(0, baseline - y(point.current))}
                  rx="2"
                  fill="var(--color-signal)"
                >
                  <title>{`${currentLabel} ${point.label}: ${format(point.current)}`}</title>
                </rect>
              ) : null}
              {point.previous !== null ? (
                <rect
                  x={center + 1}
                  y={y(point.previous)}
                  width={geometry.barWidth}
                  height={Math.max(0, baseline - y(point.previous))}
                  rx="2"
                  fill="var(--color-info)"
                >
                  <title>{`${previousLabel} ${point.label}: ${format(point.previous)}`}</title>
                </rect>
              ) : null}
              <text x={center} y={height - 12} textAnchor="middle" fill="var(--color-muted)" fontSize="10">{point.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
