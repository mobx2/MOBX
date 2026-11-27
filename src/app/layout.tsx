import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif } from "next/font/google";
import "@fontsource/uncut-sans/400.css";
import "@fontsource/uncut-sans/500.css";
import "@fontsource/uncut-sans/600.css";
import { cn } from "cn";
import { ExperienceProvider } from "@/components/ExperienceProvider";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const siteDescription =
  "Ibraheem Shaheen (MOBX) | Full-Stack & Mobile Developer specializing in React, Next.js, React Native, and TypeScript to build fast, scalable web applications, mobile apps, multi-tenant SaaS platforms, ecommerce storefronts, and custom admin dashboards.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mobx.site"),
  title: "Ibraheem Shaheen (MOBX) | Full-Stack & Mobile Developer",
  description: siteDescription,
  openGraph: {
    title: "Ibraheem Shaheen (MOBX) | Full-Stack & Mobile Developer",
    description: siteDescription,
    url: "https://mobx.site",
    siteName: "MOBX",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ibraheem Shaheen (MOBX) | Full-Stack & Mobile Developer",
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E9E9E6" },
    { media: "(prefers-color-scheme: dark)", color: "#0C0C0E" },
  ],
};

const BOOTSTRAP_SCRIPT = `
(function(){
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem('mobx-theme');
    if (theme === 'dark') root.classList.add('dark');
    var motion = localStorage.getItem('mobx-motion');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (motion === '0' || (motion === null && reduce)) {
      root.classList.add('no-motion');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        instrumentSerif.variable,
        geistMono.variable
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased paper-grain">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999] focus:rounded-full focus:bg-foreground focus:px-5 focus:py-2.5 focus:text-xs focus:font-medium focus:tracking-widest focus:text-background focus:uppercase focus:outline-none"
        >
          Skip to main content
        </a>
        <ExperienceProvider>{children}</ExperienceProvider>
      </body>
    </html>
  );
}
