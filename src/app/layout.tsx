import type { Metadata, Viewport } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import { portfolio } from "@/data/portfolio";
import "./globals.css";

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const vt323 = VT323({
  variable: "--font-vt323",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const title = `Portofolio ${portfolio.nama}`;
const description = `Website portofolio satu halaman bertema pixel art luar angkasa ${portfolio.nama}.`;
const ogImage = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: `Portofolio ${portfolio.nama} — ${portfolio.peran}, ${portfolio.lokasi}`,
};

export const metadata: Metadata = {
  metadataBase: new URL(portfolio.url),
  title: {
    default: title,
    template: `%s · ${portfolio.nama}`,
  },
  description,
  applicationName: title,
  authors: [{ name: portfolio.nama, url: portfolio.url }],
  creator: portfolio.nama,
  keywords: [
    "portofolio",
    "pixel art",
    portfolio.nama,
    portfolio.peran,
    portfolio.fokus,
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: portfolio.url,
    siteName: title,
    title,
    description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0d2a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${pressStart.variable} ${vt323.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
