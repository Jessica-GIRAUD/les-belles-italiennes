/**
 * URL publique du site, indispensable aux aperçus WhatsApp / iMessage (les
 * images de partage doivent être en URL absolue). Ordre de priorité :
 * variable explicite, puis domaine de production fourni par Vercel.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
