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
