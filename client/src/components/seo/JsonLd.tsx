import { site } from "@/config/site";

export interface BreadcrumbItem {
  name: string;
  item: string;
}

/**
 * Global interconnected schema.org structured data for Sampann Resort & Restaurant.
 * Includes Organization, WebSite, and multi-typed LocalBusiness (Restaurant + LodgingBusiness).
 */
export function GlobalJsonLd() {
  const orgId = `${site.url}/#organization`;
  const websiteId = `${site.url}/#website`;
  const localBusinessId = `${site.url}/#localbusiness`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.legalName,
        alternateName: site.name,
        url: site.url,
        logo: {
          "@type": "ImageObject",
          "@id": `${site.url}/#logo`,
          url: `${site.url}/images/logo/sampann-logo.png`,
          caption: site.legalName,
        },
        image: `${site.url}/images/og/dining-room-arches.jpg`,
        telephone: site.phone.tel,
        sameAs: [site.instagram.url],
        address: {
          "@type": "PostalAddress",
          streetAddress: site.streetAddress,
          addressLocality: site.locality,
          addressRegion: site.region,
          postalCode: site.postalCode,
          addressCountry: site.country,
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url,
        name: site.legalName,
        description:
          "Sampann Resort & Restaurant in Chaul, Alibaug — Indian, Tandoor, Oriental, Continental and Konkan dining and weekend stays.",
        publisher: { "@id": orgId },
        inLanguage: "en-IN",
      },
      {
        "@type": ["Restaurant", "LodgingBusiness"],
        "@id": localBusinessId,
        name: site.legalName,
        alternateName: site.name,
        description:
          "Sampann Resort & Restaurant in Chaul, Alibaug offering authentic Konkani seafood, Indian, Tandoor, Continental cuisines, banquet celebrations, and serene coastal getaways.",
        url: site.url,
        telephone: site.phone.tel,
        priceRange: site.priceRange,
        servesCuisine: site.cuisines,
        menu: `${site.url}/menu`,
        acceptsReservations: true,
        image: [
          `${site.url}/images/og/dining-room-arches.jpg`,
          `${site.url}/images/og/seafood-thali.jpg`,
          `${site.url}/images/og/exterior-sign-dusk.jpg`,
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: site.streetAddress,
          addressLocality: site.locality,
          addressRegion: site.region,
          postalCode: site.postalCode,
          addressCountry: site.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: site.geo.latitude,
          longitude: site.geo.longitude,
        },
        hasMap: site.mapsUrl,
        openingHoursSpecification: site.openingHoursSpecification.map((spec) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: spec.dayOfWeek,
          opens: spec.opens,
          closes: spec.closes,
        })),
        parentOrganization: { "@id": orgId },
        potentialAction: {
          "@type": "ReserveAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${site.url}/contact#reserve`,
            inLanguage: "en-IN",
            actionPlatform: [
              "http://schema.org/DesktopWebPlatform",
              "http://schema.org/MobileWebPlatform",
            ],
          },
          result: {
            "@type": "FoodEstablishmentReservation",
            name: "Table Reservation",
          },
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * BreadcrumbList Schema generator for hierarchical internal pages
 */
export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.item.startsWith("http") ? crumb.item : `${site.url}${crumb.item}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbList).replace(/</g, "\\u003c"),
      }}
    />
  );
}
