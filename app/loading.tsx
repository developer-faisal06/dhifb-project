import Skeleton from "@/components/Skeleton";

// Route-segment loading UI: Next shows this while a route chunk loads.
// Prefetched/instant navigation skips it entirely (no added delay).
export default function Loading() {
  return <Skeleton variant="cards" />;
}
