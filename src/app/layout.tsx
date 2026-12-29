import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, DM_Sans } from "next/font/google";
import "./globals.css";
import { PapoteProvider } from "@/components/PapoteProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-bodoni-moda",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Papote — Le magazine beauté participatif des copines",
    template: "%s | Papote",
  },
  description:
    "Publie, partage et papote autour du make-up, des robes tendance, looks du jour, recettes beauté, bons plans et potins entre filles.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Papote",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Papote",
    title: "Papote — Le magazine beauté des copines",
    description:
      "Make-up, robes tendance, couleurs, recettes, look du jour, achats récents, bons plans et papotages en temps réel.",
    images: [
      {
        url: "/images/cover.jpg",
        width: 900,
        height: 1200,
        alt: "Couverture du magazine Papote",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Papote — Le magazine beauté des copines",
    description: "Le magazine beauté participatif pensé pour le téléphone.",
    images: ["/images/cover.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#C2185B",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${bodoniModa.variable} ${dmSans.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.svg" />
      </head>
      <body className="font-ui min-h-screen bg-[#FDF2F6] text-[#2C1028] selection:bg-[#C2185B]/20 selection:text-[#4A1942]">
        <PapoteProvider>
          <ServiceWorkerRegister />
          {children}
        </PapoteProvider>
      </body>
    </html>
  );
}
