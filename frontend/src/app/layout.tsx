import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SeOup Agent | AI SEO reviews and market research",
    template: "%s | SeOup Agent",
  },
  description:
    "AI SEO agent for small teams: evidence-backed fixes from your Google Search Console data, plus Reddit and web market research that shows what buyers ask for.",
  applicationName: "SeOup Agent",
  keywords: ["SEO", "Search Console", "Market research", "Reddit", "AI", "SEO review", "Keyword research"],
  authors: [{ name: "SeOup Agent" }],
  creator: "SeOup Agent",
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/favicon/apple-icon-180x180.png", sizes: "180x180" }],
  },
  manifest: "/favicon/manifest.json",
  openGraph: {
    type: "website",
    title: "SeOup Agent | AI SEO reviews and market research",
    description: "Evidence-backed SEO fixes and Reddit market research for small teams",
    siteName: "SeOup Agent",
  },
  twitter: {
    card: "summary_large_image",
    title: "SeOup Agent",
    description: "Evidence-backed SEO reviews, fixes and market research from your Search Console data and Reddit",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#f8eee4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={{ scrollBehavior: "smooth" }}
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="app-aurora flex min-h-full flex-col">{children}</body>
    </html>
  );
}
