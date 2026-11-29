import type { Metadata } from "next";
import { MenuBook } from "@/components/menu/MenuBook";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { site } from "@/config/site";
import { getMenu } from "@/services/menu";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Dining Menu · Fresh Seafood, Konkani Thalis & Tandoor",
  description:
    "Explore the complete dining menu at Sampann Resort & Restaurant, Chaul, Alibaug. Fresh Surmai, Pomfret and Prawns thalis, authentic Konkani gravies, Tandoor kebabs, Indian curries, Continental and Oriental dishes. Prices in ₹.",
  alternates: { canonical: "/menu" },
  keywords: [
    "Menu Sampann Alibaug",
    "Seafood in Alibaug",
    "Konkan thali Alibag",
    "Surmai thali Alibaug",
    "Best food in Alibaug",
    "Chaul restaurant menu",
    "Places to eat in Alibaug",
    "Dining near Mandwa Jetty",
  ],
  openGraph: {
    title: "Dining Menu · Fresh Seafood, Konkani Thalis & Tandoor | Sampann Alibaug",
    description:
      "Explore the complete dining menu at Sampann Resort & Restaurant, Chaul, Alibaug. Fresh Surmai, Pomfret, and Prawns thalis, authentic Konkani gravies, Tandoor kebabs, and Continental plates.",
    url: "/menu",
    images: [{ url: "/images/og/seafood-thali.jpg", width: 1200, height: 630, alt: "Fresh seafood thali at Sampann Resort & Restaurant in Alibaug" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dining Menu · Sampann Resort & Restaurant, Alibaug",
    description: "Explore the full menu with authentic Konkani seafood, Maharashtrian thalis, and tandoor favourites.",
    images: ["/images/og/seafood-thali.jpg"],
  },
};

export default async function MenuPage() {
  const categories = await getMenu();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Menu", item: "/menu" },
        ]}
      />

      {categories.length === 0 ? (
        <p className="shell pb-24 pt-40 text-center text-lg text-ink-soft">
          The menu is being updated. Please call us at {site.phone.display} for today&apos;s special dishes.
        </p>
      ) : (
        <MenuBook categories={categories} />
      )}
    </>
  );
}
