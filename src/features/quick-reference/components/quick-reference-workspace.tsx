"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  referenceCategories,
  syntheticReferenceRecords,
  type QuickReferenceRecord,
} from "@/features/quick-reference/data/reference-fixtures";
import {
  filterReferenceRecords,
  formatReferenceCopy,
  type ReferenceCategoryFilter,
} from "@/features/quick-reference/lib/reference-utils";
import { copyText } from "@/lib/clipboard";

type CopyState = "idle" | "copied" | "error";

function ReferenceCard({ record }: { record: QuickReferenceRecord }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  async function copyReference() {
    try {
      await copyText(formatReferenceCopy(record));
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 2200);
  }

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-panel border border-line bg-surface/90">
      <div className="p-5">
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">{record.code}</span>
              <span className="text-[10px] text-muted" aria-hidden="true">/</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">{record.category}</span>
            </div>
            <h2 className="mt-2 font-display text-lg font-semibold leading-6 text-ink">{record.title}</h2>
          </div>
          <button
            type="button"
            onClick={copyReference}
            className="min-h-11 min-w-[5.5rem] shrink-0 cursor-pointer rounded-control border border-line bg-canvas/55 px-3 text-xs font-semibold text-muted transition-colors hover:border-signal/50 hover:bg-raised hover:text-ink active:bg-signal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy"}
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-muted">{record.description}</p>

        <dl className="mt-4 grid gap-2 border-y border-line py-4">
          {record.details.slice(0, 2).map((detail) => (
            <div key={detail.label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 text-xs leading-5">
              <dt className="font-semibold text-muted">{detail.label}</dt>
              <dd className="min-w-0 text-ink">{detail.value}</dd>
            </div>
          ))}
        </dl>

        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer select-none rounded-control py-2.5 text-sm font-semibold text-ink outline-none transition-colors hover:text-signal focus-visible:ring-2 focus-visible:ring-signal">
            View full reference
          </summary>
          <div className="mt-3 space-y-5 border-t border-line pt-4">
            {record.details.length > 2 ? (
              <dl className="grid gap-2">
                {record.details.slice(2).map((detail) => <div key={detail.label} className="text-xs leading-5"><dt className="font-semibold text-muted">{detail.label}</dt><dd className="mt-0.5 text-ink">{detail.value}</dd></div>)}
              </dl>
            ) : null}
            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Instructions</h3>
              <ol className="mt-3 space-y-2 text-sm leading-6 text-muted">
                {record.instructions.map((instruction, index) => <li key={instruction} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2"><span className="font-mono text-[10px] text-signal">{String(index + 1).padStart(2, "0")}</span><span>{instruction}</span></li>)}
              </ol>
            </div>
            {record.example ? <div className="rounded-control border border-signal/25 bg-signal-soft/45 p-3"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-signal">Example</p><p className="mt-2 break-words text-xs leading-5 text-ink">{record.example}</p></div> : null}
            {record.note ? <p className="rounded-control border border-line bg-canvas/55 p-3 text-xs leading-5 text-muted"><strong className="text-ink">Demo note:</strong> {record.note}</p> : null}
          </div>
        </details>

        <p className="sr-only" aria-live="polite">{copyState === "copied" ? `${record.title} copied to clipboard.` : copyState === "error" ? `${record.title} could not be copied.` : ""}</p>
      </div>
    </article>
  );
}

export function QuickReferenceWorkspace() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ReferenceCategoryFilter>("All");
  const searchRef = useRef<HTMLInputElement>(null);
  const filteredRecords = useMemo(() => filterReferenceRecords(syntheticReferenceRecords, query, category), [category, query]);
  const filtersActive = Boolean(query.trim()) || category !== "All";

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  function clearFilters() {
    setQuery("");
    setCategory("All");
    window.requestAnimationFrame(() => searchRef.current?.focus());
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">Synthetic knowledge workspace</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Quick reference</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Search a fictional internal knowledge base for concise operating checks, example formats, and demonstration procedures.</p>
      </header>

      <section className="rounded-panel border border-line bg-surface/90 p-4 sm:p-5" aria-labelledby="reference-search-heading">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 flex-1">
            <label id="reference-search-heading" htmlFor="reference-search" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Search references</label>
            <div className="relative max-w-2xl">
              <input
                ref={searchRef}
                id="reference-search"
                type="text"
                inputMode="search"
                role="searchbox"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && !event.nativeEvent.isComposing && query) clearSearch();
                }}
                placeholder="Search titles, codes, details, or instructions"
                className="h-11 w-full rounded-control border border-line bg-canvas pl-3 pr-24 text-sm text-ink placeholder:text-muted transition-colors hover:border-signal/50 focus-visible:border-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              />
              {query ? <button type="button" onClick={clearSearch} className="absolute inset-y-1 right-1 cursor-pointer rounded-md px-3 text-xs font-semibold text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal" aria-label="Clear reference search">Clear</button> : null}
            </div>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted" aria-live="polite">{filteredRecords.length} of {syntheticReferenceRecords.length} references</p>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <span id="reference-category-label" className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Category</span>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="reference-category-label">
            {(["All", ...referenceCategories] as const).map((candidate) => (
              <button
                key={candidate}
                type="button"
                aria-pressed={category === candidate}
                onClick={() => setCategory(candidate)}
                className={`min-h-11 cursor-pointer rounded-control border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${category === candidate ? "border-signal/60 bg-signal-soft text-ink" : "border-line bg-canvas/55 text-muted hover:border-signal/40 hover:bg-raised hover:text-ink active:bg-signal-soft"}`}
              >
                {candidate}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filteredRecords.length ? (
        <section aria-label="Quick reference results" className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRecords.map((record) => <ReferenceCard key={record.id} record={record} />)}
        </section>
      ) : (
        <section className="rounded-panel border border-dashed border-line bg-surface/65 px-5 py-12 text-center" aria-labelledby="reference-empty-heading">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">No matches</p>
          <h2 id="reference-empty-heading" className="mt-2 font-display text-xl font-semibold text-ink">No references match these filters</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Try a broader search or return to the complete fictional reference library.</p>
          {filtersActive ? <button type="button" onClick={clearFilters} className="mt-5 min-h-11 cursor-pointer rounded-control border border-signal/60 bg-signal-soft px-4 text-sm font-semibold text-ink transition-colors hover:bg-signal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal">Clear search and filters</button> : null}
        </section>
      )}

    </div>
  );
}
