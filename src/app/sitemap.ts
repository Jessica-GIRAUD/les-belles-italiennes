import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Une seule page publique : la carte, les infos et l'histoire y sont des sections.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, changeFrequency: "weekly", priority: 1 }];
}
