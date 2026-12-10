import type { Metadata, Viewport } from "next";
import { Dancing_Script, Figtree, Fraunces } from "next/font/google";
import { Toaster } from "sonner";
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Les Belles Italiennes · Pizzeria au feu de bois à Ségoufielle",
    template: "%s · Les Belles Italiennes",
  },
  description:
    "Pizzas napolitaines cuites au feu de bois à Ségoufielle (Gers). Pâte maison maturée 48 h, farine italienne, produits de saison, bio et AOP. Commande par téléphone.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Les Belles Italiennes",
    images: ["/images/pizzas/margherita-extra.jpg"],
  },
  icons: { icon: "/images/logo.png", apple: "/images/logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#fbf7ef",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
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
