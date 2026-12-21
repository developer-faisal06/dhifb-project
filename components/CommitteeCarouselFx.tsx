"use client";
/* About committee carousel: native scroll-snap track + arrows, dots,
   autoplay (pause on hover/touch/focus), smooth scrolling. */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function CommitteeCarouselFx() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.replace(/\/$/, "") !== "/about") return;
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    let mo: MutationObserver | undefined;
    let tries = 0;
    const cleanups: Array<() => void> = [];

    const start = () => {
      const root = document.querySelector<HTMLElement>(".commCarousel");
      const track = root?.querySelector<HTMLElement>(".commTrack");
      if (!root || !track) {
        if (++tries < 60 && !cancelled) setTimeout(start, 150);
        return;
      }
      if (root.dataset.fx === "on") return;
      root.dataset.fx = "on";

      const cards = Array.from(track.children) as HTMLElement[];
      const prev = root.querySelector<HTMLButtonElement>(".commPrev");
      const next = root.querySelector<HTMLButtonElement>(".commNext");
      const dotsWrap = root.querySelector<HTMLElement>(".commDots");
      const step = () => {
        const card = cards[0];
        if (!card) return track.clientWidth;
        const gap = parseFloat(getComputedStyle(track).columnGap || "16") || 16;
        return card.getBoundingClientRect().width + gap;
      };
      const pageCount = () =>
        Math.max(1, Math.round(track.scrollWidth / track.clientWidth));
      const current = () =>
        Math.min(pageCount() - 1, Math.round(track.scrollLeft / track.clientWidth));

      const renderDots = () => {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = "";
        for (let i = 0; i < pageCount(); i++) {
          const d = document.createElement("button");
          d.type = "button";
          d.className = "commDot" + (i === current() ? " on" : "");
          d.setAttribute("aria-label", `কমিটি পেজ ${i + 1}`);
          d.addEventListener("click", () =>
            track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" })
          );
          dotsWrap.appendChild(d);
        }
      };
      const sync = () => {
        if (!dotsWrap) return;
        Array.from(dotsWrap.children).forEach((d, i) =>
          d.classList.toggle("on", i === current())
        );
      };
      const go = (dir: number) => {
        const max = track.scrollWidth - track.clientWidth - 4;
        if (dir > 0 && track.scrollLeft >= max)
          track.scrollTo({ left: 0, behavior: "smooth" });
        else if (dir < 0 && track.scrollLeft <= 4)
          track.scrollTo({ left: max, behavior: "smooth" });
        else track.scrollBy({ left: dir * step() * (window.innerWidth < 640 ? 2 : 1), behavior: "smooth" });
      };
      const onPrev = () => go(-1);
      const onNext = () => go(1);
      prev?.addEventListener("click", onPrev);
      next?.addEventListener("click", onNext);
      track.addEventListener("scroll", sync, { passive: true });
      window.addEventListener("resize", renderDots);
      cleanups.push(() => {
        prev?.removeEventListener("click", onPrev);
        next?.removeEventListener("click", onNext);
        track.removeEventListener("scroll", sync);
        window.removeEventListener("resize", renderDots);
      });
      renderDots();

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced) {
        let paused = false;
        const pause = () => (paused = true);
        const resume = () => (paused = false);
        root.addEventListener("mouseenter", pause);
        root.addEventListener("mouseleave", resume);
        root.addEventListener("touchstart", pause, { passive: true });
        root.addEventListener("touchend", resume, { passive: true });
        root.addEventListener("focusin", pause);
        root.addEventListener("focusout", resume);
        timer = setInterval(() => {
          if (!paused && !document.hidden && document.body.contains(root)) go(1);
        }, 3600);
        cleanups.push(() => {
          root.removeEventListener("mouseenter", pause);
          root.removeEventListener("mouseleave", resume);
          root.removeEventListener("touchstart", pause);
          root.removeEventListener("touchend", resume);
          root.removeEventListener("focusin", pause);
          root.removeEventListener("focusout", resume);
        });
      }
    };

    start();
    mo = new MutationObserver(() => {
      const root = document.querySelector<HTMLElement>(".commCarousel");
      if (root && root.dataset.fx !== "on") start();
    });
    const app = document.getElementById("app");
    if (app) mo.observe(app, { childList: true });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      mo?.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return null;
}
