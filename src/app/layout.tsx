import type { Metadata, Viewport } from "next";
import { Dancing_Script, Figtree, Fraunces } from "next/font/google";
import { Toaster } from "sonner";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

// Police manuscrite de l'ancien site et du logo, en rappel.
const dancingScript = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

// Icônes (favicon.ico, icon.png, apple-icon.png) et image de partage
// (opengraph-image.jpg) sont des fichiers de src/app/ : Next génère les balises.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Les Belles Italiennes · Pizzeria au feu de bois à Ségoufielle",
    template: "%s · Les Belles Italiennes",
  },
  description:
    "Pizzas napolitaines cuites au feu de bois à Ségoufielle (Gers). Pâte maison maturée 48 h, farine italienne, produits de saison, bio et AOP. Commande par téléphone.",
  applicationName: "Les Belles Italiennes",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "/",
    siteName: "Les Belles Italiennes",
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: "Belles Italiennes" },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#f0e8e8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      // Next coupe le défilement doux pendant les changements de page.
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${figtree.variable} ${dancingScript.variable} antialiased`}
    >
      <body className="min-h-dvh">
        {children}
        <Toaster
          position="top-center"
          richColors
          toastOptions={{ style: { fontFamily: "var(--font-sans)" } }}
        />
      </body>
    </html>
  );
}
