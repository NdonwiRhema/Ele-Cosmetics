import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Camera, RefreshCw, Upload, Sparkles, CheckCircle2 } from "lucide-react";

interface SelfieCamProps {
  onCapture: (base64Img: string) => void;
  isAnalyzing: boolean;
}

export const SelfieCam: React.FC<SelfieCamProps> = ({ onCapture, isAnalyzing }) => {
  const webcamRef = useRef<Webcam>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<boolean>(false);
  const [fileMode, setFileMode] = useState<boolean>(false);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setImgSrc(imageSrc);
      }
    }
  }, [webcamRef]);

  const handleRetake = () => {
    setImgSrc(null);
  };

  const handleConfirm = () => {
    if (imgSrc) {
      onCapture(imgSrc);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImgSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const videoConstraints = {
    width: 480,
    height: 640,
    facingMode: "user"
  };

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center space-y-5">
      {/* Viewfinder Container */}
      <div className="relative w-full h-[320px] sm:h-[400px] rounded-t-[80px] sm:rounded-t-[100px] rounded-b-2xl overflow-hidden border-2 border-brand-gold bg-brand-charcoal shadow-lg flex flex-col items-center justify-center">
        {imgSrc ? (
          // Captured Image / Uploaded File View
          <div className="w-full h-full relative">
            <img src={imgSrc} alt="Selfie preview" className="w-full h-full object-cover" />
            {isAnalyzing && (
              <>
                {/* Glowing AI Scanner Line Overlay */}
                <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />
                <div className="scanner-line" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-brand-gold space-y-2">
                  <Sparkles className="w-8 h-8 animate-spin" />
                  <span className="font-serif text-sm tracking-widest uppercase animate-pulse">
                    Analyzing undertones...
                  </span>
                </div>
              </>
            )}
          </div>
        ) : fileMode || cameraError ? (
          // File Upload Fallback View
          <div className="p-6 text-center space-y-4 text-brand-cream flex flex-col items-center justify-center h-full">
            <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-brand-gold border border-brand-gold/20">
              <Upload className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="font-serif text-sm font-semibold tracking-wide">Upload portrait file</p>
              <p className="text-xs text-brand-cream/50 max-w-[200px]">
                Camera blocked or unavailable. Provide a clean portrait image in soft, natural lighting.
              </p>
            </div>
            <div className="flex flex-col items-center space-y-2">
              <label className="bg-brand-gold hover:bg-brand-gold/90 text-brand-charcoal text-xs font-semibold uppercase tracking-wider px-5 py-2.5 rounded-md cursor-pointer transition-colors inline-block">
                Choose File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <button
                id="demo-scan-btn"
                onClick={() => onCapture("data:image/jpeg;base64,mockDemoSelfieImage")}
                className="text-[11px] text-brand-gold hover:underline font-medium transition-all"
              >
                Simulate Scan (Demo Mode)
              </button>
            </div>
            {!cameraError && (
              <button
                onClick={() => setFileMode(false)}
                className="text-xs text-brand-cream/60 hover:text-brand-cream transition-colors block underline"
              >
                Use Camera Feed
              </button>
            )}
          </div>
        ) : (
          // Real-time Webcam Feed View
          <div className="w-full h-full relative">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              onUserMediaError={() => setCameraError(true)}
              className="w-full h-full object-cover"
            />
            {/* Viewfinder Guide Arch Overlay */}
            <div className="absolute inset-0 border-[8px] border-brand-charcoal/20 pointer-events-none rounded-t-[72px] sm:rounded-t-[92px] rounded-b-[10px]" />
          </div>
        )}
      </div>

      {/* Control Buttons */}
      {!imgSrc && !fileMode && !cameraError && (
        <div className="flex items-center space-x-4 w-full">
          <button
            onClick={() => setFileMode(true)}
            className="flex-1 py-3 px-4 rounded-md border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Photo</span>
          </button>

          <button
            onClick={capture}
            className="flex-1 py-3 px-4 rounded-md bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-sm"
          >
            <Camera className="w-4 h-4" />
            <span>Capture Selfie</span>
          </button>
        </div>
      )}

      {imgSrc && !isAnalyzing && (
        <div className="flex items-center space-x-4 w-full">
          <button
            onClick={handleRetake}
            className="flex-1 py-3 px-4 rounded-md border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retake</span>
          </button>

          <button
            onClick={handleConfirm}
            className="flex-1 py-3 px-4 rounded-md bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Analyze Skin</span>
          </button>
        </div>
      )}
    </div>
  );
};
