"use client";

import { useState } from "react";

export interface ChartDatum {
  label: string;
  value: number;
  subLabel?: string;
  color?: string;
}

const PALETTE = [
  "#004b93",
  "#4f7a65",
  "#5b82c4",
  "#d9875b",
  "#8774a8",
  "#5ba399",
  "#c9975b",
  "#b57388",
];

export function HorizontalBarChart({
  title,
  subtitle,
  data,
  unit = "개",
}: {
  title: string;
  subtitle: string;
  data: ChartDatum[];
  unit?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {title}
          </h3>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {subtitle}
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-xs text-zinc-400">
          표시할 데이터가 없습니다.
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.map((item, idx) => {
            const pct = Math.max((item.value / maxVal) * 100, 2);
            const color = item.color ?? PALETTE[idx % PALETTE.length];
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={`${item.label}-${idx}`}
                className="relative flex items-center gap-3 text-xs"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <div className="w-32 shrink-0 truncate text-right font-medium text-zinc-600 dark:text-zinc-300">
                  {item.label}
                </div>
                <div className="relative h-6 flex-1 overflow-visible rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${color}cc, ${color})`,
                      boxShadow: isHovered ? `0 0 10px ${color}66` : "none",
                      opacity: hoveredIdx !== null && !isHovered ? 0.4 : 1,
                    }}
                  />
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900">
                      {item.label}:{" "}
                      <span className="font-bold">
                        {item.value.toLocaleString()}
                        {unit}
                      </span>
                      {item.subLabel ? ` (${item.subLabel})` : ""}
                    </div>
                  )}
                </div>
                <div className="w-12 shrink-0 text-right font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  {item.value.toLocaleString()}
                  {unit}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DonutChart({
  title,
  subtitle,
  data,
  unit = "개",
}: {
  title: string;
  subtitle: string;
  data: ChartDatum[];
  unit?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const radius = 56;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;
  const segments = data.map((item, idx) => {
    const pct = total > 0 ? item.value / total : 0;
    const dashArray = `${pct * circumference} ${circumference}`;
    const dashOffset = -cumulativePct * circumference;
    cumulativePct += pct;
    return {
      ...item,
      pct,
      dashArray,
      dashOffset,
      color: item.color ?? PALETTE[idx % PALETTE.length],
    };
  });

  const hoveredItem = hoveredIdx !== null ? segments[hoveredIdx] : null;

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
          {title}
        </h3>
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          {subtitle}
        </p>
      </div>

      {total === 0 ? (
        <div className="flex h-48 items-center justify-center text-xs text-zinc-400">
          표시할 데이터가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
              {segments.map((seg, idx) => (
                <circle
                  key={seg.label}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={hoveredIdx === idx ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  className="cursor-pointer transition-all duration-200"
                  style={{
                    opacity:
                      hoveredIdx !== null && hoveredIdx !== idx ? 0.45 : 1,
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              {hoveredItem ? (
                <>
                  <span className="max-w-[90px] truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {hoveredItem.label}
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {(hoveredItem.pct * 100).toFixed(1)}%
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    {hoveredItem.value.toLocaleString()}
                    {unit}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                    전체
                  </span>
                  <span className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {total.toLocaleString()}
                    {unit}
                  </span>
                </>
              )}
            </div>
          </div>

          <ul className="w-full max-w-[210px] space-y-1.5 text-xs">
            {segments.map((seg, idx) => (
              <li
                key={seg.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 transition-colors ${
                  hoveredIdx === idx
                    ? "bg-zinc-100 dark:bg-zinc-800"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate text-zinc-700 dark:text-zinc-300">
                    {seg.label}
                  </span>
                </span>
                <span className="ml-2 shrink-0 font-mono text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                  {(seg.pct * 100).toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function VerticalBarChart({
  title,
  subtitle,
  data,
  unit = "개",
}: {
  title: string;
  subtitle: string;
  data: ChartDatum[];
  unit?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
          {title}
        </h3>
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          {subtitle}
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-xs text-zinc-400">
          표시할 데이터가 없습니다.
        </div>
      ) : (
        <div className="flex h-60 items-end justify-between gap-3 border-b border-zinc-100 pt-6 pb-1 dark:border-zinc-800">
          {data.map((item, idx) => {
            const pct = Math.max((item.value / maxVal) * 100, 4);
            const color = item.color ?? PALETTE[idx % PALETTE.length];
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.label}
                className="relative flex h-full flex-1 flex-col items-center justify-end"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {isHovered && (
                  <div className="pointer-events-none absolute -top-7 z-20 whitespace-nowrap rounded-lg bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900">
                    {item.label}: {item.value.toLocaleString()}
                    {unit}
                  </div>
                )}
                <div className="flex w-full max-w-[32px] flex-1 items-end justify-center">
                  <div
                    className="w-full rounded-t-lg transition-all duration-300"
                    style={{
                      height: `${pct}%`,
                      background: `linear-gradient(180deg, ${color}, ${color}cc)`,
                      boxShadow: isHovered ? `0 0 10px ${color}66` : "none",
                      opacity: hoveredIdx !== null && !isHovered ? 0.4 : 1,
                    }}
                  />
                </div>
                <span className="mt-2 truncate text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
