import type { Metadata, Viewport } from "next";
export const viewport: Viewport = { themeColor: "#065F46", width: "device-width", initialScale: 1 };
import "./globals.css";
import { TopBar, Header, Footer } from "@/components/Shell";
import { SITE_URL, SITE_NAME, SITE_DESC, OG_IMAGE, FEATURE_IMAGE } from "@/lib/meta";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} | DHIFB`,
  description: SITE_DESC,
  keywords: [
    "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ", "DHIFB", "Darul Hadeeth Islamic Foundation Bangladesh",
    "কামদেবপুর", "বিরল", "দিনাজপুর", "ইসলামিক ফাউন্ডেশন", "কুরআন ও সহীহ হাদীস", "দাওয়াহ",
    "বই প্রকাশনা", "বিনামূল্যে বই বিতরণ", "মানবিক সেবা", "শীতবস্ত্র বিতরণ", "ইসলামি শিক্ষা",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: `${SITE_URL}/` },
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | DHIFB`,
    description: SITE_DESC,
    url: `${SITE_URL}/`,
    images: [OG_IMAGE, FEATURE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | DHIFB`,
    description: SITE_DESC,
    images: [FEATURE_IMAGE.url],
  },
  icons: { icon: "/img/favicon.png", shortcut: "/img/favicon.png", apple: "/img/logo-192.webp" },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  alternateName: ["DHIFB", "Darul Hadeeth Islamic Foundation Bangladesh"],
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/img/logo.webp`,
  image: OG_IMAGE.url,
  description: SITE_DESC,
  slogan: "অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে",
  telephone: "+8801744-976077",
  address: {
    "@type": "PostalAddress",
    streetAddress: "কামদেবপুর বাজার",
    addressLocality: "বিরল",
    addressRegion: "দিনাজপুর",
    postalCode: "5210",
    addressCountry: "BD",
  },
  sameAs: [
    "https://www.facebook.com/dhifb",
    "https://www.instagram.com/darulhadeethtv",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preload" href="/api/bootstrap?lite=1" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/img/logo.webp" as="image" fetchPriority="high" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Noto+Serif+Bengali:wght@700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <TopBar />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
