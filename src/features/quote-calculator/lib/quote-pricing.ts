import {
  decorationPositions,
  demoPricing,
  type DecorationMethod,
  type DecorationPosition,
  type DemoProduct,
} from "../data/quote-fixtures.ts";

export type DemoQuoteInput = {
  product: DemoProduct;
  quantity: number;
  decorationMethod: DecorationMethod;
  detailCount: number;
  position: DecorationPosition;
  includeSetupFee: boolean;
  includeDeliveryCharge: boolean;
};

export type DemoQuoteCalculation = {
  productBasePerUnit: number;
  decorationBasePerUnit: number;
  decorationDetailPerUnit: number;
  positionSurchargePerUnit: number;
  grossUnitPrice: number;
  volumeDiscountPerUnit: number;
  unitPrice: number;
  merchandiseSubtotal: number;
  setupFee: number;
  deliveryCharge: number;
  total: number;
};

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateDemoQuote(input: DemoQuoteInput): DemoQuoteCalculation {
  const position = decorationPositions.find((candidate) => candidate.value === input.position) ?? decorationPositions[0];
  const decorationBasePerUnit = input.decorationMethod === "screen-print"
    ? demoPricing.screenPrintBasePerUnit
    : demoPricing.embroideryBasePerUnit;
  const detailRate = input.decorationMethod === "screen-print"
    ? demoPricing.screenPrintPerColourPerUnit
    : demoPricing.embroideryPerDesignPerUnit;
  const decorationDetailPerUnit = detailRate * input.detailCount;
  const grossUnitPrice = input.product.baseUnitPrice + decorationBasePerUnit + decorationDetailPerUnit + position.surchargePerUnit;
  const volumeDiscountPerUnit = input.quantity >= demoPricing.volumeThreshold
    ? grossUnitPrice * demoPricing.volumeDiscountRate
    : 0;
  const unitPrice = roundMoney(grossUnitPrice - volumeDiscountPerUnit);
  const merchandiseSubtotal = roundMoney(unitPrice * input.quantity);
  const setupFee = input.includeSetupFee ? demoPricing.setupFee : 0;
  const deliveryCharge = input.includeDeliveryCharge ? demoPricing.deliveryCharge : 0;

  return {
    productBasePerUnit: roundMoney(input.product.baseUnitPrice),
    decorationBasePerUnit: roundMoney(decorationBasePerUnit),
    decorationDetailPerUnit: roundMoney(decorationDetailPerUnit),
    positionSurchargePerUnit: roundMoney(position.surchargePerUnit),
    grossUnitPrice: roundMoney(grossUnitPrice),
    volumeDiscountPerUnit: roundMoney(volumeDiscountPerUnit),
    unitPrice,
    merchandiseSubtotal,
    setupFee,
    deliveryCharge,
    total: roundMoney(merchandiseSubtotal + setupFee + deliveryCharge),
  };
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: demoPricing.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatQuoteSummary(input: DemoQuoteInput, calculation: DemoQuoteCalculation) {
  const position = decorationPositions.find((candidate) => candidate.value === input.position)?.label ?? input.position;
  const decorationLabel = input.decorationMethod === "screen-print" ? "Screen Print" : "Embroidery";
  const detailLabel = input.decorationMethod === "screen-print"
    ? input.detailCount === 1 ? "print colour" : "print colours"
    : input.detailCount === 1 ? "embroidery design" : "embroidery designs";

  return [
    "DEMO QUOTE · SYNTHETIC PRICING",
    `${input.product.name} × ${input.quantity}`,
    `${decorationLabel} · ${input.detailCount} ${detailLabel} · ${position}`,
    `Unit price: ${formatMoney(calculation.unitPrice)}`,
    `Subtotal: ${formatMoney(calculation.merchandiseSubtotal)}`,
    `Setup fee: ${formatMoney(calculation.setupFee)}`,
    `Delivery: ${formatMoney(calculation.deliveryCharge)}`,
    `Total: ${formatMoney(calculation.total)}`,
    "Portfolio demonstration only — not a commercial quote.",
  ].join("\n");
}

