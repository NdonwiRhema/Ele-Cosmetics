import React from "react";
import { LogIn, Mail, Lock } from "lucide-react";

interface AuthPortalProps {
  onSubmit: (e: React.FormEvent) => void;
  isLogin: boolean;
  setIsLogin: (l: boolean) => void;
  email: string;
  setEmail: (e: string) => void;
  password: string;
  setPassword: (p: string) => void;
  error: string | null;
  loading: boolean;
}

export const AuthPortal: React.FC<AuthPortalProps> = ({
  onSubmit,
  isLogin,
  setIsLogin,
  email,
  setEmail,
  password,
  setPassword,
  error,
  loading,
}) => {
  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-brand-charcoal/5 shadow-sm overflow-hidden">
      {/* Form Tabs */}
      <div className="flex border-b border-brand-charcoal/5">
        <button
          onClick={() => setIsLogin(true)}
          className={`flex-1 py-4 text-xs font-semibold uppercase tracking-widest transition-colors ${
            isLogin ? "bg-brand-cream/30 text-brand-charcoal border-b-2 border-brand-gold" : "text-brand-charcoal/50 hover:bg-brand-cream/10"
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setIsLogin(false)}
          className={`flex-1 py-4 text-xs font-semibold uppercase tracking-widest transition-colors ${
            !isLogin ? "bg-brand-cream/30 text-brand-charcoal border-b-2 border-brand-gold" : "text-brand-charcoal/50 hover:bg-brand-cream/10"
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={onSubmit} className="p-8 space-y-5 text-left">
        <div className="text-center space-y-1.5 pb-2">
          <h2 className="font-serif text-2xl font-semibold text-brand-charcoal">
            {isLogin ? "Welcome Back" : "Join the Laboratory"}
          </h2>
          <p className="text-xs text-brand-charcoal/50 font-sans leading-relaxed">
            {isLogin
              ? "Access your saved skin analysis scans and favorite formulas."
              : "Save your skin scanning histories and track your matching journey."}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-100 rounded-md p-3 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Email Input */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold flex items-center space-x-1">
            <Mail className="w-3 h-3" />
            <span>Email Address</span>
          </label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-brand-alabaster border border-brand-charcoal/10 px-4 py-2.5 rounded-md text-sm text-brand-charcoal focus:outline-none focus:border-brand-gold"
          />
        </div>

        {/* Password Input */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold flex items-center space-x-1">
            <Lock className="w-3 h-3" />
            <span>Password</span>
          </label>
          <input
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-brand-alabaster border border-brand-charcoal/10 px-4 py-2.5 rounded-md text-sm text-brand-charcoal focus:outline-none focus:border-brand-gold"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-4 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? "Authenticating..." : isLogin ? "Sign In" : "Register"}</span>
        </button>
      </form>
    </div>
  );
};
