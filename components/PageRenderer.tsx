"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import HeroLogoFx from "./HeroLogoFx";
import StatsCounterFx from "./StatsCounterFx";
import CommitteeCarouselFx from "./CommitteeCarouselFx";

let booted = false;

export default function PageRenderer() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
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
    <main id="app">
      <section>
        <div className="wrap">
          <div className="grid">
            <div className="skel" />
            <div className="skel" />
            <div className="skel" />
          </div>
        </div>
      </section>
    </main>
    </>
  );
}
