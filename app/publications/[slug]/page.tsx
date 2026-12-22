import { pageMeta } from "@/lib/meta";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return pageMeta("দাওয়াহ প্রকাশনা", "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — দাওয়াহ প্রকাশনা বিস্তারিত।", "/publications/" + slug + "/"); }
import PageRenderer from "@/components/PageRenderer";
export function generateStaticParams(){return [{"slug": "salat-shikkha"}, {"slug": "tinoti-shikkha-book"}, {"slug": "aqeedah-demo"}, {"slug": "ramadan-demo"}, {"slug": "zakat-demo"}, {"slug": "children-demo"}, {"slug": "dua-demo"}, {"slug": "youth-demo"}]}
export default function Page(){return <PageRenderer/>}
