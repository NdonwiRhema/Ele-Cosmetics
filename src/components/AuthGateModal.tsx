import React, { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { loginWithEmail, registerWithEmail } from "../services/firebase";
import { useApp } from "../context/AppContext";
import { AuthPortal } from "./AuthPortal";

interface AuthGateModalProps {
  reason: string;
  onSuccess: () => void;
  onDismiss: () => void;
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  reason,
  onSuccess,
  onDismiss,
}) => {
  const { setUser } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const creds = isLogin
        ? await loginWithEmail(email, password)
        : await registerWithEmail(email, password);
      setUser(creds.user);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-transparent"
        onClick={onDismiss}
      />
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden z-10 border border-brand-charcoal/10"
      >
        {/* Close Button */}
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 z-20 text-brand-charcoal/40 hover:text-brand-charcoal transition-colors p-1"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Reason Banner */}
        <div className="bg-brand-gold/15 border-b border-brand-charcoal/5 px-6 py-4 text-center">
          <p className="text-xs font-semibold text-brand-charcoal/80 uppercase tracking-widest leading-relaxed">
            {reason}
          </p>
        </div>

        {/* Auth Forms */}
        <AuthPortal
          onSubmit={handleSubmit}
          isLogin={isLogin}
          setIsLogin={(val) => {
            setIsLogin(val);
            setError(null);
          }}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          error={error}
          loading={loading}
        />
      </motion.div>
    </div>
  );
};
