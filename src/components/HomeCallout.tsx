import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export const HomeCallout: React.FC = () => {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
      <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border border-brand-charcoal/5 order-2 lg:order-1">
        <img
          src="/assets/matte_lipstick.png"
          alt="Velvet Lips Swiper Display"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="space-y-6 text-left order-1 lg:order-2">
        <div className="inline-block bg-brand-gold/15 px-3 py-1 text-brand-gold text-[10px] uppercase font-bold tracking-wider rounded-sm">
          Intuitive Discovery
        </div>
        <h2 className="font-serif text-3xl font-semibold text-brand-charcoal leading-tight">
          Curate Your Vanity <br />
          With a Swipe
        </h2>
        <p className="text-sm text-brand-charcoal/60 leading-relaxed font-sans">
          Ready to find your match? Launch our unified Match Lab skin evaluator. Capture a selfie, inspect detailed skin health parameters, and swipe matching cosmetics formulas straight into your cart.
        </p>
        <div className="pt-2">
          <Link
            to="/match-lab"
            className="bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-6 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 inline-flex items-center space-x-2"
          >
            <span>Launch Match Lab</span>
            <Sparkles className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
