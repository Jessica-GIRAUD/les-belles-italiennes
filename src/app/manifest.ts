import type { MetadataRoute } from "next";

// Nom et icône quand on ajoute le site à l'écran d'accueil d'un téléphone.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Les Belles Italiennes",
    short_name: "Belles Italiennes",
    description: "Pizzas napolitaines cuites au feu de bois à Ségoufielle (Gers).",
    lang: "fr",
    start_url: "/",
    display: "browser",
    background_color: "#f0e8e8",
    theme_color: "#f0e8e8",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
