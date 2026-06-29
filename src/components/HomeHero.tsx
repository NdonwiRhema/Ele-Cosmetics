import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface HomeHeroProps {
  heroTextRef: React.RefObject<HTMLDivElement | null>;
}

export const HomeHero: React.FC<HomeHeroProps> = ({ heroTextRef }) => {
  return (
    <section className="relative h-screen w-full overflow-hidden flex items-center justify-center bg-black">
      {/* Background Video */}
      <video
        src="/assets/Herovid.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Dark contrast mask */}
      <div className="absolute inset-0 bg-black/55 z-10" />

      {/* Content Overlay */}
      <div
        ref={heroTextRef}
        className="relative z-20 max-w-3xl px-4 text-center flex flex-col items-center space-y-6 md:space-y-8"
      >
        {/* Logo Monogram */}
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border border-white/25 shadow-2xl p-1 bg-black/40 backdrop-blur-sm animate-pulse">
          <img
            src="/assets/logo.png"
            alt="ELE Cosmetics Logo"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-4">
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl text-brand-cream leading-tight font-semibold tracking-wide">
            Reveal Your <br />
            <span className="italic text-brand-gold">Natural Glow</span>
          </h1>

          <p className="font-sans text-xs sm:text-base text-brand-cream/80 max-w-lg mx-auto leading-relaxed">
            Experience true depth. Our Gemini Multimodal AI scans skin values, matching tones, blemishes, and lines to compatible botanical cosmetics.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link
            to="/match-lab"
            className="bg-brand-gold hover:bg-brand-gold/90 text-brand-charcoal py-3 px-8 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg"
          >
            <span>Scan Skin & Match</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/catalog"
            className="border border-white/30 bg-white/5 hover:bg-white/15 text-brand-cream py-3 px-8 font-semibold text-xs uppercase tracking-widest rounded-md transition-colors text-center backdrop-blur-sm"
          >
            Explore Catalog
          </Link>
        </div>
      </div>

      {/* Ambient indicator at bottom */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 text-brand-cream/50 text-[10px] uppercase tracking-widest font-semibold flex flex-col items-center space-y-1.5 animate-bounce">
        <span>Scroll down</span>
        <span className="w-0.5 h-6 bg-brand-cream/30" />
      </div>
    </section>
  );
};
