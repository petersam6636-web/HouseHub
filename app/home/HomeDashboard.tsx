"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutHouseHub from "@/components/About";
import FeatureVisual from "@/components/Features";
import TestimonialSection from "@/components/Testimony";
import Footer from "@/components/Footer";

gsap.registerPlugin(ScrollToPlugin);

export default function HomePage() {
  useLayoutEffect(() => {
    function scrollToSection(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;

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

    document.addEventListener("click", scrollToSection);
    return () => document.removeEventListener("click", scrollToSection);
  }, []);

  return (
    <>
      <Header />
      <HeroSection />
      <AboutHouseHub />
      <FeatureVisual />
      <TestimonialSection />
      <Footer />
    </>
  );
}