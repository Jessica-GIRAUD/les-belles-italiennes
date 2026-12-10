import type { Metadata } from "next";
import { InfosForm } from "@/components/admin/infos-form";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteContent } from "@/lib/content";

export const metadata: Metadata = { title: "Infos & horaires" };

// Lit la session à chaque requête : pas de navigation instantanée.
export const instant = false;

export default async function InfosPage() {
  await requireAdmin();
  const { infos } = await getSiteContent();
  return <InfosForm infos={infos} />;
}
