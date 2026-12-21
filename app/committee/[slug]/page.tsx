import PageRenderer from "@/components/PageRenderer";
export function generateStaticParams(){return Array.from({length:30},(_,i)=>({slug:String(i+1)}))}
export default function Page(){return <PageRenderer/>}
