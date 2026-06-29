import React from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, Check, Share2, RefreshCw } from "lucide-react";
import { SwipeCard } from "./SwipeCard";
import type { Product } from "../context/AppContext";
import { RescanNudgeCard } from "./RescanNudgeCard";

interface MatchLabSwiperProps {
  recommendedProducts: Product[];
  swiperIndex: number;
  setSwiperIndex: React.Dispatch<React.SetStateAction<number>>;
  handleSaveToFavorites: () => void;
  favSaved: boolean;
  handleShareClick: () => void;
  handleRestart: () => void;
  onRescanNudgeAccept: () => void;
}

export const MatchLabSwiper: React.FC<MatchLabSwiperProps> = ({
  recommendedProducts,
  swiperIndex,
  setSwiperIndex,
  handleSaveToFavorites,
  favSaved,
  handleShareClick,
  handleRestart,
  onRescanNudgeAccept,
}) => {
  const [showNudge, setShowNudge] = React.useState(true);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-sm mx-auto flex flex-col items-center py-2 animate-fade-in"
    >
      {/* Header */}
      <div className="text-center mb-6 space-y-1">
        <h2 className="font-serif text-2xl text-brand-charcoal font-semibold">Matched Products</h2>
        <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto font-sans leading-relaxed">
          Swipe <span className="text-brand-gold font-semibold">Right for Next</span>, <span className="text-brand-charcoal/80 font-semibold">Left for Previous</span>. Use buttons to add matching shades to your cart.
        </p>
      </div>

      {/* Cards Frame */}
      <div className="relative w-full h-[400px] sm:h-[480px]">
        {recommendedProducts.map((product, idx) => (
          <SwipeCard
            key={product.id}
            product={product}
            active={idx === swiperIndex}
            visible={idx === swiperIndex}
            zIndex={recommendedProducts.length - idx}
            canSwipeLeft={swiperIndex < recommendedProducts.length - 1}
            canSwipeRight={swiperIndex > 0}
            onSwipe={(direction) => {
              if (direction === "right") {
                setSwiperIndex((prev) => Math.max(0, prev - 1));
              } else if (direction === "left") {
                setSwiperIndex((prev) => Math.min(recommendedProducts.length - 1, prev + 1));
              }
            }}
          />
        ))}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-center space-x-6 mt-6">
        <button
          onClick={() => setSwiperIndex((prev) => Math.max(0, prev - 1))}
          disabled={swiperIndex === 0}
          className="w-11 h-11 rounded-full border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-white cursor-pointer disabled:cursor-not-allowed"
          aria-label="Previous item"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </button>

        <div className="text-[11px] font-sans text-brand-charcoal/40 font-semibold select-none">
          Formula {swiperIndex + 1} of {recommendedProducts.length}
        </div>

        <button
          onClick={() => setSwiperIndex((prev) => Math.min(recommendedProducts.length - 1, prev + 1))}
          disabled={swiperIndex === recommendedProducts.length - 1}
          className="w-11 h-11 rounded-full border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-white cursor-pointer disabled:cursor-not-allowed"
          aria-label="Next item"
        >
          <ArrowRight className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Action Row */}
      <div className="w-full max-w-sm mt-8 pt-6 border-t border-brand-charcoal/5 flex flex-col space-y-3">
        <div className="flex gap-3">
          <button
            onClick={handleSaveToFavorites}
            disabled={favSaved}
            className={`flex-grow py-2.5 px-4 rounded-md font-semibold text-[11px] uppercase tracking-wider flex items-center justify-center space-x-2 transition-all border ${
              favSaved
                ? "bg-emerald-50 border-emerald-100 text-emerald-600 cursor-default"
                : "bg-white border-brand-charcoal/15 text-brand-charcoal hover:bg-brand-cream/20"
            }`}
          >
            {favSaved ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved to History</span>
              </>
            ) : (
              <>
                <Heart className="w-3.5 h-3.5" />
                <span>Save Scan Results</span>
              </>
            )}
          </button>

          <button
            onClick={handleShareClick}
            className="py-2.5 px-4 rounded-md bg-white border border-brand-charcoal/15 hover:bg-brand-cream/20 text-brand-charcoal font-semibold text-[11px] uppercase tracking-wider flex items-center justify-center space-x-2 transition-all"
          >
            <Share2 className="w-3.5 h-3.5 text-brand-gold" />
            <span>Share Recommendations</span>
          </button>
        </div>

        <button
          onClick={handleRestart}
          className="w-full py-2.5 rounded-md border border-brand-charcoal/10 bg-brand-cream/10 hover:bg-brand-cream/35 text-brand-charcoal/60 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center space-x-1.5 transition-all"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Scan Another Selfie</span>
        </button>
      </div>

      {/* 14-Day Rescan Nudge */}
      {showNudge && (
        <div className="w-full max-w-sm mt-6">
          <RescanNudgeCard
            onAccept={onRescanNudgeAccept}
            onDismiss={() => setShowNudge(false)}
          />
        </div>
      )}
    </motion.div>
  );
};
