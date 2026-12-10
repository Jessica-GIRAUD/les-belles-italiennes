"use client";

import type { ComponentProps } from "react";
import { useSyncExternalStore } from "react";
import { directionsUrls } from "@/lib/format";

type Platform = "ios" | "android" | "web";

const subscribe = () => () => {};

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  // Les iPad récents se présentent comme un Mac : on les repère au tactile.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "web";
}

/**
 * Lien « Itinéraire » qui ouvre directement l'appli de navigation du téléphone.
 * Rendu serveur et ordinateur : Google Maps dans un nouvel onglet.
 */
export function DirectionsLink({
  address,
  ...props
}: { address: { street: string; postalCode: string; city: string } } & Omit<
  ComponentProps<"a">,
  "href" | "target" | "rel"
>) {
  const platform = useSyncExternalStore(subscribe, detectPlatform, (): Platform => "web");
  const urls = directionsUrls(address);

  if (platform === "web") {
    return <a href={urls.web} target="_blank" rel="noopener noreferrer" {...props} />;
  }
  return <a href={urls[platform]} {...props} />;
}
