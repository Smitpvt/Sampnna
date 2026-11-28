/**
 * The menu book shows the printed menu exactly: each page is a render of a
 * page of Sampann_Menu_v8.pdf, stored as public/menu-pdf/page-NN.jpg
 * (rendered at 170 dpi with pdftoppm). To update the menu, re-render the new
 * PDF into that folder and update PDF_PAGE_COUNT and PDF_SECTIONS.
 */

export type Mode = "spread" | "single";

export const PDF_PAGE_COUNT = 32;

export const pdfPageSrc = (n: number) => `/menu-pdf/page-${String(n).padStart(2, "0")}.jpg`;

/** The sections listed on the printed contents page, with their page numbers. Slugs match the menu data's categories. */
export const PDF_SECTIONS: { slug: string; name: string; page: number }[] = [
  { slug: "coastal-appetizers", name: "Coastal Appetizers", page: 5 },
  { slug: "flavours-of-the-konkan", name: "Flavours of the Konkan", page: 6 },
  { slug: "sampann-special-thalis", name: "Sampann Special Thalis", page: 6 },
  { slug: "breakfast", name: "Breakfast", page: 8 },
  { slug: "indian-appetizer", name: "Indian Appetizer", page: 10 },
  { slug: "salad", name: "Salad", page: 11 },
  { slug: "hot-beverages", name: "Hot Beverages", page: 12 },
  { slug: "cold-beverages", name: "Cold Beverages", page: 12 },
  { slug: "soup", name: "Soup", page: 13 },
  { slug: "pizza", name: "Pizza", page: 14 },
  { slug: "sandwich-and-burgers", name: "Sandwich & Burgers", page: 15 },
  { slug: "continental-starter", name: "Continental Starter", page: 15 },
  { slug: "continental-main-course", name: "Continental Main Course", page: 16 },
  { slug: "tandoor-temptation", name: "Tandoor Temptation", page: 20 },
  { slug: "indian-main-course", name: "Indian Main Course", page: 22 },
  { slug: "indian-breads", name: "Indian Breads", page: 25 },
  { slug: "oriental-starter", name: "Oriental Starter", page: 26 },
  { slug: "dim-sums-and-momos", name: "Dim Sums & Momos", page: 27 },
  { slug: "oriental-main-course", name: "Oriental Main Course", page: 27 },
  { slug: "rice-and-biryani", name: "Rice & Biryani", page: 29 },
  { slug: "dal", name: "Dal", page: 29 },
  { slug: "mocktail", name: "Mocktail", page: 30 },
  { slug: "milkshake", name: "Milkshake", page: 30 },
  { slug: "desserts", name: "Desserts", page: 31 },
];

/** Section slugs from the earlier menu, so old links still open at the right page. */
const ALIASES: Record<string, string> = {
  "maharashtrian-thali": "sampann-special-thalis",
  "tawa-special": "coastal-appetizers",
  beverages: "hot-beverages",
  steamed: "dim-sums-and-momos",
};

/** 1-based printed page for a website category slug or a printed section slug. */
export function pageForSlug(slug: string | null | undefined): number | null {
  if (!slug) return null;
  const key = ALIASES[slug] ?? slug;
  return PDF_SECTIONS.find((sec) => sec.slug === key)?.page ?? null;
}

/** Printed section that a 1-based page belongs to (the last one starting on or before it). */
export function sectionForPage(page: number) {
  let found: (typeof PDF_SECTIONS)[number] | null = null;
  for (const sec of PDF_SECTIONS) if (sec.page <= page) found = sec;
  return found;
}
