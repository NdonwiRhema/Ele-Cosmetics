import React from "react";
import { Flower2, Zap, ShieldCheck } from "lucide-react";

export const HomePillars: React.FC = () => {
  return (
    <section className="bg-brand-cream/35 border-y border-brand-charcoal/5 py-16 px-4 sm:px-6 lg:px-8 text-center">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl mx-auto space-y-2">
          <h2 className="font-serif text-3xl font-semibold text-brand-charcoal">Botanical Integrity, Digital Precision</h2>
          <p className="text-sm text-brand-charcoal/60 leading-relaxed font-sans max-w-xl mx-auto">
            We reject the sterile and the synthetic, harvesting active botanical components and selecting your matches with intelligent multimodal analysis.
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-brand-charcoal/5 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 bg-brand-cream/60 rounded-full flex items-center justify-center text-brand-gold mx-auto">
              <Flower2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-brand-charcoal">100% Organic Extracts</h3>
            <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans">
              Cold-pressed squalane, active ceramides, and steam-distilled blossoms that feed your skin barrier.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-brand-charcoal/5 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 bg-brand-cream/60 rounded-full flex items-center justify-center text-brand-gold mx-auto">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-brand-charcoal">Gemini Multimodal Curation</h3>
            <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans">
              No generic questionnaires. Our AI-Lab evaluates color temperature and light values directly from your camera.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-brand-charcoal/5 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 bg-brand-cream/60 rounded-full flex items-center justify-center text-brand-gold mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-brand-charcoal">Dermatologist Verified</h3>
            <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans">
              Tested on reactive skin types to verify soothing skin performance and zero synthetics.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
