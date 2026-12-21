import type { Metadata } from "next";

export const SITE_URL = "https://dhifb.pages.dev";
export const SITE_NAME = "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ";
export const SITE_DESC =
  "কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০ভিত্তিক দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — কুরআন ও সহীহ হাদীসভিত্তিক শিক্ষা, দাওয়াহ, বই প্রকাশনা, বিনামূল্যে বই বিতরণ ও মানবিক সেবামূলক প্রতিষ্ঠান। অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে।";
export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.jpg`,
  width: 1200,
  height: 630,
  alt: "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে",
};
export const FEATURE_IMAGE = {
  url: `${SITE_URL}/feature-image.jpg`,
  width: 1200,
  height: 675,
  alt: OG_IMAGE.alt,
};

export function pageMeta(title: string, description: string, path: string): Metadata {
  const fullTitle = `${title} | ${SITE_NAME} (DHIFB)`;
  const url = `${SITE_URL}${path}`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "bn_BD",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url,
      images: [OG_IMAGE, FEATURE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [FEATURE_IMAGE.url],
    },
  };
}
