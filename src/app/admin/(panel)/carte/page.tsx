import type { Metadata } from "next";
import { CarteForm } from "@/components/admin/carte-form";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteContent } from "@/lib/content";

export const metadata: Metadata = { title: "Carte" };

// Lit la session à chaque requête : pas de navigation instantanée.
export const instant = false;

export default async function CartePage() {
  await requireAdmin();
  const { carte } = await getSiteContent();
  return <CarteForm carte={carte} />;
}
