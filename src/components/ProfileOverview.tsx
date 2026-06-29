import React from "react";
import { User, LogOut } from "lucide-react";

interface ProfileOverviewProps {
  displayName: string | null;
  email: string | null;
  onSignOut: () => void;
}

export const ProfileOverview: React.FC<ProfileOverviewProps> = ({
  displayName,
  email,
  onSignOut,
}) => {
  return (
    <div className="lg:col-span-4 bg-white rounded-2xl border border-brand-charcoal/5 shadow-sm p-6 space-y-6 text-center">
      <div className="w-20 h-20 bg-brand-cream/50 rounded-full flex items-center justify-center text-brand-gold mx-auto border border-brand-charcoal/5">
        <User className="w-10 h-10" />
      </div>

      <div className="space-y-1">
        <h3 className="font-serif text-lg font-semibold text-brand-charcoal">
          {displayName || "Beauty Enthusiast"}
        </h3>
        <p className="text-xs text-brand-charcoal/50 font-sans">{email}</p>
      </div>

      <hr className="border-brand-charcoal/5" />

      <button
        onClick={onSignOut}
        className="w-full py-2.5 rounded border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Sign Out</span>
      </button>
    </div>
  );
};
