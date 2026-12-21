import { pageMeta } from "@/lib/meta";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return pageMeta("প্রকল্প", "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — প্রকল্প বিস্তারিত।", "/projects/" + slug + "/"); }
import PageRenderer from "@/components/PageRenderer";
export function generateStaticParams(){return [{"slug": "winter-clothing-2026"}, {"slug": "free-book-distribution"}, {"slug": "tinoti-shikkha"}, {"slug": "quiz-competition"}, {"slug": "islamic-conference"}, {"slug": "education-plan"}, {"slug": "office-equipment"}]}
export default function Page(){return <PageRenderer/>}
