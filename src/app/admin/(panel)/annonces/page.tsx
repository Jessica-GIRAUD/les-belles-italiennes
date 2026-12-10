import type { Metadata } from "next";
import { AnnoncesManager } from "@/components/admin/annonces-manager";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteContent } from "@/lib/content";

export const metadata: Metadata = { title: "Annonces" };

// Lit la session à chaque requête : pas de navigation instantanée.
export const instant = false;

export default async function AnnoncesPage() {
  await requireAdmin();
  const { annonces } = await getSiteContent();
  return <AnnoncesManager annonces={annonces} />;
}
