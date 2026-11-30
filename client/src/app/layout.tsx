import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Script from "next/script";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { GlobalJsonLd } from "@/components/seo/JsonLd";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { site } from "@/config/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const description =
  "Sampann Resort & Restaurant in Chaul, Alibaug — Experience authentic Konkani seafood, Indian, Tandoor, and Continental dining in a serene brick-arched ambience. Ideal for weekend getaways, family dining, and banquet celebrations.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Sampann — Resort & Restaurant in Chaul, Alibaug | Dining & Weekend Getaway",
    template: "%s · Sampann Resort & Restaurant, Alibaug",
  },
  description,
  applicationName: site.legalName,
  keywords: [
    "Resort in Alibaug",
    "Restaurant in Alibaug",
    "Best resort in Alibaug",
    "Places to stay in Alibaug",
    "Weekend getaway in Alibaug",
    "Family resort in Alibaug",
    "Restaurant near Mandwa Jetty",
    "Konkan seafood Alibaug",
    "Dining in Alibaug",
    "Chaul Alibag restaurants",
  ],
  authors: [{ name: site.legalName, url: site.url }],
  creator: site.legalName,
  publisher: site.legalName,
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  openGraph: {
    type: "website",
    siteName: site.legalName,
    locale: "en_IN",
    title: "Sampann — Resort & Restaurant in Chaul, Alibaug | Dining & Weekend Getaway",
    description,
    url: site.url,
    images: [
      {
        url: "/images/og/dining-room-arches.jpg",
        width: 1200,
        height: 630,
        alt: "Sampann Resort & Restaurant dining room with brick arches in Chaul, Alibaug",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sampann — Resort & Restaurant in Chaul, Alibaug",
    description,
    images: ["/images/og/dining-room-arches.jpg"],
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: ["google6a191f5ba14becc7", "google6a191f5ba14becc7.html"],
  },
};

export const viewport: Viewport = {
  themeColor: "#272622",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${manrope.variable}`}>
      <head>
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WQP44F8J');`,
          }}
        />
      </head>
      <body className="min-h-dvh overflow-x-clip">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WQP44F8J"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-charcoal focus:px-4 focus:py-3 focus:text-ivory"
        >
          Skip to content
        </a>
        <GlobalJsonLd />
        <MotionProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
