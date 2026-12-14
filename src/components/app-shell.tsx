"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DemoIndicator } from "@/components/demo-indicator";
import { Icon } from "@/components/icon";
import { navigationItems } from "@/config/navigation";

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="group flex min-w-0 items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
    >
      <span className="relative grid size-9 shrink-0 place-items-center rounded-control bg-signal-solid text-[10px] font-bold tracking-[-0.03em] text-ink">
        OH
        <span className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-surface bg-ink" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-sm font-semibold tracking-wide text-ink group-hover:text-white">
          Operations Hub
        </span>
        <span className="block text-[11px] text-muted">
          Operations console
        </span>
      </span>
    </Link>
  );
}

function Navigation({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const items = [
    { label: "Overview", href: "/", icon: "home" as const },
    ...navigationItems,
  ];

  return (
    <nav aria-label="Primary navigation" className="space-y-1">
      {items.map((item) => {
        const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={current ? "page" : undefined}
            className={`group flex min-h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
              current
                ? "bg-signal-soft text-ink"
                : "text-muted hover:bg-raised/70 hover:text-ink active:bg-raised"
            }`}
          >
            <Icon name={item.icon} className={current ? "size-5 text-signal" : "size-5"} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      const drawer = drawerRef.current;
      if (!drawer) return;

      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      triggerRef.current?.focus();
    };
  }, [mobileOpen]);

  return (
    <div className="app-shell min-h-screen bg-canvas text-ink md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[70] -translate-y-20 rounded-control bg-signal px-4 py-2 text-sm font-semibold text-canvas transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <aside className="app-sidebar hidden border-r border-line bg-surface md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <div className="border-b border-line px-5 py-5">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-xs font-medium text-muted">
            Workspace
          </p>
          <Navigation pathname={pathname} />
        </div>
        <div className="border-t border-line p-4">
          <DemoIndicator compact />
          <p className="mt-3 text-xs leading-5 text-muted">
            Local demonstration. No production systems connected.
          </p>
        </div>
      </aside>

      <div className="app-content min-w-0">
        <header className="app-mobile-header sticky top-0 z-30 border-b border-line bg-surface px-4 py-3 md:hidden">
          <div className="flex items-center justify-between gap-3">
            <Brand />
            <button
              ref={triggerRef}
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen(true)}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-control border border-line text-muted transition-colors hover:border-signal/60 hover:bg-raised hover:text-ink active:bg-signal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              <Icon name="menu" className="size-5" />
            </button>
          </div>
          <div className="mt-3">
            <DemoIndicator compact />
          </div>
        </header>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label="Close navigation backdrop"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 cursor-pointer bg-black/70 backdrop-blur-sm"
            />
            <div
              ref={drawerRef}
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="absolute inset-y-0 left-0 flex w-[min(88vw,22rem)] flex-col border-r border-line bg-surface shadow-panel"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <Brand onNavigate={() => setMobileOpen(false)} />
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobileOpen(false)}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-control text-muted transition-colors hover:bg-raised hover:text-ink active:bg-signal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                >
                  <Icon name="close" className="size-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-5">
                  <p className="mb-2 px-3 text-xs font-medium text-muted">
                  Workspace
                </p>
                <Navigation pathname={pathname} onNavigate={() => setMobileOpen(false)} />
              </div>
              <div className="border-t border-line p-4">
                <DemoIndicator compact />
                <p className="mt-3 text-xs leading-5 text-muted">
                  Local demonstration. No production systems connected.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <main id="main-content" tabIndex={-1} className="app-main min-w-0 px-4 py-5 outline-none sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto w-full max-w-[80rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}

