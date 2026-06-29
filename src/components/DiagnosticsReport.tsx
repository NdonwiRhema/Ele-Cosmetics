import React from "react";
import { motion } from "framer-motion";
import { Palette, Sparkles, RefreshCw, ShoppingBag } from "lucide-react";

export interface ScanData {
  undertone: string;
  skinType: string;
  toneHex: string;
  toneName: string;
  recommendedProductIds: string[];
  explanation: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
}

interface DiagnosticsReportProps {
  result: ScanData;
  handleRestart: () => void;
  onNextStep: () => void;
}

export const DiagnosticsReport: React.FC<DiagnosticsReportProps> = ({
  result,
  handleRestart,
  onNextStep,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-semibold">Skin Diagnostics</h1>
        <p className="text-sm text-brand-charcoal/60 leading-relaxed font-sans">
          Gemini Multimodal analysis complete. Review skin signature parameters below before matching products.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-brand-charcoal/5 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Swatch Left */}
        <div className="md:col-span-5 bg-brand-cream/30 p-8 flex flex-col justify-between items-center text-center space-y-6 md:border-r border-brand-charcoal/5">
          <div className="space-y-2">
            <Palette className="w-6 h-6 text-brand-gold mx-auto" />
            <h3 className="font-serif text-lg font-semibold text-brand-charcoal">Tone Analysis</h3>
          </div>

          <div className="relative">
            <div
              style={{ backgroundColor: result.toneHex }}
              className="w-28 h-28 rounded-full border-4 border-white shadow-md mx-auto"
            />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-brand-charcoal text-brand-alabaster text-[10px] font-sans font-bold uppercase tracking-widest px-3 py-1 rounded shadow-sm whitespace-nowrap">
              {result.toneName}
            </span>
          </div>

          <div className="space-y-3 w-full text-xs font-sans">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white border border-brand-charcoal/5 p-2.5 rounded-lg">
                <span className="text-[10px] uppercase text-brand-charcoal/40 font-bold block">Undertone</span>
                <span className="font-semibold text-brand-charcoal mt-0.5 block">{result.undertone}</span>
              </div>
              <div className="bg-white border border-brand-charcoal/5 p-2.5 rounded-lg">
                <span className="text-[10px] uppercase text-brand-charcoal/40 font-bold block">Skin Type</span>
                <span className="font-semibold text-brand-charcoal mt-0.5 block">{result.skinType}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Diagnostics details Right */}
        <div className="md:col-span-7 p-8 flex flex-col justify-between space-y-6 text-left">
          <div className="space-y-5">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-brand-gold" />
              <span className="font-serif text-base font-semibold text-brand-charcoal">Laboratory Scan Report</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans text-xs">
              <div className="bg-brand-alabaster border border-brand-charcoal/5 p-3 rounded-lg">
                <span className="text-[9px] uppercase tracking-wider text-brand-charcoal/40 font-bold block">Blemishes</span>
                <span className="font-medium text-brand-charcoal mt-1 block leading-relaxed">{result.blemishes}</span>
              </div>
              <div className="bg-brand-alabaster border border-brand-charcoal/5 p-3 rounded-lg">
                <span className="text-[9px] uppercase tracking-wider text-brand-charcoal/40 font-bold block">Fine Lines</span>
                <span className="font-medium text-brand-charcoal mt-1 block leading-relaxed">{result.wrinkles}</span>
              </div>
              <div className="bg-brand-alabaster border border-brand-charcoal/5 p-3 rounded-lg">
                <span className="text-[9px] uppercase tracking-wider text-brand-charcoal/40 font-bold block">Sunspots</span>
                <span className="font-medium text-brand-charcoal mt-1 block leading-relaxed">{result.spots}</span>
              </div>
            </div>

            <p className="font-sans text-xs sm:text-sm text-brand-charcoal/70 leading-relaxed pt-2">
              {result.explanation}
            </p>
          </div>

          <div className="flex items-center space-x-3 pt-6 border-t border-brand-charcoal/5">
            <button
              onClick={handleRestart}
              className="py-3 px-5 rounded-md border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center space-x-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Rescan</span>
            </button>

            <button
              onClick={onNextStep}
              className="flex-grow bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-6 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm"
            >
              <span>Recommended Products</span>
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
