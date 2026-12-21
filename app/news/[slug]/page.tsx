import { pageMeta } from "@/lib/meta";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return pageMeta("খবর", "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — খবর বিস্তারিত।", "/news/" + slug + "/"); }
import PageRenderer from "@/components/PageRenderer";
export function generateStaticParams(){return [{"slug": "computer-camera"}, {"slug": "winter-2026"}, {"slug": "al-falah-class"}, {"slug": "mahasammelan-2026"}, {"slug": "tinoti-book"}, {"slug": "free-book"}, {"slug": "school-plan"}, {"slug": "quiz-2025"}]}
export default function Page(){return <PageRenderer/>}
