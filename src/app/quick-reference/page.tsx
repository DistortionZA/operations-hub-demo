import type { Metadata } from "next";
import { QuickReferenceWorkspace } from "@/features/quick-reference/components/quick-reference-workspace";

export const metadata: Metadata = {
  title: "Quick Reference",
  description: "Search, filter, expand, and copy fictional operations reference records.",
};

export default function QuickReferencePage() {
  return <QuickReferenceWorkspace />;
}

