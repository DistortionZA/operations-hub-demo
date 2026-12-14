"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  decorationPositions,
  demoPricing,
  demoProducts,
  type DecorationMethod,
  type DecorationPosition,
} from "@/features/quote-calculator/data/quote-fixtures";
import {
  calculateDemoQuote,
  formatMoney,
  formatQuoteSummary,
} from "@/features/quote-calculator/lib/quote-pricing";
import { copyText } from "@/lib/clipboard";

const fieldClass = "h-11 w-full rounded-control border border-line bg-canvas px-3 text-sm text-ink transition-colors hover:border-signal/50 focus-visible:border-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal disabled:cursor-not-allowed disabled:opacity-50";

function BreakdownRow({ label, value, emphasis = false, tone }: { label: string; value: string; emphasis?: boolean; tone?: "discount" | "total" }) {
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-line py-2.5 last:border-0 ${emphasis ? "font-semibold" : ""}`}>
      <dt className="text-muted">{label}</dt>
      <dd className={`whitespace-nowrap text-right tabular-nums ${tone === "discount" ? "text-success" : tone === "total" ? "text-signal" : "text-ink"}`}>{value}</dd>
    </div>
  );
}

export function QuoteCalculator() {
  const [productId, setProductId] = useState(demoProducts[0].id);
  const [quantityInput, setQuantityInput] = useState("24");
  const [decorationMethod, setDecorationMethod] = useState<DecorationMethod>("screen-print");
  const [detailCountInput, setDetailCountInput] = useState("2");
  const [position, setPosition] = useState<DecorationPosition>("front");
  const [includeSetupFee, setIncludeSetupFee] = useState(true);
  const [includeDeliveryCharge, setIncludeDeliveryCharge] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const copyTimerRef = useRef<number | null>(null);

  const product = demoProducts.find((candidate) => candidate.id === productId) ?? demoProducts[0];
  const quantity = Number(quantityInput);
  const detailCount = Number(detailCountInput);
  const maximumDetailCount = decorationMethod === "screen-print" ? demoPricing.maximumPrintColours : demoPricing.maximumEmbroideryDesigns;
  const quantityError = !quantityInput.trim()
    ? "Enter a quantity."
    : !Number.isInteger(quantity) || quantity < 1 || quantity > demoPricing.maximumQuantity
      ? `Use a whole number from 1 to ${demoPricing.maximumQuantity}.`
      : null;
  const detailCountError = !detailCountInput.trim()
    ? `Enter the number of ${decorationMethod === "screen-print" ? "print colours" : "embroidery designs"}.`
    : !Number.isInteger(detailCount) || detailCount < 1 || detailCount > maximumDetailCount
      ? `Use a whole number from 1 to ${maximumDetailCount}.`
      : null;
  const valid = !quantityError && !detailCountError;

  const quoteInput = useMemo(() => valid ? {
    product,
    quantity,
    decorationMethod,
    detailCount,
    position,
    includeSetupFee,
    includeDeliveryCharge,
  } : null, [decorationMethod, detailCount, includeDeliveryCharge, includeSetupFee, position, product, quantity, valid]);

  const calculation = useMemo(() => quoteInput ? calculateDemoQuote(quoteInput) : null, [quoteInput]);
  const quoteSummary = useMemo(() => quoteInput && calculation ? formatQuoteSummary(quoteInput, calculation) : "Complete the valid quote inputs to generate a copyable summary.", [calculation, quoteInput]);
  const positionLabel = decorationPositions.find((candidate) => candidate.value === position)?.label ?? "Front";

  useEffect(() => () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
  }, []);

  function changeDecorationMethod(method: DecorationMethod) {
    setDecorationMethod(method);
    const nextMaximum = method === "screen-print" ? demoPricing.maximumPrintColours : demoPricing.maximumEmbroideryDesigns;
    const currentCount = Number(detailCountInput);
    if (!Number.isInteger(currentCount) || currentCount < 1) setDetailCountInput("1");
    else if (currentCount > nextMaximum) setDetailCountInput(String(nextMaximum));
  }

  async function copyQuote() {
    if (!calculation) return;
    try {
      await copyText(quoteSummary);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState("idle"), 2400);
  }

  function resetCalculator() {
    setProductId(demoProducts[0].id);
    setQuantityInput("24");
    setDecorationMethod("screen-print");
    setDetailCountInput("2");
    setPosition("front");
    setIncludeSetupFee(true);
    setIncludeDeliveryCharge(false);
    setCopyState("idle");
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">Synthetic pricing workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Demo quote calculator</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Build a fictional decorated-product quote using local catalogue values and a deliberately simple formula. This is not commercial pricing.
            </p>
          </div>
          <button
            type="button"
            onClick={resetCalculator}
            className="min-h-11 cursor-pointer rounded-control border border-line px-4 text-sm font-semibold text-muted transition-colors hover:border-signal/50 hover:bg-raised hover:text-ink active:bg-signal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            Reset quote
          </button>
        </div>
      </header>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)] lg:items-start">
        <form noValidate onSubmit={(event) => event.preventDefault()} className="grid min-w-0 gap-4">
          <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="quote-details-heading">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Quote input</p>
                <h2 id="quote-details-heading" className="mt-1 font-display text-lg font-semibold text-ink">Product and quantity</h2>
              </div>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">Demo catalogue · synthetic USD</p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
              <label className="grid gap-2 text-xs font-medium text-muted">
                Product
                <select value={productId} onChange={(event) => setProductId(event.target.value)} className={fieldClass}>
                  {demoProducts.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>{candidate.name} · {formatMoney(candidate.baseUnitPrice)}</option>
                  ))}
                </select>
                <span className="font-normal leading-5 text-muted">{product.category} · fictional base price per unit</span>
              </label>

              <label className="grid content-start gap-2 text-xs font-medium text-muted">
                Quantity
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={demoPricing.maximumQuantity}
                  step={1}
                  value={quantityInput}
                  onChange={(event) => setQuantityInput(event.target.value)}
                  aria-invalid={Boolean(quantityError)}
                  aria-describedby={quantityError ? "quantity-error" : "quantity-help"}
                  className={fieldClass}
                />
                {quantityError ? <span id="quantity-error" className="font-normal leading-5 text-negative">{quantityError}</span> : <span id="quantity-help" className="font-normal leading-5 text-muted">1–{demoPricing.maximumQuantity} units</span>}
              </label>
            </div>
          </section>

          <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="decoration-heading">
            <div className="border-b border-line pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Decoration</p>
              <h2 id="decoration-heading" className="mt-1 font-display text-lg font-semibold text-ink">Method and placement</h2>
            </div>

            <fieldset className="mt-5">
              <legend className="text-xs font-medium text-muted">Decoration method</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {([
                  ["screen-print", "Screen Print", "Base plus a per-colour amount"],
                  ["embroidery", "Embroidery", "Base plus a per-design amount"],
                ] as const).map(([value, label, description]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={decorationMethod === value}
                    onClick={() => changeDecorationMethod(value)}
                    className={`min-h-16 cursor-pointer rounded-control border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${decorationMethod === value ? "border-signal/60 bg-signal-soft" : "border-line bg-canvas/55 hover:border-signal/40 hover:bg-raised"}`}
                  >
                    <span className="block text-sm font-semibold text-ink">{label}</span>
                    <span className="mt-1 block text-xs leading-5 text-muted">{description}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid gap-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
              <label className="grid content-start gap-2 text-xs font-medium text-muted">
                {decorationMethod === "screen-print" ? "Print colours" : "Embroidery designs"}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maximumDetailCount}
                  step={1}
                  value={detailCountInput}
                  onChange={(event) => setDetailCountInput(event.target.value)}
                  aria-invalid={Boolean(detailCountError)}
                  aria-describedby={detailCountError ? "detail-count-error" : "detail-count-help"}
                  className={fieldClass}
                />
                {detailCountError ? <span id="detail-count-error" className="font-normal leading-5 text-negative">{detailCountError}</span> : <span id="detail-count-help" className="font-normal leading-5 text-muted">1–{maximumDetailCount}</span>}
              </label>

              <fieldset>
                <legend className="text-xs font-medium text-muted">Position</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {decorationPositions.map((candidate) => (
                    <button
                      key={candidate.value}
                      type="button"
                      aria-pressed={position === candidate.value}
                      onClick={() => setPosition(candidate.value)}
                      className={`min-h-11 cursor-pointer rounded-control border px-3 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal ${position === candidate.value ? "border-signal/60 bg-signal-soft text-ink" : "border-line bg-canvas/55 text-muted hover:border-signal/40 hover:bg-raised hover:text-ink"}`}
                    >
                      <span className="block">{candidate.label}</span>
                      <span className="mt-0.5 block font-normal text-muted">{candidate.surchargePerUnit ? `+${formatMoney(candidate.surchargePerUnit)} / unit` : "No surcharge"}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </section>

          <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="charges-heading">
            <div className="border-b border-line pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Optional charges</p>
              <h2 id="charges-heading" className="mt-1 font-display text-lg font-semibold text-ink">Setup and delivery</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex min-h-16 cursor-pointer items-start gap-3 rounded-control border border-line bg-canvas/55 p-3 transition-colors hover:border-signal/40 hover:bg-raised">
                <input type="checkbox" checked={includeSetupFee} onChange={(event) => setIncludeSetupFee(event.target.checked)} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-signal" />
                <span><span className="block text-sm font-semibold text-ink">Include setup fee</span><span className="mt-1 block text-xs text-muted">Flat {formatMoney(demoPricing.setupFee)}</span></span>
              </label>
              <label className="flex min-h-16 cursor-pointer items-start gap-3 rounded-control border border-line bg-canvas/55 p-3 transition-colors hover:border-signal/40 hover:bg-raised">
                <input type="checkbox" checked={includeDeliveryCharge} onChange={(event) => setIncludeDeliveryCharge(event.target.checked)} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-signal" />
                <span><span className="block text-sm font-semibold text-ink">Include delivery</span><span className="mt-1 block text-xs text-muted">Flat {formatMoney(demoPricing.deliveryCharge)}</span></span>
              </label>
            </div>
          </section>

          <section className="rounded-panel border border-dashed border-line bg-surface/55 p-5" aria-labelledby="formula-heading">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">Transparent assumptions</p>
            <h2 id="formula-heading" className="mt-1 font-display text-lg font-semibold text-ink">How this demo prices a quote</h2>
            <ol className="mt-4 grid gap-3 text-sm leading-6 text-muted sm:grid-cols-2">
              <li><strong className="text-ink">1. Unit cost:</strong> product base + decoration base + colour/design amount + position surcharge.</li>
              <li><strong className="text-ink">2. Volume adjustment:</strong> a fictional 5% reduction applies at 50 units or more.</li>
              <li><strong className="text-ink">3. Subtotal:</strong> rounded unit price × valid quantity.</li>
              <li><strong className="text-ink">4. Total:</strong> subtotal + selected flat setup and delivery charges.</li>
            </ol>
            <p className="mt-4 text-xs leading-5 text-muted">All money values are synthetic USD and rounded to the nearest cent. No tax is included.</p>
          </section>
        </form>

        <aside className="min-w-0 lg:sticky lg:top-6">
          <div className="grid gap-4">
            <section className="overflow-hidden rounded-panel border border-signal/30 bg-surface/95" aria-labelledby="quote-result-heading">
              <div className="border-b border-line bg-signal-soft/70 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">Live quote</p>
                <h2 id="quote-result-heading" className="mt-1 font-display text-lg font-semibold text-ink">{product.name}</h2>
                <p className="mt-1 text-xs text-muted">{positionLabel} · {decorationMethod === "screen-print" ? "Screen Print" : "Embroidery"}</p>
              </div>

              {calculation ? (
                <div className="p-5">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted">Unit price</p>
                      <p className="mt-1 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">{formatMoney(calculation.unitPrice)}</p>
                    </div>
                    <div className="sm:text-right lg:text-left xl:text-right">
                      <p className="text-xs text-muted">Quote total</p>
                      <p className="mt-1 font-display text-3xl font-semibold tracking-[-0.03em] text-signal">{formatMoney(calculation.total)}</p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-line pt-4">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Per-unit calculation</p>
                    <dl className="text-sm">
                      <BreakdownRow label="Product base" value={formatMoney(calculation.productBasePerUnit)} />
                      <BreakdownRow label={decorationMethod === "screen-print" ? "Print base" : "Embroidery base"} value={formatMoney(calculation.decorationBasePerUnit)} />
                      <BreakdownRow label={`${detailCount} ${decorationMethod === "screen-print" ? "colour" : "design"}${detailCount === 1 ? "" : "s"}`} value={formatMoney(calculation.decorationDetailPerUnit)} />
                      <BreakdownRow label={`${positionLabel} position`} value={formatMoney(calculation.positionSurchargePerUnit)} />
                      {calculation.volumeDiscountPerUnit > 0 ? <BreakdownRow label="Demo volume adjustment" value={`−${formatMoney(calculation.volumeDiscountPerUnit)}`} tone="discount" /> : null}
                      <BreakdownRow label="Unit price" value={formatMoney(calculation.unitPrice)} emphasis />
                    </dl>
                  </div>

                  <div className="mt-5 border-t border-line pt-4">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Quote totals</p>
                    <dl className="text-sm">
                      <BreakdownRow label={`${quantity} units subtotal`} value={formatMoney(calculation.merchandiseSubtotal)} />
                      <BreakdownRow label="Setup fee" value={formatMoney(calculation.setupFee)} />
                      <BreakdownRow label="Delivery charge" value={formatMoney(calculation.deliveryCharge)} />
                      <BreakdownRow label="Total" value={formatMoney(calculation.total)} emphasis tone="total" />
                    </dl>
                  </div>
                </div>
              ) : (
                <div className="p-5">
                  <div className="rounded-control border border-dashed border-line px-4 py-8 text-center">
                    <p className="text-sm font-semibold text-ink">Quote paused</p>
                    <p className="mt-2 text-xs leading-5 text-muted">Correct the highlighted quantity or decoration count to resume live pricing.</p>
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="copy-summary-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Portable output</p>
                  <h2 id="copy-summary-heading" className="mt-1 font-display text-base font-semibold text-ink">Quote summary</h2>
                </div>
                <button
                  type="button"
                  disabled={!calculation}
                  onClick={copyQuote}
                  className="min-h-11 cursor-pointer rounded-control bg-signal px-4 text-sm font-semibold text-canvas transition-colors hover:bg-white active:bg-signal disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  {copyState === "copied" ? "Copied" : "Copy summary"}
                </button>
              </div>
              <textarea
                readOnly
                value={quoteSummary}
                rows={9}
                aria-label="Current quote summary"
                onFocus={(event) => event.currentTarget.select()}
                className="mt-4 w-full resize-none rounded-control border border-line bg-canvas p-3 font-mono text-[11px] leading-5 text-muted focus-visible:border-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              />
              <p className={`mt-2 min-h-5 text-xs ${copyState === "error" ? "text-negative" : copyState === "copied" ? "text-success" : "text-muted"}`} role="status" aria-live="polite">
                {copyState === "copied" ? "Quote summary copied to the clipboard." : copyState === "error" ? "Clipboard access was unavailable. Select and copy the summary manually." : "The summary always reflects the current valid quote."}
              </p>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}

