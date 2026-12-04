import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/AppProviders";

// Display: Archivo (variable width + weight) — headings stretch wide for a confident, engineered feel.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
// Body: Geist — neutral and highly legible at small sizes.
const body = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const code = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-code", display: "swap" });

export const metadata: Metadata = {
  title: "Pankaj Kashap | AI Engineer & Creative Developer",
  description: "Portfolio of Pankaj Kashap — AI Engineer, Full Stack Developer, and Creative Technologist building intelligent digital experiences.",
  icons: {
    icon: "/pankaj.png",
    shortcut: "/pankaj.png",
    apple: "/pankaj.png",
  },
  openGraph: {
    title: "Pankaj Kashap | AI Engineer & Creative Developer",
    description: "Building immersive digital experiences with AI, creativity, and modern web technologies.",
    url: "https://pankajkashap.dev",
    siteName: "Pankaj Kashap",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pankaj Kashap | AI Engineer",
    description: "Building immersive digital experiences with AI, creativity, and modern web technologies.",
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
      className={`h-full antialiased dark ${display.variable} ${body.variable} ${code.variable}`}
    >
      <body className="min-h-full bg-background text-foreground">
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
