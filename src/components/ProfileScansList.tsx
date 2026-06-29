import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Sparkles, Share2, RefreshCw, CalendarClock, ArrowRight, Check } from "lucide-react";
import { shareToSocial } from "../services/sharing";

interface ScanLog {
  id: string;
  date: string; // ISO string
  toneHex: string;
  toneName: string;
  undertone: string;
  skinType: string;
  explanation: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
  nextScanDate?: string;
  previousScanId?: string;
}

interface ProfileScansListProps {
  scans: ScanLog[];
}

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export const ProfileScansList: React.FC<ProfileScansListProps> = ({ scans }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleShareScan = async (scan: ScanLog) => {
    // Find the previous scan to formulate a comparison story if it exists
    const previousScan = scans.find((s) => s.id === scan.previousScanId);
    let text = `My skin analysis results from ELE Cosmetics:\n• Tone: ${scan.toneName}\n• Undertone: ${scan.undertone}\n• Type: ${scan.skinType}\n\n${scan.explanation}`;

    if (previousScan) {
      text = `Before & After with ELE Cosmetics!\n\nBEFORE (${timeAgo(previousScan.date)}):\n• Tone: ${previousScan.toneName} (${previousScan.undertone})\n\nAFTER:\n• Tone: ${scan.toneName} (${scan.undertone})\n\nTrack your skin journey with personal custom beauty matches!`;
    }

    const payload = {
      title: "My Skin Signature — ELE Cosmetics",
      text,
      url: window.location.origin + "/match-lab",
    };

    if (typeof navigator.share !== "undefined") {
      await shareToSocial("Native", payload);
    } else {
      const success = await shareToSocial("Copy Link", payload);
      if (success) {
        setCopiedId(scan.id);
        setTimeout(() => setCopiedId(null), 2500);
      }
    }
  };

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center space-x-2 border-b border-brand-charcoal/5 pb-3">
        <Clock className="w-5 h-5 text-brand-gold" />
        <h2 className="font-serif text-xl font-semibold text-brand-charcoal">Scan History</h2>
      </div>

      {scans.length === 0 ? (
        <div className="bg-white rounded-xl border border-brand-charcoal/5 p-8 text-center space-y-4">
          <p className="font-serif text-base text-brand-charcoal font-medium">No skin scans saved yet</p>
          <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto leading-relaxed">
            Perform a skin analysis in our lab to match your undertones and store recommendations.
          </p>
          <Link
            to="/match-lab"
            className="bg-brand-charcoal text-brand-alabaster hover:bg-brand-gold hover:text-brand-charcoal px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded inline-flex items-center space-x-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Match Lab</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {scans.map((scan) => {
            const previousScan = scans.find((s) => s.id === scan.previousScanId);

            return (
              <div
                key={scan.id}
                className="bg-white rounded-xl border border-brand-charcoal/5 p-5 shadow-sm space-y-3 relative overflow-hidden transition-all hover:shadow-md"
              >
                {/* Swatch tint accent line */}
                <div
                  style={{ backgroundColor: scan.toneHex }}
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                />
                
                <div className="flex items-center justify-between pl-2">
                  <span className="text-[9px] text-brand-charcoal/40 font-bold uppercase tracking-wider">
                    Scanned {timeAgo(scan.date)}
                  </span>
                  <span className="text-xs font-semibold text-brand-charcoal bg-brand-cream/80 px-2 py-0.5 rounded border border-brand-charcoal/5">
                    {scan.toneName} Tone
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-sans pl-2">
                  <div>
                    <span className="text-[9px] uppercase text-brand-charcoal/40 font-bold">Undertone</span>
                    <span className="font-semibold text-brand-charcoal block">{scan.undertone}</span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase text-brand-charcoal/40 font-bold">Profile</span>
                    <span className="font-semibold text-brand-charcoal block">{scan.skinType}</span>
                  </div>
                </div>

                {/* Before / After Comparison View */}
                {previousScan && (
                  <div className="mt-3 bg-brand-cream/20 border border-brand-gold/15 rounded-lg p-3 space-y-2 pl-2 text-xs">
                    <span className="text-[9px] uppercase text-brand-gold font-bold block">
                      Skin Signature Comparison (Rescan Progress)
                    </span>
                    <div className="grid grid-cols-3 gap-2 items-center text-[11px]">
                      <div>
                        <span className="text-[9px] text-brand-charcoal/40 block">BEFORE</span>
                        <span className="font-semibold text-brand-charcoal">{previousScan.toneName}</span>
                      </div>
                      <div className="flex justify-center text-brand-gold">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[9px] text-brand-charcoal/40 block">AFTER</span>
                        <span className="font-semibold text-brand-charcoal">{scan.toneName}</span>
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-xs text-brand-charcoal/60 leading-relaxed font-sans pl-2">
                  {scan.explanation}
                </p>

                {/* 14-Day Next Comparison Scheduled Banner */}
                {scan.nextScanDate && (
                  <div className="text-[10px] text-brand-gold font-semibold pl-2 pt-1 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>Next comparison scan: {formatDate(scan.nextScanDate)}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4 pl-2 pt-2 border-t border-brand-charcoal/5">
                  <Link
                    to={`/match-lab?rescanOf=${scan.id}`}
                    className="text-[10px] uppercase tracking-wider font-bold text-brand-gold hover:text-brand-charcoal transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Take New Scan</span>
                  </Link>

                  <button
                    onClick={() => handleShareScan(scan)}
                    className="text-[10px] uppercase tracking-wider font-bold text-brand-charcoal/50 hover:text-brand-gold transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === scan.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600">Copied Link!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share Results</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
