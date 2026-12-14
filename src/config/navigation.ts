import type { IconName } from "@/components/icon";

export type NavigationItem = {
  label: string;
  href: string;
  icon: IconName;
  description: string;
};

export const navigationItems: NavigationItem[] = [
  {
    label: "Sales",
    href: "/sales",
    icon: "sales",
    description: "Two years of anonymised monthly sales KPIs, targets, profit, and year-on-year trends.",
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: "analytics",
    description: "Synthetic website traffic trends, acquisition, locations, and top content.",
  },
  {
    label: "Calculator",
    href: "/calculator",
    icon: "calculator",
    description: "An interactive synthetic quote builder with a transparent cost breakdown.",
  },
  {
    label: "Reports",
    href: "/reports",
    icon: "reports",
    description: "A synthetic monthly performance preview with client-side PDF export.",
  },
  {
    label: "Invoices",
    href: "/invoices",
    icon: "invoices",
    description: "A fictional commercial invoice builder with live preview and local PDF export.",
  },
  {
    label: "Quick Reference",
    href: "/quick-reference",
    icon: "reference",
    description: "A searchable fictional knowledge base with categories and copyable procedures.",
  },
];

