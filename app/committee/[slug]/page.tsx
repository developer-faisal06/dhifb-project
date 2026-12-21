import { pageMeta } from "@/lib/meta";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return pageMeta("কমিটি সদস্য", "দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) — কমিটি সদস্য বিস্তারিত।", "/committee/" + slug + "/"); }
import PageRenderer from "@/components/PageRenderer";
export function generateStaticParams(){return Array.from({length:30},(_,i)=>({slug:String(i+1)}))}
export default function Page(){return <PageRenderer/>}
