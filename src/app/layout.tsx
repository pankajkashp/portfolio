import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/AppProviders";

// Display: Bricolage Grotesque (optical size + width axes): characterful at headline sizes, calm when small.
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-bricolage", display: "swap" });
// Accent: Instrument Serif italic for single words inside headlines ("idea", "team").
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
// Body: Geist — neutral and highly legible at small sizes.
const body = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const code = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-code", display: "swap" });

export const metadata: Metadata = {
  title: "Pankaj Kashap | Full-Stack & AI Engineer",
  description: "Final-year CS (AI) student building full-stack products and the ML inside them: RecoverAI, CodeSage and more. Open to software engineering roles.",
  icons: {
    icon: "/pankaj.png",
    shortcut: "/pankaj.png",
    apple: "/pankaj.png",
  },
  openGraph: {
    title: "Pankaj Kashap | Full-Stack & AI Engineer",
    description: "Full-stack and AI products, built end to end. Open to software engineering roles.",
    url: "https://pankajkashap.dev",
    siteName: "Pankaj Kashap",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pankaj Kashap | Full-Stack & AI Engineer",
    description: "Full-stack and AI products, built end to end. Open to software engineering roles.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased dark ${display.variable} ${serif.variable} ${body.variable} ${code.variable}`}
    >
      <body className="min-h-full bg-background text-foreground">
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
