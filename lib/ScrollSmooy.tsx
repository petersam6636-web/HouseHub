"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";

import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

export default function ScrollSmooy() {
  useLayoutEffect(() => {
    function scrollToAnchor(event: MouseEvent) {
      if (
        !(event.target instanceof Element) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.hash.length < 2) return;

      const target = document.getElementById(
        decodeURIComponent(link.hash.slice(1))
      );
      if (!target) return;

      event.preventDefault();
      window.history.pushState(null, "", link.hash);
      gsap.to(window, {
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
        scrollTo: { y: target, offsetY: 80, autoKill: true },
      });
    }

    document.addEventListener("click", scrollToAnchor);
    return () => document.removeEventListener("click", scrollToAnchor);
  }, []);

  return null;
}
