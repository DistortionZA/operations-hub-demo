export type DemoProduct = {
  id: string;
  name: string;
  category: string;
  baseUnitPrice: number;
};

export type DecorationMethod = "screen-print" | "embroidery";
export type DecorationPosition = "front" | "back" | "left-chest" | "right-sleeve";

export const demoProducts: readonly DemoProduct[] = [
  { id: "canvas-tee", name: "Canvas Tee", category: "T-shirt", baseUnitPrice: 12.5 },
  { id: "studio-crew", name: "Studio Crew", category: "Sweatshirt", baseUnitPrice: 24 },
  { id: "utility-hoodie", name: "Utility Hoodie", category: "Hoodie", baseUnitPrice: 32 },
  { id: "everyday-tote", name: "Everyday Tote", category: "Bag", baseUnitPrice: 8.5 },
  { id: "field-cap", name: "Field Cap", category: "Headwear", baseUnitPrice: 11 },
  { id: "workshop-apron", name: "Workshop Apron", category: "Workwear", baseUnitPrice: 18 },
  { id: "transit-jacket", name: "Transit Zip Jacket", category: "Outerwear", baseUnitPrice: 38 },
  { id: "performance-polo", name: "Performance Polo", category: "Polo shirt", baseUnitPrice: 21 },
] as const;

export const decorationPositions: ReadonlyArray<{
  value: DecorationPosition;
  label: string;
  surchargePerUnit: number;
}> = [
  { value: "front", label: "Front", surchargePerUnit: 0 },
  { value: "back", label: "Back", surchargePerUnit: 0.35 },
  { value: "left-chest", label: "Left chest", surchargePerUnit: 0.2 },
  { value: "right-sleeve", label: "Right sleeve", surchargePerUnit: 0.45 },
] as const;

export const demoPricing = {
  currency: "USD" as const,
  screenPrintBasePerUnit: 1.4,
  screenPrintPerColourPerUnit: 0.65,
  embroideryBasePerUnit: 2.25,
  embroideryPerDesignPerUnit: 1.15,
  volumeThreshold: 50,
  volumeDiscountRate: 0.05,
  setupFee: 30,
  deliveryCharge: 22,
  maximumQuantity: 500,
  maximumPrintColours: 6,
  maximumEmbroideryDesigns: 3,
} as const;

