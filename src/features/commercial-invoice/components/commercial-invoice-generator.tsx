"use client";

import { useMemo, useRef, useState } from "react";
import {
  createDemoInvoiceDate,
  createDemoInvoiceReference,
  demoInvoiceProducts,
  demoRecipients,
  demoSenders,
  type InvoiceParty,
} from "@/features/commercial-invoice/data/invoice-fixtures";
import { createCommercialInvoicePdf } from "@/features/commercial-invoice/lib/commercial-invoice-pdf";
import {
  calculateInvoice,
  formatInvoiceDate,
  formatUsd,
  validateInvoice,
  type InvoiceDraft,
  type InvoiceLineDraft,
} from "@/features/commercial-invoice/lib/invoice-calculations";
import { downloadBlob } from "@/lib/browser-download";

const fieldClass = "h-11 w-full rounded-control border border-line bg-canvas px-3 text-sm text-ink transition-colors hover:border-signal/50 focus-visible:border-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal";
const maximumLines = 8;

function createLine(id: number, productIndex?: number): InvoiceLineDraft {
  const product = productIndex === undefined ? undefined : demoInvoiceProducts[productIndex];
  return {
    id: `demo-line-${id}`,
    productId: product?.id ?? "",
    description: product?.description ?? "",
    quantity: product ? "1" : "",
    unitPrice: product ? product.unitPrice.toFixed(2) : "",
  };
}

function createDefaultDraft(): InvoiceDraft {
  const date = createDemoInvoiceDate();
  return {
    reference: createDemoInvoiceReference(date),
    date,
    senderId: demoSenders[0].id,
    recipientId: demoRecipients[0].id,
    lines: [createLine(1, 0), createLine(2, 3)],
    includeShipping: true,
    shipping: "24.00",
  };
}

function AddressBlock({ label, party }: { label: string; party?: InvoiceParty }) {
  return (
    <section>
      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-bold text-slate-950">{party?.name ?? "Not selected"}</p>
      {party ? <div className="mt-1 text-[11px] leading-5 text-slate-600"><p>{party.contact}</p>{party.addressLines.map((row) => <p key={row}>{row}</p>)}<p className="break-all text-slate-500">{party.email}</p></div> : null}
    </section>
  );
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? <span id={id} className="text-xs leading-5 text-negative">{children}</span> : null;
}

