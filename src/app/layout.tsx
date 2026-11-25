import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif, Manrope } from "next/font/google";
import { cn } from "cn";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const siteDescription =
  "Front-End Developer specializing in React, Next.js, and TypeScript to build fast, scalable web applications, multi-tenant SaaS platforms, ecommerce storefronts, and custom admin dashboards.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mobx.site"),
  title: "Ibraheem Shaheen (MOBX) — Front-End Developer",
  description: siteDescription,
  openGraph: {
    title: "Ibraheem Shaheen (MOBX) — Front-End Developer",
    description: siteDescription,
    url: "https://mobx.site",
    siteName: "MOBX",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ibraheem Shaheen (MOBX) — Front-End Developer",
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0D0D0F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        instrumentSerif.variable,
        manrope.variable,
        geistMono.variable
      )}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
