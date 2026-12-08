import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Amulya Clinic — Plastic & Reconstructive Surgery, New Delhi", template: "%s | Amulya Clinic" },
  description:
    "Amulya Clinic in East Patel Nagar, New Delhi offers plastic, reconstructive, cosmetic and aesthetic treatments led by Dr. Charanjeev Sobti.",
  applicationName: "Amulya Clinic",
  openGraph: { type: "website", siteName: "Amulya Clinic", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#10302a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
