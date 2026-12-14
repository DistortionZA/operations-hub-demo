import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Operations Hub",
    template: "%s | Operations Hub",
  },
  description:
    "A custom operations management platform for dashboards, calculations, reporting, invoices, and reference workflows.",
  applicationName: "Operations Hub",
  openGraph: {
    type: "website",
    title: "Operations Hub",
    description:
      "Dashboards, calculations, reporting, invoices, and operational reference workflows in one workspace.",
    siteName: "Operations Hub",
    images: [{ url: "/operations-hub-preview.svg", width: 1200, height: 630, alt: "Operations Hub console preview" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Operations Hub",
    description: "A custom operations management platform built with Next.js, React, and TypeScript.",
    images: ["/operations-hub-preview.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

