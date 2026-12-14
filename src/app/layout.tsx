import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Operations Hub | Portfolio Demo",
    template: "%s | Operations Hub",
  },
  description:
    "A standalone, interactive portfolio demonstration of a custom operations management platform.",
  applicationName: "Operations Hub",
  openGraph: {
    type: "website",
    title: "Operations Hub | Portfolio Demo",
    description:
      "An interactive portfolio demonstration of dashboards, calculations, reporting, invoices, and operational reference workflows.",
    siteName: "Operations Hub",
    images: [{ url: "/operations-hub-preview.svg", width: 1200, height: 630, alt: "Operations Hub console preview" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Operations Hub | Portfolio Demo",
    description: "A standalone operations management portfolio demonstration built with Next.js, React, and TypeScript.",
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

