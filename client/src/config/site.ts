/**
 * Business facts shown on the site. Only verified values belong here —
 * everything below comes from the restaurant's own printed menu. Leave a
 * field null rather than guessing; the UI hides anything that is null.
 */
export const site = {
  name: "Sampann",
  legalName: "Sampann Resort & Restaurant",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sampannalibaug.com",
  locality: "Chaul, Alibag",
  streetAddress: "Alibag-Revadanda Road, Chaul",
  postalCode: "402203",
  region: "Maharashtra",
  country: "IN",
  geo: {
    latitude: 18.5635,
    longitude: 72.9272,
  },
  priceRange: "₹₹",
  phone: { display: "+91 99605 90302", tel: "+919960590302" },
  /** Table enquiries go to this WhatsApp number (country code, no "+"), the same as the phone. */
  whatsapp: "919960590302",
  /** No public email address supplied yet. */
  email: null as string | null,
  instagram: { handle: "@sampann.alibag", url: "https://www.instagram.com/sampann.alibag/" },
  /** Operational timings: 9:00 am to 11:00 pm (23:00) daily. */
  openingHours: [{ days: "Monday – Sunday", hours: "9:00 am – 11:00 pm" }],
  openingHoursSpecification: [
    {
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "23:00",
    },
  ],
  /** Map search for the business name and locality (not a hand-placed pin). */
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sampann+Resort+%26+Restaurant+Chaul+Alibag",
  mapsEmbedUrl: "https://www.google.com/maps?q=Sampann+Resort+%26+Restaurant,+Chaul,+Alibag&output=embed",
  /** From the menu: "We also host". */
  events: ["Banquet Hall", "Party Order", "Engagement", "Wedding", "Birthday"],
  /** From the menu's welcome page. */
  cuisines: ["Indian", "Tandoor", "Oriental", "Continental", "Konkan", "Seafood"],
  gstNote: "All prices in ₹. 5% GST applicable.",
  /** Directions and transit accessibility */
  directions: {
    fromMandwaJetty: "From Mandwa Jetty (ferries from Gateway of India / Bhaucha Dhakka), drive south along the Alibag-Rewas Road through Alibag town to the Alibag-Revadanda Road in Chaul (~32 km, 50–60 mins).",
    fromAlibagTown: "From Alibag bus station or town centre, follow the Alibag-Revadanda Road south towards Chaul (~14 km, 20–25 mins).",
    fromMumbaiRoad: "From Mumbai/Navi Mumbai via Mumbai-Goa Highway (NH 66) or Atal Setu (MTHL) through Pen and Vadkhal Naka towards Alibag, then continue to Chaul.",
  },
} as const;

/**
 * Reservation request rules. The time window is a sanity bound for the form,
 * NOT published opening hours — adjust to the restaurant's real hours.
 */
export const reservationRules = {
  timeZone: "Asia/Kolkata",
  utcOffsetMinutes: 330,
  firstSlot: "09:00",
  lastSlot: "22:30",
  slotMinutes: 30,
  minLeadMinutes: 60,
  maxDaysAhead: 90,
  minGuests: 1,
  /** Larger parties are directed to call (banquet / party enquiries). */
  maxGuests: 20,
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;
