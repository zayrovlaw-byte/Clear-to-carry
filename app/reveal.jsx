"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Motion layer.
   - Sections rise into place as they enter the viewport, their cards and list
     items cascading in after them.
   - A thin gold progress line tracks reading position; the nav firms up on scroll.
   Progressive enhancement: the hiding rule is scoped to .js-reveal, which only
   this component adds, so without JavaScript the page renders fully visible.
   Re-runs on every route change so pages reached by in-app navigation animate
   too (and never stay hidden). Honours prefers-reduced-motion. */
export default function Reveal() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    root.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.06 }
    );
    const watch = () =>
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((t) => io.observe(t));
    watch();
    // Content rendered after mount (client views, route changes) is picked up too.
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);

  useEffect(() => {
    let bar = document.getElementById("v-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "v-progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
        document.documentElement.classList.toggle("is-scrolled", scrollY > 8);
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [path]);

  return null;
}
