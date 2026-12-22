import { pageMeta } from "@/lib/meta";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return pageMeta("সেবা বিস্তারিত", "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — সেবার বিস্তারিত বিবরণ।", "/services/" + slug + "/"); }
import PageRenderer from "@/components/PageRenderer";
export function generateStaticParams(){return [1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(function(n){return {slug:String(n)}})}
export default function Page(){return <PageRenderer/>}