export function CommercialInvoiceGenerator() {
  const [draft, setDraft] = useState<InvoiceDraft>(createDefaultDraft);
  const [attemptedAction, setAttemptedAction] = useState(false);
  const [nextLineId, setNextLineId] = useState(3);
  const editorRef = useRef<HTMLDivElement>(null);
  const errors = useMemo(() => validateInvoice(draft), [draft]);
  const invoice = useMemo(() => calculateInvoice(draft, demoSenders, demoRecipients, demoInvoiceProducts), [draft]);
  const visibleErrors = attemptedAction ? errors : {};

  function updateDraft<K extends keyof InvoiceDraft>(field: K, value: InvoiceDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function updateLine(id: string, changes: Partial<InvoiceLineDraft>) {
    setDraft((current) => ({ ...current, lines: current.lines.map((line) => line.id === id ? { ...line, ...changes } : line) }));
  }

  function selectProduct(line: InvoiceLineDraft, productId: string) {
    const product = demoInvoiceProducts.find((candidate) => candidate.id === productId);
    updateLine(line.id, {
      productId,
      description: product?.description ?? "",
      unitPrice: product ? product.unitPrice.toFixed(2) : "",
    });
  }

  function addLine() {
    if (draft.lines.length >= maximumLines) return;
    setDraft((current) => ({ ...current, lines: [...current.lines, createLine(nextLineId)] }));
    setNextLineId((current) => current + 1);
  }

  function removeLine(id: string) {
    if (draft.lines.length <= 1) return;
    setDraft((current) => ({ ...current, lines: current.lines.filter((line) => line.id !== id) }));
  }

  function prepareDocument() {
    setAttemptedAction(true);
    if (Object.keys(errors).length === 0) return true;
    window.requestAnimationFrame(() => editorRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
    return false;
  }

  function exportPdf() {
    if (!prepareDocument()) return;
    downloadBlob(
      createCommercialInvoicePdf(invoice),
      `demo-commercial-invoice-${draft.reference.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "draft"}.pdf`,
    );
  }

  function printInvoice() {
    if (prepareDocument()) window.print();
  }

  function resetDemo() {
    setDraft(createDefaultDraft());
    setAttemptedAction(false);
    setNextLineId(3);
  }

  return (
    <div className="space-y-6">
      <header className="invoice-workspace-controls border-b border-line pb-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">Synthetic document workspace</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Commercial invoice generator</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Create a fictional USD invoice from local demo companies and products. No document is stored or sent anywhere.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:flex">
            <button type="button" onClick={resetDemo} className="min-h-11 cursor-pointer rounded-control border border-line px-3 text-sm font-semibold text-muted transition-colors hover:border-signal/50 hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal">Reset invoice</button>
            <button type="button" onClick={printInvoice} className="min-h-11 cursor-pointer rounded-control border border-line px-3 text-sm font-semibold text-muted transition-colors hover:border-signal/50 hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal">Print</button>
          <button type="button" onClick={exportPdf} className="min-h-10 cursor-pointer rounded-control bg-signal-solid px-3 text-sm font-semibold text-ink transition-colors hover:bg-[#c73730] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal">Export PDF</button>
          </div>
        </div>
      </header>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)] xl:items-start">
        <div ref={editorRef} className="invoice-editor min-w-0 space-y-4">
          {attemptedAction && Object.keys(errors).length > 0 ? <div role="alert" className="rounded-control border border-negative/40 bg-negative/10 px-4 py-3 text-sm text-ink"><strong>Invoice needs attention.</strong><span className="ml-1 text-muted">Correct the highlighted fields before printing or exporting.</span></div> : null}

          <form noValidate onSubmit={(event) => event.preventDefault()} className="space-y-4">
            <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="invoice-details-heading">
              <div className="border-b border-line pb-4"><p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Document setup</p><h2 id="invoice-details-heading" className="mt-1 font-display text-lg font-semibold text-ink">Invoice details</h2></div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-xs font-medium text-muted">Invoice reference<input value={draft.reference} onChange={(event) => updateDraft("reference", event.target.value)} aria-invalid={Boolean(visibleErrors.reference)} aria-describedby={visibleErrors.reference ? "invoice-reference-error" : undefined} className={fieldClass} /><ErrorText id="invoice-reference-error">{visibleErrors.reference}</ErrorText></label>
                <label className="grid gap-2 text-xs font-medium text-muted">Invoice date<input type="date" value={draft.date} onChange={(event) => updateDraft("date", event.target.value)} aria-invalid={Boolean(visibleErrors.date)} aria-describedby={visibleErrors.date ? "invoice-date-error" : undefined} className={fieldClass} /><ErrorText id="invoice-date-error">{visibleErrors.date}</ErrorText></label>
                <label className="grid gap-2 text-xs font-medium text-muted">Sender company<select value={draft.senderId} onChange={(event) => updateDraft("senderId", event.target.value)} aria-invalid={Boolean(visibleErrors.senderId)} aria-describedby={visibleErrors.senderId ? "invoice-sender-error" : undefined} className={fieldClass}><option value="">Select a fictional sender</option>{demoSenders.map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}</select><ErrorText id="invoice-sender-error">{visibleErrors.senderId}</ErrorText></label>
                <label className="grid gap-2 text-xs font-medium text-muted">Recipient / customer<select value={draft.recipientId} onChange={(event) => updateDraft("recipientId", event.target.value)} aria-invalid={Boolean(visibleErrors.recipientId)} aria-describedby={visibleErrors.recipientId ? "invoice-recipient-error" : undefined} className={fieldClass}><option value="">Select a fictional recipient</option>{demoRecipients.map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}</select><ErrorText id="invoice-recipient-error">{visibleErrors.recipientId}</ErrorText></label>
              </div>
            </section>

            <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="line-items-heading">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                <div><p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Invoice contents</p><h2 id="line-items-heading" className="mt-1 font-display text-lg font-semibold text-ink">Line items</h2></div>
                <button type="button" onClick={addLine} disabled={draft.lines.length >= maximumLines} className="min-h-11 cursor-pointer rounded-control border border-signal/55 bg-signal-soft px-4 text-sm font-semibold text-ink transition-colors hover:bg-signal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal disabled:cursor-not-allowed disabled:opacity-50">{draft.lines.length >= maximumLines ? "8 item limit" : "+ Add item"}</button>
              </div>
              <div className="mt-4 space-y-3">
                {draft.lines.map((line, index) => {
                  const prefix = `line-${line.id}`;
                  const calculatedLine = invoice.lines.find((candidate) => candidate.id === line.id);
                  return <fieldset key={line.id} className="rounded-control border border-line bg-canvas/55 p-4"><legend className="sr-only">Invoice item {index + 1}</legend>
                    <div className="mb-4 flex items-center justify-between gap-3"><span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Item {String(index + 1).padStart(2, "0")}</span><button type="button" onClick={() => removeLine(line.id)} disabled={draft.lines.length === 1} className="min-h-9 cursor-pointer rounded-md px-3 text-xs font-semibold text-muted transition-colors hover:bg-negative/10 hover:text-negative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal disabled:cursor-not-allowed disabled:opacity-30" aria-label={`Remove item ${index + 1}`}>Remove</button></div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="grid gap-2 text-xs font-medium text-muted sm:col-span-2">Product<select value={line.productId} onChange={(event) => selectProduct(line, event.target.value)} aria-invalid={Boolean(visibleErrors[`${prefix}-product`])} aria-describedby={visibleErrors[`${prefix}-product`] ? `${prefix}-product-error` : undefined} className={fieldClass}><option value="">Select a fictional product</option>{demoInvoiceProducts.map((product) => <option key={product.id} value={product.id}>{product.name} · {formatUsd(product.unitPrice)}</option>)}</select><ErrorText id={`${prefix}-product-error`}>{visibleErrors[`${prefix}-product`]}</ErrorText></label>
                      <label className="grid gap-2 text-xs font-medium text-muted sm:col-span-2">Description<textarea rows={2} maxLength={180} value={line.description} onChange={(event) => updateLine(line.id, { description: event.target.value })} aria-invalid={Boolean(visibleErrors[`${prefix}-description`])} aria-describedby={visibleErrors[`${prefix}-description`] ? `${prefix}-description-error` : undefined} className={`${fieldClass} h-auto min-h-20 resize-none py-2.5 leading-5`} /><ErrorText id={`${prefix}-description-error`}>{visibleErrors[`${prefix}-description`]}</ErrorText></label>
                      <label className="grid gap-2 text-xs font-medium text-muted">Quantity<input type="number" inputMode="numeric" min={1} max={10000} step={1} value={line.quantity} onChange={(event) => updateLine(line.id, { quantity: event.target.value })} aria-invalid={Boolean(visibleErrors[`${prefix}-quantity`])} aria-describedby={visibleErrors[`${prefix}-quantity`] ? `${prefix}-quantity-error` : undefined} className={fieldClass} /><ErrorText id={`${prefix}-quantity-error`}>{visibleErrors[`${prefix}-quantity`]}</ErrorText></label>
                      <label className="grid gap-2 text-xs font-medium text-muted">Unit price (USD)<input type="number" inputMode="decimal" min={0.01} max={100000} step={0.01} value={line.unitPrice} onChange={(event) => updateLine(line.id, { unitPrice: event.target.value })} aria-invalid={Boolean(visibleErrors[`${prefix}-unitPrice`])} aria-describedby={visibleErrors[`${prefix}-unitPrice`] ? `${prefix}-unit-price-error` : undefined} className={fieldClass} /><ErrorText id={`${prefix}-unit-price-error`}>{visibleErrors[`${prefix}-unitPrice`]}</ErrorText></label>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-3 text-sm"><span className="text-muted">Line total</span><output className="font-semibold tabular-nums text-ink">{formatUsd(calculatedLine?.lineTotal ?? 0)}</output></div>
                  </fieldset>;
                })}
              </div>
            </section>

            <section className="rounded-panel border border-line bg-surface/90 p-5" aria-labelledby="shipping-heading">
              <div className="border-b border-line pb-4"><p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Additional charge</p><h2 id="shipping-heading" className="mt-1 font-display text-lg font-semibold text-ink">Shipping</h2></div>
              <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-start">
                <label className="flex min-h-16 cursor-pointer items-start gap-3 rounded-control border border-line bg-canvas/55 p-3 transition-colors hover:border-signal/40 hover:bg-raised"><input type="checkbox" checked={draft.includeShipping} onChange={(event) => updateDraft("includeShipping", event.target.checked)} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-signal" /><span><span className="block text-sm font-semibold text-ink">Include shipping charge</span><span className="mt-1 block text-xs leading-5 text-muted">Optional flat charge added after the item subtotal.</span></span></label>
                <label className="grid gap-2 text-xs font-medium text-muted">Shipping (USD)<input type="number" inputMode="decimal" min={0} max={100000} step={0.01} value={draft.shipping} disabled={!draft.includeShipping} onChange={(event) => updateDraft("shipping", event.target.value)} aria-invalid={Boolean(visibleErrors.shipping)} aria-describedby={visibleErrors.shipping ? "invoice-shipping-error" : undefined} className={`${fieldClass} disabled:cursor-not-allowed disabled:opacity-50`} /><ErrorText id="invoice-shipping-error">{visibleErrors.shipping}</ErrorText></label>
              </div>
            </section>
          </form>
        </div>

        <section className="invoice-preview-panel min-w-0 xl:sticky xl:top-6" aria-labelledby="invoice-preview-heading">
          <div className="invoice-preview-label mb-3 flex flex-wrap items-end justify-between gap-2"><div><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Live document</p><h2 id="invoice-preview-heading" className="mt-1 font-display text-lg font-semibold text-ink">Invoice preview</h2></div><p className="font-mono text-[9px] uppercase tracking-[0.12em] text-signal">Synthetic data · USD</p></div>
          <div className="invoice-preview-shell overflow-x-auto rounded-panel border border-line bg-surface/80 p-3 sm:p-4">
            <article id="commercial-invoice-preview" className="invoice-document min-w-[38rem] bg-white text-slate-800 shadow-[0_18px_45px_rgba(0,0,0,0.24)]" aria-label="Commercial invoice preview">
              <header className="bg-[#131111] px-7 py-7 text-white"><p className="font-mono text-[8px] uppercase tracking-[0.18em] text-[#eb625b]">Operations Hub | Portfolio Demo</p><div className="mt-3 flex items-end justify-between gap-6"><div><h3 className="font-display text-2xl font-semibold">Commercial invoice</h3><p className="mt-1 text-[10px] uppercase tracking-[0.13em] text-slate-300">Synthetic commercial information</p></div><dl className="text-right text-[10px] leading-5 text-slate-300"><div><dt className="inline font-semibold text-white">Reference: </dt><dd className="inline">{draft.reference || "Not set"}</dd></div><div><dt className="inline font-semibold text-white">Date: </dt><dd className="inline">{formatInvoiceDate(draft.date)}</dd></div></dl></div></header>
              <div className="space-y-7 px-7 py-7">
                <div className="grid grid-cols-2 gap-10"><AddressBlock label="From" party={invoice.sender} /><AddressBlock label="Bill to" party={invoice.recipient} /></div>
                <table className="w-full table-fixed border-collapse text-left text-[10px]"><thead className="bg-slate-900 text-white"><tr><th className="w-[52%] px-3 py-2 font-semibold">Item / description</th><th className="w-[10%] px-2 py-2 text-right font-semibold">Qty</th><th className="w-[18%] px-2 py-2 text-right font-semibold">Unit</th><th className="w-[20%] px-3 py-2 text-right font-semibold">Total</th></tr></thead><tbody>{invoice.lines.map((line) => <tr key={line.id} className="border-b border-slate-200 align-top"><td className="px-3 py-3"><strong className="block text-slate-950">{line.productName}</strong><span className="mt-1 block break-words leading-4 text-slate-500">{line.description || "Description not set"}</span></td><td className="px-2 py-3 text-right tabular-nums">{line.quantityValue || "—"}</td><td className="px-2 py-3 text-right tabular-nums">{formatUsd(line.unitPriceValue)}</td><td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-950">{formatUsd(line.lineTotal)}</td></tr>)}</tbody></table>
                <dl className="ml-auto w-56 text-xs"><div className="flex justify-between border-b border-slate-200 py-2"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold tabular-nums">{formatUsd(invoice.subtotal)}</dd></div><div className="flex justify-between border-b border-slate-200 py-2"><dt className="text-slate-500">Shipping</dt><dd className="font-semibold tabular-nums">{formatUsd(invoice.shipping)}</dd></div><div className="flex justify-between pt-3 text-sm"><dt className="font-bold text-slate-950">Invoice total</dt><dd className="font-bold tabular-nums text-[#b4232f]">{formatUsd(invoice.total)}</dd></div></dl>
              </div>
              <footer className="border-t border-slate-200 bg-slate-50 px-7 py-4 text-[9px] leading-4 text-slate-500">Portfolio demonstration only. Every company, address, product, reference, and price shown here is fictional. This is not a real commercial invoice.</footer>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
