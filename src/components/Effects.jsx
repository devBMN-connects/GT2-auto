"use client";

import React, { useEffect, useRef } from "react";

const GRIDS = ".grid-3, .grid-4, .brand-grid, .grid-1-1, .grid-14-1, .grid-1-13, .showcase";
const REVEAL = `main :is(${GRIDS}) > *, main .section-inner > :not(${GRIDS})`;

/**
 * Site-wide motion: scroll progress bar, header shadow, card spotlight and
 * reveal-on-scroll. Reveals use the Web Animations API, so nothing is hidden if
 * scripts fail and React's markup is never touched.
 */
export function Effects() {
  const bar = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const onScroll = () => {
      const max = root.scrollHeight - window.innerHeight;
      bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      root.toggleAttribute("data-scrolled", window.scrollY > 40);
    };
    const onPointer = (e) => {
      const el = e.target.closest?.(".card, .shot, .finder");
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - box.left}px`);
      el.style.setProperty("--my", `${e.clientY - box.top}px`);
      // 3D tilt towards the pointer.
      el.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * 10}deg`);
      el.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 12}deg`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onPointer);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const seen = new WeakSet();
    const held = new Map();

    const hold = (el) => {
      if (!el.parentElement) return; // removed again, e.g. by navigating away
      const index = Array.prototype.indexOf.call(el.parentElement.children, el);
      const animation = el.animate(
        [{ opacity: 0, transform: "perspective(900px) translateY(48px) rotateX(14deg)" }, { opacity: 1, transform: "perspective(900px) translateY(0) rotateX(0)" }],
        { duration: 750, delay: (index % 4) * 90, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
      );
      animation.pause();
      held.set(el, animation);
    };

    const viewport = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          held.get(target)?.play();
          held.delete(target);
          viewport.unobserve(target);
        } else if (!held.has(target)) {
          hold(target);
        }
      }
    });

    // `late` elements arrived after load (navigation, filtering): hide them before
    // they paint. Elements already on screen at load are left alone.
    const scan = (late) => {
      for (const el of document.querySelectorAll(REVEAL)) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (late) hold(el);
        viewport.observe(el);
      }
    };

    scan(false);
    const changes = new MutationObserver(() => scan(true));
    changes.observe(document.body, { childList: true, subtree: true });

    return () => {
      changes.disconnect();
      viewport.disconnect();
      held.forEach((animation) => animation.cancel());
    };
  }, []);

  return <div ref={bar} className="scroll-progress" aria-hidden="true" />;
}
