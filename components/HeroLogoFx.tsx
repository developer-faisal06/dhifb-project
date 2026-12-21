"use client";
/* Hero logo full animation: GSAP entrance/float/tilt/parallax + tsParticles sparkles.
   Libraries are lazy-loaded (dynamic import) only on the home page, only when the
   hero logo exists, and skipped entirely for prefers-reduced-motion. */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function HeroLogoFx() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    let tries = 0;

    const start = async () => {
      const wrap = document.querySelector<HTMLElement>(".heroImgWrap");
      if (!wrap) {
        if (++tries < 60 && !cancelled) setTimeout(start, 150);
        return;
      }
      if (wrap.dataset.fx === "on") return;
      wrap.dataset.fx = "on";
      wrap.classList.add("gsap-on");

      const [{ gsap }, { ScrollTrigger }, { tsParticles }, { loadSlim }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("@tsparticles/engine"),
          import("@tsparticles/slim"),
        ]);
      if (cancelled || !document.body.contains(wrap)) return;
      gsap.registerPlugin(ScrollTrigger);

      const img = wrap.querySelector<HTMLElement>(".heroImg");
      const ring = wrap.querySelector<HTMLElement>(".heroRing2");
      const orbit = wrap.querySelector<HTMLElement>(".heroOrbit");
      const spark = wrap.querySelector<HTMLElement>(".heroSpark");
      const halo = wrap.querySelector<HTMLElement>(".heroHalo");
      const shadow = wrap.querySelector<HTMLElement>(".heroShadow");
      const small = window.innerWidth < 560;

      const ctx = gsap.context(() => {
        /* entrance choreography */
        const tl = gsap.timeline({ defaults: { ease: "back.out(1.6)" } });
        tl.fromTo(wrap, { opacity: 0, scale: 0.7, rotation: -8, y: 40 },
            { opacity: 1, scale: 1, rotation: 0, y: 0, duration: 1.15 })
          .fromTo([ring, orbit], { opacity: 0, scale: 0.8 },
            { opacity: 1, scale: 1, duration: 0.9, stagger: 0.12, ease: "power3.out" }, "-=0.7")
          .fromTo(halo, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: "power2.out" }, "-=0.8");

        /* endless float + breathing scale on the logo itself */
        if (img) {
          gsap.to(img, { y: -14, rotation: 1.2, scale: 1.02, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
          gsap.to(img, {
            boxShadow:
              "0 34px 74px rgba(0,0,0,.46),0 0 0 10px rgba(201,162,39,.14),0 0 84px rgba(245,214,123,.66)",
            duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1,
          });
        }
        if (shadow) gsap.to(shadow, { scaleX: 0.8, opacity: 0.45, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
        if (halo) gsap.to(halo, { rotation: 360, duration: 26, ease: "none", repeat: -1 });
        if (ring) gsap.to(ring, { rotation: -360, duration: 30, ease: "none", repeat: -1 });
        if (orbit) gsap.to(orbit, { rotation: 360, duration: 18, ease: "none", repeat: -1 });
        if (spark) gsap.to(spark, { rotation: -360, duration: 40, ease: "none", repeat: -1 });

        /* scroll parallax */
        gsap.to(wrap, {
          y: -34, ease: "none",
          scrollTrigger: { trigger: wrap, start: "top 70%", end: "bottom top", scrub: 0.6 },
        });
      }, wrap);

      /* 3D tilt following mouse / touch */
      gsap.set(wrap, { transformPerspective: 900 });
      const rX = gsap.quickTo(wrap, "rotationX", { duration: 0.55, ease: "power3.out" });
      const rY = gsap.quickTo(wrap, "rotationY", { duration: 0.55, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const r = wrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rY(px * 14); rX(-py * 12);
      };
      const onLeave = () => { rX(0); rY(0); };
      wrap.addEventListener("pointermove", onMove);
      wrap.addEventListener("pointerleave", onLeave);
      wrap.addEventListener("pointerup", onLeave);

      /* tsParticles gold/emerald sparkles around the logo */
      let container: { destroy: () => void; pause: () => void; play: () => void } | undefined;
      const conn = (navigator as any).connection;
      const lowEnd = conn?.saveData || /2g/.test(conn?.effectiveType || "") || (navigator.hardwareConcurrency || 8) <= 4;
      try {
        if (lowEnd) throw new Error("skip particles on low-end");
        await loadSlim(tsParticles);
        if (!cancelled && document.getElementById("heroParticles")) {
          container = (await tsParticles.load({
            id: "heroParticles",
            options: {
              fullScreen: { enable: false },
              fpsLimit: 30,
              detectRetina: false,
              background: { color: "transparent" },
              particles: {
                number: { value: small ? 16 : 36, density: { enable: false } },
                color: { value: ["#f5d67b", "#fff7d6", "#a7f3d0", "#c9a227"] },
                shape: { type: ["circle", "star"] },
                opacity: {
                  value: { min: 0.15, max: 0.95 },
                  animation: { enable: true, speed: 1.4, sync: false },
                },
                size: {
                  value: { min: 1, max: 3.4 },
                  animation: { enable: true, speed: 2.2, sync: false },
                },
                move: {
                  enable: true, speed: 0.55, direction: "none", random: true,
                  straight: false, outModes: { default: "out" },
                },
                links: { enable: false },
              },
              interactivity: {
                events: {
                  onHover: { enable: !small, mode: "bubble" },
                  onClick: { enable: true, mode: "push" },
                },
                modes: {
                  bubble: { distance: 90, size: 5, duration: 1.4, opacity: 1 },
                  push: { quantity: 5 },
                },
              },
            },
          })) as typeof container;
        }
      } catch { /* particles are decorative; CSS sparkles remain */ }

      /* pause everything while hero is off-screen (battery / low-end phones) */
      const io = new IntersectionObserver(
        (es) => es.forEach((e) => {
          if (e.isIntersecting) { gsap.globalTimeline.play(); container?.play(); }
          else { container?.pause(); }
        }),
        { threshold: 0.02 }
      );
      io.observe(wrap);

      cleanup = () => {
        io.disconnect();
        wrap.removeEventListener("pointermove", onMove);
        wrap.removeEventListener("pointerleave", onLeave);
        wrap.removeEventListener("pointerup", onLeave);
        container?.destroy();
        ctx.revert();
        delete wrap.dataset.fx;
        wrap.classList.remove("gsap-on");
      };
    };

    const t = setTimeout(start, 900);
    return () => { cancelled = true; clearTimeout(t); cleanup?.(); };
  }, [pathname]);

  return null;
}
