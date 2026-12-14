import type { Metadata } from "next";
import { QuoteCalculator } from "@/features/quote-calculator/components/quote-calculator";

export const metadata: Metadata = {
  title: "Quote Calculator",
  description: "Build a quote with transparent pricing calculations and validation.",
};

export default function CalculatorPage() {
  return <QuoteCalculator />;
}

