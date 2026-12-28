"use client";
import { useEffect, useRef, useState } from "react";
import "./pistol.css";

/* Scroll-driven 3D sequence on the home page: a generic pistol comes apart into
   the parts of an application, the carry license rises from the core, then it
   is reassembled and holstered. The 3D code loads only when the section gets
   near the screen. Reduced-motion visitors and browsers without WebGL see a
   still image instead. */

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Pistol() {
  const root = useRef(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !hasWebGL()) {
      setStill(true);
      return;
    }
    let api = null, cancelled = false, visible = false;
    const vis = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (api) visible ? api.start() : api.stop();
    });
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import("@/lib/pistol/scene")
        .then(({ mountPistol }) => {
          const go = () => {
            if (cancelled) return;
            api = mountPistol(el);
            el.classList.add("is-live");
            if (visible) api.start();
          };
          "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 200);
        })
        .catch(() => setStill(true));
    }, { rootMargin: "120% 0px" });
    near.observe(el);
    vis.observe(el);
    return () => {
      cancelled = true;
      near.disconnect();
      vis.disconnect();
      api?.dispose();
    };
  }, []);

  if (still) {
    return (
      <section className="v-pistol v-pistol--still" aria-label="Every part of the license, assembled by counsel">
        <div className="v-pistolcap">
          <div className="v-eyebrow">The core</div>
          <h2>And at the center, the part that makes it lawful.</h2>
          <p>Background, training, references, records, the interview. Your license is what holds it together.</p>
        </div>
        <img src="/pistol-still.webp" alt="Illustration of a handgun taken apart, with a carry license at its center" width="1280" height="720" loading="lazy" />
      </section>
    );
  }

  return (
    <section ref={root} className="v-pistol" aria-label="Every part of the license, assembled by counsel">
      <div className="v-pistolstage">
        <canvas data-p="gl" aria-hidden="true" />
        <div className="v-pistolvignette" aria-hidden="true" />
        <div data-p="labels" className="v-pistollabels" aria-hidden="true" />
        <div data-p="cap" className="v-pistolcap in">
          <div data-p="capEye" className="v-eyebrow">Clear to Carry</div>
          <h2 data-p="capH">A handgun is a machine of parts.</h2>
          <p data-p="capP">In New York City, so is the right to carry one.</p>
        </div>
        <div data-p="hint" className="v-pistolhint" aria-hidden="true">Scroll</div>
      </div>
    </section>
  );
}
