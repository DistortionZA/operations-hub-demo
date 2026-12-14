import Link from "next/link";

import { Icon } from "@/components/icon";
import { navigationItems } from "@/config/navigation";

const modulePresentation = {
  "/sales": { title: "Sales Dashboard", capability: "Derived monthly metrics" },
  "/analytics": { title: "Website Analytics", capability: "Interactive traffic trends" },
  "/calculator": { title: "Quote Calculator", capability: "Live business calculations" },
  "/reports": { title: "Performance Reporting", capability: "Client-side PDF export" },
  "/invoices": { title: "Commercial Invoices", capability: "Validated document workflow" },
  "/quick-reference": { title: "Quick Reference", capability: "Searchable knowledge base" },
} as const;

const implementationHighlights = [
  {
    label: "Application foundation",
    detail: "Next.js App Router, React and TypeScript with a reusable responsive shell.",
  },
  {
    label: "Data and visualisation",
    detail: "Local data models, derived metrics and interactive dashboard visualisations.",
  },
  {
    label: "Business workflows",
    detail: "Transparent calculations, input validation and immediate interface feedback.",
  },
  {
    label: "Document output",
    detail: "Print-ready previews and client-side PDF generation without server processing.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-7">
      <header className="border-b border-line pb-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] text-ink">
              Operations overview
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Review dashboards, calculations, reports, invoices, and operating references from one workspace.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/sales"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-signal-solid px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#c73730] active:bg-[#9f2621] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
              Open sales
            <Icon name="arrow" className="size-4" />
          </Link>
          <Link
            href="#modules"
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-muted hover:bg-raised active:bg-signal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
              View all modules
          </Link>
        </div>
        </div>
      </header>

      <section id="modules" aria-labelledby="modules-heading" className="scroll-mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="modules-heading"
              className="font-display text-xl font-semibold tracking-tight text-ink"
            >
              Modules
            </h2>
          </div>
          <p className="text-xs text-muted">6 available</p>
        </div>

        <div className="mt-3 overflow-hidden rounded-panel border border-line bg-surface">
          {navigationItems.map((item) => {
            const presentation = modulePresentation[item.href as keyof typeof modulePresentation];

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group grid min-h-16 grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-line px-4 py-3 transition-colors last:border-b-0 hover:bg-raised active:bg-signal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal sm:grid-cols-[2.25rem_minmax(11rem,0.7fr)_minmax(12rem,1fr)_auto]"
              >
                  <span className="grid size-9 place-items-center rounded-control border border-line bg-canvas text-muted transition-colors group-hover:border-signal/50 group-hover:text-signal">
                    <Icon name={item.icon} className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">{presentation.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted sm:hidden">{presentation.capability}</span>
                  </span>
                  <span className="hidden truncate text-sm text-muted sm:block">
                    {item.description}
                  </span>
                  <Icon
                    name="arrow"
                    className="size-4 shrink-0 text-muted transition-colors group-hover:text-signal"
                  />
              </Link>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="implementation-heading"
        className="border-t border-line pt-6"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-10">
          <div>
            <h2
              id="implementation-heading"
              className="font-display text-xl font-semibold tracking-tight text-ink"
            >
              Implementation
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              The demo runs on local fixture data and does not connect to production systems or
              external data services. Sales totals come from anonymised exports.
            </p>
          </div>

          <dl className="divide-y divide-line border-y border-line">
            {implementationHighlights.map((highlight) => (
              <div key={highlight.label} className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                <dt className="text-sm font-semibold text-ink">{highlight.label}</dt>
                <dd className="text-sm leading-6 text-muted">{highlight.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
