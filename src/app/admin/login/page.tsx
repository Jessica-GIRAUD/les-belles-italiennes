import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Image src="/images/lieu/four.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-basil-900/80 via-basil-900/10 to-transparent" />
        <p className="absolute right-12 bottom-12 left-12 font-display text-4xl leading-tight text-white italic">
          « La passion de la cuisson au feu de bois. »
        </p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Image src="/images/logo.png" alt="" width={72} height={72} className="size-18 rounded-full shadow-md" />
          <h1 className="mt-8 font-display text-4xl font-medium text-basil-900">Espace gérant</h1>
          <p className="mt-2 text-muted">Gérez la carte, les horaires et les annonces du site.</p>
          <LoginForm />
          <Link href="/" className="mt-10 inline-block text-sm font-semibold text-basil-700 hover:underline">
            ← Retour au site
          </Link>
        </div>
      </div>
    </main>
  );
}
