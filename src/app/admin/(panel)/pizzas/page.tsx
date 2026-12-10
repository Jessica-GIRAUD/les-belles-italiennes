import type { Metadata } from "next";
import { PizzasManager } from "@/components/admin/pizzas-manager";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteContent } from "@/lib/content";

export const metadata: Metadata = { title: "Pizzas" };

// Lit la session à chaque requête : pas de navigation instantanée.
export const instant = false;

export default async function PizzasPage() {
  await requireAdmin();
  const { pizzas } = await getSiteContent();
  return <PizzasManager pizzas={pizzas} />;
}
