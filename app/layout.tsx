import type { Metadata, Viewport } from "next";
export const viewport: Viewport = { themeColor: "#065F46", width: "device-width", initialScale: 1 };
import "./globals.css";
import { TopBar, Header, Footer } from "@/components/Shell";

export const metadata: Metadata = {
  title: "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ | DHIFB",
  description:
    "কামদেবপুর, বিরল, দিনাজপুরভিত্তিক দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ — কুরআন ও সহীহ হাদীসভিত্তিক শিক্ষা, দাওয়াহ, বই প্রকাশনা, বিনামূল্যে বই বিতরণ ও মানবিক সেবামূলক প্রতিষ্ঠান।",
  openGraph: {
    title: "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ | DHIFB",
    description: "অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবা।",
    type: "website",
    images: ["https://dhifb.pages.dev/img/logo.webp"],
    url: "https://dhifb.pages.dev/",
  },
  twitter: { card: "summary", images: ["https://dhifb.pages.dev/img/logo.webp"] },
  icons: { icon: "/img/favicon.png", apple: "/img/logo-192.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700;800&display=swap"
          rel="stylesheet"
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
