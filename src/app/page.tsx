import { AnnouncementBar } from "@/components/site/announcement-bar";
import { Hero, IngredientMarquee } from "@/components/site/hero";
import {
  FeaturedPizza,
  KioskSection,
  MenuSection,
  MobileActionBar,
  SiteFooter,
  SpecialsSection,
  StorySection,
  VisitSection,
} from "@/components/site/sections";
import { SiteHeader } from "@/components/site/site-header";
import { getSiteContent } from "@/lib/content";
import { mapsUrl } from "@/lib/format";
import { siteUrl } from "@/lib/site-url";

export default async function HomePage() {
  const { pizzas, carte, infos, annonces } = await getSiteContent();

  const featured = pizzas.find((p) => p.featured);
  // Choisie dans l'admin (« Photo de l'accueil ») ; repli sur un coup de cœur.
  const heroPizza =
    pizzas.find((p) => p.hero && p.image) ??
    pizzas.find((p) => p.image && p.tags.includes("signature")) ??
    pizzas.find((p) => p.image);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: infos.name,
    url: siteUrl,
    image: `${siteUrl}/opengraph-image.jpg`,
    logo: `${siteUrl}/images/logo.png`,
    hasMenu: `${siteUrl}/#carte`,
    priceRange: "€",
    description: infos.tagline,
    servesCuisine: ["Pizza", "Italienne"],
    telephone: infos.phone,
    email: infos.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: infos.address.street,
      postalCode: infos.address.postalCode,
      addressLocality: infos.address.city,
      addressCountry: "FR",
    },
    openingHoursSpecification: infos.hours.flatMap((h) =>
      h.slots.map((s) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${
          ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][h.day]
        }`,
        opens: s.open,
        closes: s.close,
      })),
    ),
    sameAs: Object.values(infos.socials).filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <AnnouncementBar annonces={annonces} closures={infos.closures} />
      <SiteHeader
        name={infos.name}
        phone={infos.phone}
        hours={infos.hours}
        closures={infos.closures}
        mapsHref={mapsUrl(infos.address)}
      />
      <main>
        <Hero infos={infos} hero={heroPizza} />
        <IngredientMarquee />
        <MenuSection pizzas={pizzas} carte={carte} />
        <FeaturedPizza pizza={featured} phone={infos.phone} />
        <SpecialsSection carte={carte} />
        <StorySection infos={infos} />
        <KioskSection kiosk={infos.kiosk} />
        <VisitSection infos={infos} />
      </main>
      <SiteFooter infos={infos} />
      <MobileActionBar infos={infos} />
    </>
  );
}
