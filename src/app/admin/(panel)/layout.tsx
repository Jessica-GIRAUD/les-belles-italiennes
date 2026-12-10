import { Loader2 } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { storeMode } from "@/lib/content/store";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false },
};

// Les pages admin lisent le cookie de session à chaque requête.
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div data-admin className="min-h-dvh bg-[#f7f3ea] lg:grid lg:grid-cols-[17rem_1fr]">
      <AdminNav mode={storeMode()} />
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-32 sm:px-8 lg:pt-10 lg:pb-16">
        <Suspense
          fallback={
            <div className="grid min-h-[60vh] place-items-center text-muted">
              <Loader2 className="size-6 animate-spin" aria-label="Chargement" />
            </div>
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
