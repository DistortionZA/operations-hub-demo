import type { Metadata } from "next";
import { CommercialInvoiceGenerator } from "@/features/commercial-invoice/components/commercial-invoice-generator";

export const metadata: Metadata = {
  title: "Commercial Invoices",
  description: "Create, validate, preview, print, and export a fictional commercial invoice.",
};

export default function InvoicesPage() {
  return <CommercialInvoiceGenerator />;
}

