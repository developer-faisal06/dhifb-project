"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import HeroLogoFx from "./HeroLogoFx";
import StatsCounterFx from "./StatsCounterFx";
import CommitteeCarouselFx from "./CommitteeCarouselFx";
import Skeleton, { skelVariantFor } from "./Skeleton";

let booted = false;

// Skeleton markup string for route transitions (mirrors components/Skeleton.tsx).
function skeletonHtml(path: string): string {
  const v = skelVariantFor(path);
  const line = (c: string) => `<div class="skelLine ${c}"></div>`;
  const hero =
    v === "home"
      ? `<div class="skelHero"><div class="wrap">${line("gold w30")}${line("light big w70")}${line("light big w50")}${line("light w60")}<div class="skelBtns"><div class="skelBtn"></div><div class="skelBtn ghost"></div></div></div></div>`
      : `<div class="skelPageHero"><div class="wrap">${line("gold w30 center")}${line("light big w50 center")}${line("light w40 center")}</div></div>`;
  let body = "";
  if (v === "detail") {
    body = `<div class="skelDetail"><div class="skelImg wide"></div>${line("title w70")}${line("w80")}${line("w70")}${line("w80")}${line("short")}${line("title w40")}${line("w80")}${line("w70")}${line("short")}<div class="skelBtns"><div class="skelBtn"></div><div class="skelBtn ghost"></div></div></div>`;
  } else if (v === "list") {
    body = `<div class="skelList">${Array.from({ length: 6 })
      .map(
        () =>
          `<div class="skelRow"><div class="skelDot"></div><div class="skelRowBody">${line("w70")}${line("w50")}</div><div class="skelPill"></div></div>`
      )
      .join("")}</div>`;
  } else {
    body = `<div class="skelHead">${line("gold w30 center")}${line("title w50 center")}</div><div class="skelGrid">${Array.from(
      { length: 6 }
    )
      .map(
        () =>
          `<div class="skelCard"><div class="skelImg"></div>${line("title w80")}${line("w70")}${line("short")}<div class="skelBtn"></div></div>`
      )
      .join("")}</div>`;
  }
  return `<span class="skelSr" role="status">লোড হচ্ছে…</span><div class="skelWrap" aria-hidden="true">${hero}<section><div class="wrap">${body}</div></section></div>`;
}

export default function PageRenderer() {
  const pathname = usePathname();
  const router = useRouter();
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (navTimer.current) { clearTimeout(navTimer.current); navTimer.current = null; }
    import("@/lib/site").then((m) => {
      if (!booted) { booted = true; m.bootSite(); }
      else { m.renderSite(); window.scrollTo(0, 0); }
    });
  }, [pathname]);

  useEffect(() => {
    // SPA-instant navigation: prefetch every route chunk when idle,
    // and any link the user hovers/touches before tapping.
    const routes = ["/", "/about", "/activities", "/projects", "/publications", "/news", "/gallery", "/contact", "/donate", "/monthly-donor", "/volunteer", "/committee", "/departments", "/director", "/education", "/library", "/goals", "/faq", "/video"];
    const idle = (window as any).requestIdleCallback || ((cb: any) => setTimeout(cb, 600));
    const t = idle(() => routes.forEach((r) => { try { router.prefetch(r); } catch {} }), { timeout: 3000 });
    const warm = (e: Event) => {
      const a = (e.target as HTMLElement).closest?.("a");
      const href = a?.getAttribute("href");
      if (href && href.startsWith("/") && !a?.hasAttribute("target")) { try { router.prefetch(href); } catch {} }
    };
    document.addEventListener("mouseover", warm, { passive: true });
    document.addEventListener("touchstart", warm, { passive: true });
    return () => { document.removeEventListener("mouseover", warm); document.removeEventListener("touchstart", warm); };
  }, [router]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (href && href.startsWith("/") && !a.hasAttribute("target")) {
        e.preventDefault();
        (window as any).closeMenu?.();
        const target = href.split("#")[0].replace(/\/$/, "") || "/";
        const here = location.pathname.replace(/\/$/, "") || "/";
        if (target !== here) {
          // Skeleton only if navigation actually takes a moment (>140ms,
          // e.g. slow network chunk) — instant/prefetched nav never flashes it
          // and is never delayed by it.
          if (navTimer.current) clearTimeout(navTimer.current);
          navTimer.current = setTimeout(() => {
            const app = document.getElementById("app");
            if (app && (location.pathname.replace(/\/$/, "") || "/") === here) {
              app.setAttribute("aria-busy", "true");
              app.innerHTML = skeletonHtml(target);
              window.scrollTo(0, 0);
            }
          }, 140);
        }
        router.push(href);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router]);

  return (
    <>
    <HeroLogoFx />
    <StatsCounterFx />
    <CommitteeCarouselFx />
    <Skeleton variant={skelVariantFor(pathname || "/")} />
    </>
  );
}
