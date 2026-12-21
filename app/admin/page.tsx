import { pageMeta } from "@/lib/meta";
export const metadata = { ...pageMeta("অ্যাডমিন", "অ্যাডমিন প্যানেল।", "/admin/"), robots: { index: false, follow: false } };
import PageRenderer from "@/components/PageRenderer";
export default function Page(){return <PageRenderer/>}
