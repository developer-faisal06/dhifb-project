"use client";
/* About stats counter: CountUp.js (the engine behind react-countup), lazy-loaded
   only when the stats section exists. Counts up in Bengali digits when scrolled
   into view (IntersectionObserver), once. Admin values are read from the DOM
   text rendered from D1 settings, so editing stats in admin just works. */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const BN = "০১২৩৪৫৬৭৮৯";
const toBn = (n: number) =>
  Math.round(n)
    .toLocaleString("en-US")
    .replace(/[0-9]/g, (d) => BN[+d]);

export default function StatsCounterFx() {
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname.replace(/\/$/, "") || "/";
    if (path !== "/about" && path !== "/") return;
    let cancelled = false;
    let observer: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    let tries = 0;

    const start = async () => {
      const els = Array.from(
        document.querySelectorAll<HTMLElement>(".aboutStatNum[data-count], .homeStatNum[data-count]")
      );
      if (!els.length) {
        if (++tries < 60 && !cancelled) setTimeout(start, 150);
        return;
      }
      if (els[0].dataset.countFx === "on") return;
      els.forEach((el) => (el.dataset.countFx = "on"));

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { CountUp } = await import("countup.js");
      if (cancelled) return;

      const run = (el: HTMLElement) => {
        const end = parseFloat(el.dataset.count || "0");
        const suffix = el.dataset.suffix || "";
        if (reduced || !end) {
          el.textContent = toBn(end) + suffix;
          return;
        }
        const cu = new CountUp(el, end, {
          duration: 2.4,
          useEasing: true,
          useGrouping: false,
          formattingFn: (n: number) => toBn(n) + suffix,
        });
        if (!cu.error) cu.start();
        else el.textContent = toBn(end) + suffix;
      };

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              run(e.target as HTMLElement);
              observer?.unobserve(e.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      els.forEach((el) => observer?.observe(el));
    };

    start();
    /* re-arm if the about page re-renders (SPA navigation back) */
    mo = new MutationObserver(() => {
      const el = document.querySelector<HTMLElement>(".aboutStatNum[data-count], .homeStatNum[data-count]");
      if (el && el.dataset.countFx !== "on") start();
    });
    const app = document.getElementById("app");
    if (app) mo.observe(app, { childList: true });

    return () => {
      cancelled = true;
      observer?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return null;
}
