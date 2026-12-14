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
    id: "northstar-demo",
    name: "Northstar Demo Supply Co.",
    contact: "Demo Accounts Desk",
    addressLines: ["18 Fictional Foundry Lane", "Sample Harbor, OR 97000", "United States"],
    email: "accounts@northstar-demo.example",
  },
  {
    id: "blue-mesa-sample",
    name: "Blue Mesa Sample Works",
    contact: "Portfolio Dispatch",
    addressLines: ["402 Mockup Avenue", "Invented Springs, CO 80000", "United States"],
    email: "dispatch@bluemesa-sample.example",
  },
  {
    id: "cedar-loop-studio",
    name: "Cedar Loop Studio LLC",
    contact: "Synthetic Trade Team",
    addressLines: ["77 Demonstration Way", "Example Grove, WA 98000", "United States"],
    email: "trade@cedarloop-demo.example",
  },
] as const;

export const demoRecipients: readonly InvoiceParty[] = [
  {
    id: "atlas-demo-retail",
    name: "Atlas Demo Retail",
    contact: "Fictional Receiving",
    addressLines: ["12 Prototype Parade", "Placeholder City, NY 10000", "United States"],
    email: "receiving@atlas-demo.example",
  },
  {
    id: "brightline-sample-market",
    name: "Brightline Sample Market",
    contact: "Demo Purchasing",
    addressLines: ["86 Concept Street", "Trial Point, CA 90000", "United States"],
    email: "purchasing@brightline-sample.example",
  },
  {
    id: "fieldnote-fictional-goods",
    name: "Fieldnote Fictional Goods",
    contact: "Portfolio Stockroom",
    addressLines: ["205 Imaginary Road", "Model Falls, IL 60000", "United States"],
    email: "stockroom@fieldnote-fictional.example",
  },
  {
    id: "junction-demo-outfitters",
    name: "Junction Demo Outfitters",
    contact: "Sample Operations",
    addressLines: ["9 Scenario Square", "Example Ridge, TX 75000", "United States"],
    email: "operations@junction-demo.example",
  },
  {
    id: "paperplane-concept-store",
    name: "Paperplane Concept Store",
    contact: "Synthetic Buyer",
    addressLines: ["314 Test Case Boulevard", "Mock Harbor, MA 02000", "United States"],
    email: "buyer@paperplane-concept.example",
  },
] as const;

export const demoInvoiceProducts: readonly InvoiceProduct[] = [
  { id: "field-notebook", name: "Field Notebook", description: "A5 recycled-paper notebook, fictional sample product", unitPrice: 9.5 },
  { id: "canvas-organizer", name: "Canvas Organizer", description: "Compact cotton desk organizer, fictional sample product", unitPrice: 18.75 },
  { id: "studio-bottle", name: "Studio Bottle", description: "Insulated 600 ml bottle, fictional sample product", unitPrice: 22 },
  { id: "transit-pouch", name: "Transit Pouch", description: "Zipped utility pouch, fictional sample product", unitPrice: 12.4 },
  { id: "signal-desk-lamp", name: "Signal Desk Lamp", description: "USB-C task lamp, fictional sample product", unitPrice: 34.5 },
  { id: "modular-tray", name: "Modular Tray", description: "Stackable desktop tray, fictional sample product", unitPrice: 16.25 },
  { id: "workshop-tumbler", name: "Workshop Tumbler", description: "Double-wall sample tumbler, fictional sample product", unitPrice: 14.8 },
  { id: "archive-folio", name: "Archive Folio", description: "Document folio with elastic closure, fictional sample product", unitPrice: 27.3 },
] as const;

export function createDemoInvoiceDate(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function createDemoInvoiceReference(date: string) {
  return `DEMO-INV-${date.replaceAll("-", "")}-01`;
}
