# UX Contract

## Product context

- Audience: experienced internal operations users and portfolio reviewers evaluating operational product work.
- Primary jobs: review metrics, calculate quotes, prepare reports and invoices, and retrieve operating references.
- Target markets: market-neutral demonstration.
- Active locale: `en-US` for synthetic fixture formatting.
- Accessibility target: WCAG 2.2 AA.

## Business-context sources

| Domain / scope | Authoritative source | Source type | Reviewed date |
|---|---|---|---|
| Product purpose and user needs | `PRODUCT.md` | Product brief | 2026-10-29 |
| Synthetic data boundaries | Feature fixture modules under `src/features/*/data` | Implementation contract | 2026-10-29 |

The application is a local demonstration. It has no authentication, permission, billing, retention, or destructive server lifecycle.

## Visual contract

- Project design context: `DESIGN.md`.
- Runtime token owner: `src/app/globals.css`.
- Tailwind adapter: `tailwind.config.ts`.
- Supported theme: dark only; print previews own their documented light presentation.
- Drift gate: design-token changes update the document, CSS variables, and adapter together.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
|---|---|---|---|---|
| Select/Listbox | Native HTML `select` in calculator and invoice forms | This contract | Native; operating-system popup accepted | Keyboard and form-flow check |
| Date | Native HTML `input[type=date]` in invoice form | This contract | Native; browser locale and calendar accepted | Keyboard and invoice-preview check |
| Form | Feature-owned controlled React forms | Feature calculation modules | Calculator / invoice | Type check and focused browser flow |
| Scrollbar | Global application stylesheet | `DESIGN.md` | Stable gutter geometry where required | Computed style and overflow check |
| Table | Native semantic `table` | Feature components | Read-only responsive overflow | Keyboard, zoom, and narrow viewport |
| Mobile navigation | `AppShell` modal drawer | This contract | Desktop sidebar / mobile drawer | Focus trap, Escape, focus restoration |

## Component behavior

Buttons and links provide default, hover, visible focus, active, and disabled or busy states where applicable. Inputs use visible labels, stable validation space, red focus treatment, and readable placeholders. Search provides an explicit clear action and immediately restores the unfiltered local dataset.

## Dataset navigation

Current datasets are deliberately small, local, and bounded. Tables use semantic markup and horizontal overflow at narrow widths. Search and filters are transient because the application has no remote dataset or shareable server query state. Empty results explain the active constraint and provide a clear reset action.

## Flow ledger

| Operation | Trigger | Pending | Success destination | Success feedback | Failure recovery | Focus outcome |
|---|---|---|---|---|---|---|
| Recalculate quote | Field change or calculate action | Button busy/disabled if needed | Stay in calculator | Updated result panel | Inline field correction | Remain in workflow |
| Export report or invoice | Export PDF button | Stable-size busy label where asynchronous | Stay on page | Browser download | Preserve current preview for retry | Return to trigger |
| Search references | Local input | None | Stay on page | Result count updates | Clear search and filters | Clear returns focus to input |
| Open mobile navigation | Menu button | None | Drawer | Current route indicated | Escape or backdrop closes | Focus restored to menu button |

## Navigation and responsive behavior

- Desktop uses the persistent sidebar; mobile uses the app-owned modal drawer.
- The drawer traps focus, closes on Escape or navigation, prevents background scrolling, and restores focus to its trigger.
- Route content uses a shared maximum width. Tables, charts, and document previews own horizontal overflow.
- Sticky UI must not obscure keyboard focus.

## Overlays and feedback

The navigation drawer is the only current application overlay. It sits above sticky navigation and below no other application layer. The application does not use browser alert, confirm, or prompt dialogs.

## Validation

Forms use controlled React state and inline validation. Sensitive values are not collected. Duplicate export or calculation actions must remain disabled while pending, and pending labels must not change button geometry.

## Verification

- Static: `./node_modules/.bin/tsc --noEmit`.
- Runtime: desktop and narrow viewport checks for home, dashboards, calculator, reports, invoices, and quick reference.
- Accessibility: keyboard focus, drawer focus trap and restoration, semantic tables, readable contrast, reduced motion, and 200% zoom.
