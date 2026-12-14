import type { InvoiceParty, InvoiceProduct } from "../data/invoice-fixtures.ts";

export type InvoiceLineDraft = {
  id: string;
  productId: string;
  description: string;
  quantity: string;
  unitPrice: string;
};

export type InvoiceDraft = {
  reference: string;
  date: string;
  senderId: string;
  recipientId: string;
  lines: readonly InvoiceLineDraft[];
  includeShipping: boolean;
  shipping: string;
};

export type CalculatedInvoiceLine = InvoiceLineDraft & {
  productName: string;
  quantityValue: number;
  unitPriceValue: number;
  lineTotal: number;
};

export type CalculatedInvoice = {
  draft: InvoiceDraft;
  sender?: InvoiceParty;
  recipient?: InvoiceParty;
  lines: readonly CalculatedInvoiceLine[];
  subtotal: number;
  shipping: number;
  total: number;
};

export type InvoiceValidationErrors = Record<string, string>;

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function finiteNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function calculateInvoice(
  draft: InvoiceDraft,
  senders: readonly InvoiceParty[],
  recipients: readonly InvoiceParty[],
  products: readonly InvoiceProduct[],
): CalculatedInvoice {
  const lines = draft.lines.map((line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    const quantityValue = finiteNumber(line.quantity);
    const unitPriceValue = finiteNumber(line.unitPrice);
    return {
      ...line,
      productName: product?.name ?? "Unselected product",
      quantityValue,
      unitPriceValue,
      lineTotal: roundMoney(Math.max(0, quantityValue) * Math.max(0, unitPriceValue)),
    };
  });
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const shipping = draft.includeShipping ? roundMoney(Math.max(0, finiteNumber(draft.shipping))) : 0;

  return {
    draft,
    sender: senders.find((candidate) => candidate.id === draft.senderId),
    recipient: recipients.find((candidate) => candidate.id === draft.recipientId),
    lines,
    subtotal,
    shipping,
    total: roundMoney(subtotal + shipping),
  };
}

export function validateInvoice(draft: InvoiceDraft): InvoiceValidationErrors {
  const errors: InvoiceValidationErrors = {};
  if (!draft.reference.trim()) errors.reference = "Enter an invoice reference.";
  else if (draft.reference.trim().length > 40) errors.reference = "Use 40 characters or fewer.";
  if (!draft.date) errors.date = "Choose an invoice date.";
  if (!draft.senderId) errors.senderId = "Select a sender company.";
  if (!draft.recipientId) errors.recipientId = "Select a recipient.";
  if (!draft.lines.length) errors.lines = "Add at least one line item.";

  draft.lines.forEach((line) => {
    const prefix = `line-${line.id}`;
    const quantity = Number(line.quantity);
    const unitPrice = Number(line.unitPrice);
    if (!line.productId) errors[`${prefix}-product`] = "Select a product.";
    if (!line.description.trim()) errors[`${prefix}-description`] = "Enter a description.";
    else if (line.description.trim().length > 180) errors[`${prefix}-description`] = "Use 180 characters or fewer.";
    if (!line.quantity.trim() || !Number.isInteger(quantity) || quantity < 1 || quantity > 10_000) {
      errors[`${prefix}-quantity`] = "Use a whole number from 1 to 10,000.";
    }
    if (!line.unitPrice.trim() || !Number.isFinite(unitPrice) || unitPrice < 0.01 || unitPrice > 100_000) {
      errors[`${prefix}-unitPrice`] = "Use an amount from $0.01 to $100,000.00.";
    }
  });

  if (draft.includeShipping) {
    const shipping = Number(draft.shipping);
    if (!draft.shipping.trim() || !Number.isFinite(shipping) || shipping < 0 || shipping > 100_000) {
      errors.shipping = "Use a shipping amount from $0.00 to $100,000.00.";
    }
  }
  return errors;
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatInvoiceDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "Not set";
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}
