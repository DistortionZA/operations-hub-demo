export type InvoiceParty = {
  id: string;
  name: string;
  contact: string;
  addressLines: readonly string[];
  email: string;
};

export type InvoiceProduct = {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
};

export const demoSenders: readonly InvoiceParty[] = [
  {
    id: "northstar-supply",
    name: "Northstar Supply Co.",
    contact: "Accounts Desk",
    addressLines: ["18 Foundry Lane", "Harbor City, OR 97000", "United States"],
    email: "accounts@northstarsupply.example",
  },
  {
    id: "blue-mesa-works",
    name: "Blue Mesa Works",
    contact: "Dispatch Team",
    addressLines: ["402 Mesa Avenue", "Cedar Springs, CO 80000", "United States"],
    email: "dispatch@bluemesaworks.example",
  },
  {
    id: "cedar-loop-studio",
    name: "Cedar Loop Studio LLC",
    contact: "Trade Team",
    addressLines: ["77 Loom Way", "Elm Grove, WA 98000", "United States"],
    email: "trade@cedarloopsstudio.example",
  },
] as const;

export const demoRecipients: readonly InvoiceParty[] = [
  {
    id: "atlas-retail",
    name: "Atlas Retail",
    contact: "Receiving Desk",
    addressLines: ["12 Parcel Parade", "Harbor City, NY 10000", "United States"],
    email: "receiving@atlasretail.example",
  },
  {
    id: "brightline-market",
    name: "Brightline Market",
    contact: "Purchasing Desk",
    addressLines: ["86 Market Street", "Trial Point, CA 90000", "United States"],
    email: "purchasing@brightlinemarket.example",
  },
  {
    id: "fieldnote-goods",
    name: "Fieldnote Goods",
    contact: "Stockroom",
    addressLines: ["205 Depot Road", "Model Falls, IL 60000", "United States"],
    email: "stockroom@fieldnotegoods.example",
  },
  {
    id: "junction-outfitters",
    name: "Junction Outfitters",
    contact: "Operations Desk",
    addressLines: ["9 Square Street", "Ridgeway, TX 75000", "United States"],
    email: "operations@junctionoutfitters.example",
  },
  {
    id: "paperplane-store",
    name: "Paperplane Store",
    contact: "Buying Team",
    addressLines: ["314 Case Boulevard", "Mock Harbour, MA 02000", "United States"],
    email: "buyer@paperplanestore.example",
  },
] as const;

export const demoInvoiceProducts: readonly InvoiceProduct[] = [
  { id: "field-notebook", name: "Field Notebook", description: "A5 recycled-paper notebook", unitPrice: 9.5 },
  { id: "canvas-organizer", name: "Canvas Organizer", description: "Compact cotton desk organizer", unitPrice: 18.75 },
  { id: "studio-bottle", name: "Studio Bottle", description: "Insulated 600 ml bottle", unitPrice: 22 },
  { id: "transit-pouch", name: "Transit Pouch", description: "Zipped utility pouch", unitPrice: 12.4 },
  { id: "signal-desk-lamp", name: "Signal Desk Lamp", description: "USB-C task lamp", unitPrice: 34.5 },
  { id: "modular-tray", name: "Modular Tray", description: "Stackable desktop tray", unitPrice: 16.25 },
  { id: "workshop-tumbler", name: "Workshop Tumbler", description: "Double-wall tumbler", unitPrice: 14.8 },
  { id: "archive-folio", name: "Archive Folio", description: "Document folio with elastic closure", unitPrice: 27.3 },
] as const;

export function createDemoInvoiceDate(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function createDemoInvoiceReference(date: string) {
  return `INV-${date.replaceAll("-", "")}-01`;
}
