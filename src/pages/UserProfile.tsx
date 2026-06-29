import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { loginWithEmail, registerWithEmail, logout } from "../services/firebase";
import { AuthPortal } from "../components/AuthPortal";
import { ProfileOverview } from "../components/ProfileOverview";
import { ProfileScansList } from "../components/ProfileScansList";
import { ProfileFavoritesList } from "../components/ProfileFavoritesList";
import { Check } from "lucide-react";
import { disconnectInstagram } from "../services/instagram";

export const UserProfile: React.FC = () => {
  const { user, scans, favorites, products, setUser } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [igConnectedToast, setIgConnectedToast] = useState(false);

  React.useEffect(() => {
    if (searchParams.get("ig_connected") === "true") {
      setIgConnectedToast(true);
      const timer = setTimeout(() => setIgConnectedToast(false), 5000);

      // Clean query parameter from URL
      searchParams.delete("ig_connected");
      setSearchParams(searchParams, { replace: true });

      return () => clearTimeout(timer);
    }
  }, [searchParams, setSearchParams]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const creds = await loginWithEmail(email, password);
        setUser(creds.user);
      } else {
        const creds = await registerWithEmail(email, password);
        setUser(creds.user);
      }
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setError(err.message || "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      await disconnectInstagram(); // Disconnect social on logout
      setUser(null);
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };


  const favoriteProducts = React.useMemo(() => {
    return products.filter((p) => favorites.includes(p.id));
  }, [products, favorites]);

  return (
    <div className="max-w-4xl mx-auto space-y-10 md:space-y-16 relative">
      {/* Toast Notification for Instagram Connection */}
      {igConnectedToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-50 border border-emerald-100 rounded-xl px-6 py-3 shadow-md flex items-center space-x-2.5 text-xs text-emerald-800 font-semibold animate-bounce">
          <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span>Instagram Business Account Connected Successfully!</span>
        </div>
      )}

      {!user ? (
        <AuthPortal
          onSubmit={handleAuthSubmit}
          isLogin={isLogin}
          setIsLogin={setIsLogin}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          error={error}
          loading={loading}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start text-left">
          <ProfileOverview
            displayName={user.displayName}
            email={user.email}
            onSignOut={handleSignOut}
          />
          <div className="lg:col-span-8 space-y-10 text-left">
            <ProfileScansList scans={scans} />
            <ProfileFavoritesList favoriteProducts={favoriteProducts} />
          </div>
        </div>
      )}
    </div>
  );
};
