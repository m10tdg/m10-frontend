import { useEffect, type CSSProperties, type RefObject } from "react";

/** Typed helper for passing CSS custom properties through `style`. */
export const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;

/**
 * Page-wide motion runtime, mounted once in RootLayout:
 *  - scroll reveal for any element with [data-reveal] (adds .is-in when visible)
 *  - pointer spotlight for any element with .spot (sets --mx / --my)
 */
export function useMotionRuntime() {
  useEffect(() => {
    const root = document.documentElement;

    // Scroll reveal
    let observer: IntersectionObserver | null = null;
    let mutations: MutationObserver | null = null;

    if (!prefersReducedMotion() && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );

      const scan = (scope: ParentNode) => {
        scope.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
          observer?.observe(el);
        });
      };

      scan(document);
      root.classList.add("reveal-armed");

      mutations = new MutationObserver((records) => {
        for (const record of records) {
          record.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return;
            if (node.matches("[data-reveal]")) observer?.observe(node);
            scan(node);
          });
        }
      });
      mutations.observe(document.body, { childList: true, subtree: true });
    }

    // Pointer spotlight (delegated, rAF-throttled)
    let frame = 0;
    let lastEvent: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      const e = lastEvent;
      if (!e || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>(".spot");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    const onPointerMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    if (finePointer()) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      observer?.disconnect();
      mutations?.disconnect();
      root.classList.remove("reveal-armed");
      window.removeEventListener("pointermove", onPointerMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}

/** Soft opacity fade of the page content on every route change. */
export function useRouteFade(ref: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof el.animate !== "function") return;
    // Opacity only: a transform here would break sticky sidebars and fixed dialogs.
    const animation = el.animate([{ opacity: 0.001 }, { opacity: 1 }], {
      duration: 260,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    });
    return () => animation.cancel();
  }, [ref, key]);
}

/**
 * Gentle "camera" for showcase blocks: writes --px / --py (-1..1) from the pointer
 * position over the element, and --scroll-y / --scroll-tilt from how far the
 * element has scrolled past the top of the viewport.
 */
export function usePointerParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let frame = 0;
    let px = 0;
    let py = 0;

    const write = () => {
      frame = 0;
      el.style.setProperty("--px", px.toFixed(3));
      el.style.setProperty("--py", py.toFixed(3));

      const rect = el.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
      el.style.setProperty("--scroll-y", (progress * -40).toFixed(1));
      el.style.setProperty("--scroll-tilt", `${(progress * 6).toFixed(2)}deg`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(write);
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      py = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      px = Math.max(-1, Math.min(1, px));
      py = Math.max(-1, Math.min(1, py));
      schedule();
    };
    const onLeave = () => {
      px = 0;
      py = 0;
      schedule();
    };

    if (finePointer()) {
      el.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);
}
