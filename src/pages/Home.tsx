import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useApp } from "../context/AppContext";
import { HomeHero } from "../components/HomeHero";
import { HomePillars } from "../components/HomePillars";
import { HomeCallout } from "../components/HomeCallout";
import { HomeFormulations } from "../components/HomeFormulations";

// Register ScrollTrigger to fix GSAP warning
gsap.registerPlugin(ScrollTrigger);

export const Home: React.FC = () => {
  const { products } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);

  // GSAP luxury load animations
  useGSAP(
    () => {
      // Entrance animation for Hero Content
      gsap.fromTo(
        heroTextRef.current,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.5, ease: "power4.out", delay: 0.3 }
      );

      // Scroll reveal animations for sections
      gsap.from(".reveal-item", {
        opacity: 0,
        y: 40,
        duration: 1.2,
        stagger: 0.25,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".reveal-trigger",
          start: "top 80%"
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="w-full">
      <HomeHero heroTextRef={heroTextRef} />
      <HomePillars />

      {/* Container for Centered Editorial Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 space-y-20 md:space-y-32">
        <HomeCallout />
        <HomeFormulations products={products} />
      </div>
    </div>
  );
};
