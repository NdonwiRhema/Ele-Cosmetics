import React from "react";
import { CalendarClock, Sparkles } from "lucide-react";

interface RescanNudgeCardProps {
  onAccept: () => void;
  onDismiss: () => void;
}

export const RescanNudgeCard: React.FC<RescanNudgeCardProps> = ({
  onAccept,
  onDismiss,
}) => {
  return (
    <div className="bg-gradient-to-br from-brand-cream/60 to-brand-cream/20 rounded-2xl border border-brand-gold/20 p-6 space-y-4 text-center max-w-sm mx-auto shadow-sm">
      <div className="w-12 h-12 rounded-full bg-brand-gold/15 flex items-center justify-center mx-auto">
        <Sparkles className="w-6 h-6 text-brand-gold" />
      </div>
      <h3 className="font-serif text-base font-semibold text-brand-charcoal">
        Track Your Progress
      </h3>
      <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans">
        Some of these products have a duration of 14 days (depending on the duration stated by the product) to see changes. Come back and take a comparison scan in 14 days.
      </p>
      <div className="flex flex-col gap-2 pt-2">
        <button
          onClick={onAccept}
          className="w-full bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-6 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm cursor-pointer"
        >
          <CalendarClock className="w-4 h-4" />
          <span>Yes, I'm In</span>
        </button>
        <button
          onClick={onDismiss}
          className="text-[10px] text-brand-charcoal/40 uppercase tracking-wider font-semibold hover:text-brand-charcoal transition-colors cursor-pointer"
        >
          Maybe Later
        </button>
      </div>
    </div>
  );
};
