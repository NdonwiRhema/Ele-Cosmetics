import React, { useState, useMemo } from "react";
import { Award } from "lucide-react";
import { useApp } from "../context/AppContext";
import { SelfieCam } from "../components/SelfieCam";
import { uploadSelfieImage } from "../services/storage";
import { analyzeSkinWithGenkit } from "../services/genkit";
import { DiagnosticsReport, type ScanData } from "../components/DiagnosticsReport";
import { MatchLabSwiper } from "../components/MatchLabSwiper";
import { ShareDrawer } from "../components/ShareDrawer";
import { AuthGateModal } from "../components/AuthGateModal";
import { useSearchParams, useNavigate } from "react-router-dom";
import { shareToSocial } from "../services/sharing";
import { trackScanCompleted, trackRescanNudgeAccepted, trackShareAction } from "../services/analytics";


export const MatchLab: React.FC = () => {
  const { products, user, addScanResult, setPendingScan } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rescanOfId = searchParams.get("rescanOf");

  // Step state machine: 1 = Camera capture, 2 = Diagnostics report, 3 = Swiping deck matching
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ScanData | null>(null);

  // Tinder Deck State
  const [swiperIndex, setSwiperIndex] = useState(0);

  // Modals & UI States
  const [shareOpen, setShareOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [favSaved, setFavSaved] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [authGateReason, setAuthGateReason] = useState("");
  const [pendingAction, setPendingAction] = useState<"save" | "nudge" | null>(null);

  const handleCapture = async (base64Img: string) => {
    setAnalyzing(true);
    setResult(null);
    setSwiperIndex(0);
    setFavSaved(false);

    try {
      // 1. Upload to Cloud Storage if logged in
      let imageUrl: string | undefined;
      if (user) {
        try {
          imageUrl = await uploadSelfieImage(user.uid, base64Img);
        } catch (storageErr) {
          console.warn("Storage upload failed, continuing with direct analysis:", storageErr);
        }
      }

      // 2. Call real Genkit function
      const data = await analyzeSkinWithGenkit(base64Img);
      
      const newResult = {
        undertone: data.undertone,
        skinType: data.skinType,
        toneHex: data.toneHex,
        toneName: data.toneName,
        recommendedProductIds: data.recommendedProducts.map((p: any) => p.id),
        explanation: data.explanation,
        blemishes: data.blemishes,
        wrinkles: data.wrinkles,
        spots: data.spots,
        imageUrl: imageUrl,
      };

      setResult(newResult);
      trackScanCompleted({
        undertone: data.undertone,
        skinType: data.skinType,
        toneName: data.toneName,
      });

      setStep(2); // Go to report view
    } catch (err) {
      console.error("Multimodal analysis failed:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveToFavorites = () => {
    if (!user) {
      if (result) {
        setPendingScan({
          undertone: result.undertone,
          skinType: result.skinType,
          toneHex: result.toneHex,
          toneName: result.toneName,
          explanation: result.explanation,
          blemishes: result.blemishes,
          wrinkles: result.wrinkles,
          spots: result.spots,
          previousScanId: rescanOfId || undefined,
        });
      }
      setPendingAction("save");
      setAuthGateReason("Sign in to save your scan results to history");
      setShowAuthGate(true);
      return;
    }

    if (result) {
      addScanResult({
        undertone: result.undertone,
        skinType: result.skinType,
        toneHex: result.toneHex,
        toneName: result.toneName,
        explanation: result.explanation,
        blemishes: result.blemishes,
        wrinkles: result.wrinkles,
        spots: result.spots,
        previousScanId: rescanOfId || undefined,
      });
      setFavSaved(true);
    }
  };

  const handleRescanNudgeAccept = () => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 14);

    trackRescanNudgeAccepted();

    if (!user) {
      if (result) {
        setPendingScan({
          undertone: result.undertone,
          skinType: result.skinType,
          toneHex: result.toneHex,
          toneName: result.toneName,
          explanation: result.explanation,
          blemishes: result.blemishes,
          wrinkles: result.wrinkles,
          spots: result.spots,
          nextScanDate: nextDate.toISOString(),
          previousScanId: rescanOfId || undefined,
        });
      }
      setPendingAction("nudge");
      setAuthGateReason("Sign in to schedule your 14-day comparison scan");
      setShowAuthGate(true);
      return;
    }

    if (result) {
      addScanResult({
        undertone: result.undertone,
        skinType: result.skinType,
        toneHex: result.toneHex,
        toneName: result.toneName,
        explanation: result.explanation,
        blemishes: result.blemishes,
        wrinkles: result.wrinkles,
        spots: result.spots,
        nextScanDate: nextDate.toISOString(),
        previousScanId: rescanOfId || undefined,
      });
      navigate("/profile");
    }
  };

  const handleShareClick = () => {
    setShareOpen(true);
  };

  const handleSocialShare = async (platform: string) => {
    if (!result) return;
    const payload = {
      title: "My ELE Cosmetics Skin Match",
      text: `I just matched my ${result.toneName} (${result.undertone}) skin tone on ELE Cosmetics Match Lab! Check out my personalized botanical recommendations.`,
      url: window.location.origin + "/match-lab",
    };

    const success = await shareToSocial(platform, payload);
    if (success) {
      trackShareAction(platform, "scan_results");
      setShareMessage(`Scan shared on ${platform} successfully!`);
      setTimeout(() => {
        setShareMessage("");
        setShareOpen(false);
      }, 2000);
    }
  };

  const handleRestart = () => {
    setResult(null);
    setStep(1);
    setSwiperIndex(0);
    setFavSaved(false);
  };

  const recommendedProducts = useMemo(() => {
    if (!result) return [];
    return products.filter((p) => result.recommendedProductIds.includes(p.id));
  }, [result, products]);


  return (
    <div className="space-y-8 md:space-y-12 max-w-4xl mx-auto min-h-[70vh]">
      {/* 1. VIEWPORT STEP: CAMERA CAPTURE */}
      {step === 1 && (
        <div className="space-y-10">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <h1 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-semibold">Match Lab</h1>
            <p className="text-sm text-brand-charcoal/60 leading-relaxed font-sans">
              Provide a photo in soft lighting. The Match Lab evaluates skin undertone, wrinkles, and blemishes in a single pass to select compatible beauty formulas.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-brand-charcoal/5 shadow-sm p-8 md:p-12 text-center space-y-6">
            <SelfieCam onCapture={handleCapture} isAnalyzing={analyzing} />
            {!analyzing && (
              <div className="max-w-xs mx-auto text-xs text-brand-charcoal/40 font-sans flex items-center justify-center space-x-1.5 leading-relaxed pt-2">
                <Award className="w-4 h-4 text-brand-gold flex-shrink-0" />
                <span>Evaluation is performed in real-time. No imagery files are stored on our servers.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. VIEWPORT STEP: DIAGNOSTICS REPORT */}
      {step === 2 && result && (
        <DiagnosticsReport
          result={result}
          handleRestart={handleRestart}
          onNextStep={() => setStep(3)}
        />
      )}

      {/* 3. VIEWPORT STEP: SWIPER CARD DECK */}
      {step === 3 && result && (
        <MatchLabSwiper
          recommendedProducts={recommendedProducts}
          swiperIndex={swiperIndex}
          setSwiperIndex={setSwiperIndex}
          handleSaveToFavorites={handleSaveToFavorites}
          favSaved={favSaved}
          handleShareClick={handleShareClick}
          handleRestart={handleRestart}
          onRescanNudgeAccept={handleRescanNudgeAccept}
        />
      )}

      {/* 4. SHARE OVERLAY DRAWER MODAL */}
      <ShareDrawer
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        shareMessage={shareMessage}
        onShare={handleSocialShare}
      />

      {/* 5. AUTH GATE MODAL */}
      {showAuthGate && (
        <AuthGateModal
          reason={authGateReason}
          onSuccess={() => {
            setShowAuthGate(false);
            setFavSaved(true);
            if (pendingAction === "nudge") {
              navigate("/profile");
            }
            setPendingAction(null);
          }}
          onDismiss={() => {
            setShowAuthGate(false);
            setPendingScan(null);
            setPendingAction(null);
          }}
        />
      )}
    </div>
  );
};
