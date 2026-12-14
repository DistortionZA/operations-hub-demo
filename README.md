# Operations Hub | Portfolio Demo

A standalone portfolio demonstration of a custom operations management platform. The application combines interactive dashboards, transparent business calculations, document workflows, and a searchable reference workspace in a responsive Next.js interface.

All companies, customers, products, prices, locations, procedures, and documents are fictional, and the project has no connection to production systems. The Sales Dashboard uses anonymised totals from two annual exports: team member names are replaced with neutral labels, while company totals stay unchanged.

## Technology

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- Local TypeScript fixtures and derived metrics
- Dependency-free, client-side PDF generation
- Node.js built-in test runner for focused pure-logic tests

The interface uses system fonts and local assets. It does not require a database, authentication, API routes, environment variables, analytics services, or other external integrations.

## Modules

- **Sales Dashboard** — 2025 and 2026 monthly company KPIs, monthly and YTD targets, profit, year-on-year comparisons, and anonymised team member views, derived from two sales exports.
- **Website Analytics** — 7-, 30-, and 60-day traffic views with period comparisons, acquisition channels, fictional locations, and top pages. “Active user-days” accurately describes the sum of daily active-user counts.
- **Quote Calculator** — a fictional eight-product catalogue with decoration options, quantity pricing, optional fees, validation, a transparent cost breakdown, and copyable quote summary.
- **Performance Reporting** — selected-month report previews from a local weekly model, with print and local PDF export.
- **Commercial Invoices** — fictional sender, recipient, and product records; editable line items; validation; live totals; print preview; and multi-page PDF export.
- **Quick Reference** — searchable and category-filtered fictional operating guidance with expandable details and copy actions.

## Local development

Requirements:

- Node.js 22.x (also declared in `.nvmrc` and `package.json`)
- npm 10.x; the repository declares npm 10.9.8

Install the exact locked dependency graph and start the development server:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

Focused pure-logic tests are defined with Node’s built-in test runner:

```bash
npm test
```

Rebuild the anonymised sales fixture from the two exports:

```bash
node scripts/build-sales-data.mjs ../sales-dashboard-demo-data-2024-2025.json ../sales-dashboard-demo-data-2025-2026.json
```

The script replaces every team member name with a neutral label before it writes `src/features/sales-dashboard/data/sales-dashboard-data.ts`.

## Synthetic-data architecture

Each feature owns its local fixture data and pure calculation helpers. Displayed totals, rates, comparisons, chart points, invoice totals, and report values are derived from those fixtures rather than duplicated as presentation constants. There are no network data requests or runtime secrets.

The global “Portfolio Demo · Synthetic Data” indicator establishes the application context. Exported reports and invoices repeat a concise synthetic-data disclaimer because those files can be viewed independently of the application shell.

## PDF and print output

Performance reports and commercial invoices are generated entirely in the browser. Shared PDF primitives handle text escaping, conservative character normalization, byte-based object offsets, cross-reference tables, and document assembly. Invoice exports wrap descriptions, grow line rows, and paginate when necessary. Blob download URLs are revoked after a delay to avoid interrupting browser downloads.

Print styles remove application navigation and editing controls from layout, then present only the light report or invoice document. No document is sent to a server.

## Live demo

Open the hosted demo: <https://distortionza.github.io/operations-hub-demo/>

The build is fully static. `.github/workflows/deploy-pages.yml` runs `npm run build` with `GITHUB_PAGES=true`, which turns on `output: "export"` and the `/operations-hub-demo` base path in `next.config.ts`, then publishes `out/` to GitHub Pages on every push to `main`.

## Vercel deployment

The repository is also ready for a standard Vercel Next.js deployment:

1. Import the repository.
2. Allow Vercel to detect Next.js and npm from `package.json` and `package-lock.json`.
3. Use Node.js 22.x.
4. Deploy without environment variables or external service configuration.

The project intentionally does not declare a canonical domain. Add deployment-specific canonical and absolute social-image URLs only after a permanent public domain is known.

## Production separation

This is an original, isolated demonstration. It contains no production data, customer or employee records, credentials, identifiers, proprietary pricing engines, operational rules, backend connections, or production branding. Generic interface patterns inform the presentation, but all implementation, copy, fixtures, and assets in this repository are portfolio-specific.

See [DESIGN.md](./DESIGN.md) for the visual and interaction conventions.
