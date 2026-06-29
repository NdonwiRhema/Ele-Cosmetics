import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, MessageSquare, Copy } from "lucide-react";

interface ShareDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  shareMessage: string;
  onShare: (platform: string) => void;
}

export const ShareDrawer: React.FC<ShareDrawerProps> = ({
  isOpen,
  onClose,
  shareMessage,
  onShare,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black cursor-pointer"
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-brand-alabaster rounded-t-2xl shadow-xl border-t border-brand-charcoal/5 p-6 space-y-5 text-left md:max-w-md md:mx-auto md:bottom-6 md:rounded-2xl md:border"
          >
            <div className="flex items-center justify-between border-b border-brand-charcoal/5 pb-3">
              <h3 className="font-serif text-lg font-semibold text-brand-charcoal">Share Recommendations</h3>
              <button
                onClick={onClose}
                className="text-brand-charcoal/40 hover:text-brand-charcoal text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            {shareMessage ? (
              <div className="py-4 text-center text-sm font-semibold text-brand-gold flex items-center justify-center space-x-2">
                <Check className="w-5 h-5 text-emerald-500" />
                <span>{shareMessage}</span>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-4 py-2 text-center font-sans text-xs">
                {/* Instagram button */}
                {/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) && (
                  <button
                    onClick={() => onShare("Instagram")}
                    className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70 hover:text-brand-gold transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center text-white shadow-sm">
                      <InstagramIcon />
                    </div>
                    <span className="truncate w-full text-[10px] font-semibold">
                      Instagram
                    </span>
                  </button>
                )}

                {/* Twitter button */}
                <button
                  onClick={() => onShare("Twitter")}
                  className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70 hover:text-brand-gold transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-charcoal">
                    <TwitterIcon />
                  </div>
                  <span>Twitter/X</span>
                </button>



                {/* Facebook button */}
                <button
                  onClick={() => onShare("Facebook")}
                  className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70 hover:text-brand-gold transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-charcoal">
                    <FacebookIcon />
                  </div>
                  <span>Facebook</span>
                </button>

                {/* WhatsApp button */}
                <button
                  onClick={() => onShare("WhatsApp")}
                  className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70 hover:text-brand-gold transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-charcoal">
                    <WhatsAppIcon />
                  </div>
                  <span>WhatsApp</span>
                </button>

                {/* Messages button */}
                <button
                  onClick={() => onShare("SMS")}
                  className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70 hover:text-brand-gold transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-charcoal">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span>Messages</span>
                </button>

                {/* Copy Link button */}
                <button
                  onClick={() => onShare("Copy Link")}
                  className="flex flex-col items-center space-y-1.5 text-brand-charcoal/70 hover:text-brand-gold transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-charcoal">
                    <Copy className="w-5 h-5" />
                  </div>
                  <span>Copy Link</span>
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const InstagramIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5 text-white"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const TwitterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5 text-brand-charcoal"
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
  </svg>
);

const WhatsAppIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5 text-brand-charcoal"
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
  </svg>
);

const FacebookIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5 text-brand-charcoal"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);
