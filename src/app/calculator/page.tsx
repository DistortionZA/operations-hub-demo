import type { Metadata } from "next";
import { QuoteCalculator } from "@/features/quote-calculator/components/quote-calculator";

export const metadata: Metadata = {
  title: "Quote Calculator",
  description: "Build a fictional quote with transparent local pricing calculations and validation.",
};

export default function CalculatorPage() {
  return <QuoteCalculator />;
}

