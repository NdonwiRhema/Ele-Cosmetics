import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Heart, User, Sparkles, BookOpen } from "lucide-react";
import { useApp } from "../context/AppContext";

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { cart, setCartOpen, favorites } = useApp();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { path: "/", label: "Home", icon: BookOpen },
    { path: "/catalog", label: "Catalog", icon: ShoppingBag },
    { path: "/match-lab", label: "Match Lab", icon: Sparkles },
    { path: "/profile", label: "Profile", icon: User },
  ];

  const isActive = (path: string) => location.pathname === path;
  
  const isHome = location.pathname === "/";
  const isHeaderTransparent = isHome && !scrolled;

  return (
    <div className="min-h-screen bg-brand-alabaster flex flex-col font-sans select-none pb-20 md:pb-0">
      {/* Desktop Glassmorphic Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 w-full transition-all duration-300 ${
          isHeaderTransparent
            ? "bg-transparent border-transparent shadow-none"
            : "glass-effect border-b border-brand-charcoal/5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-brand-charcoal/10 shadow-sm p-0.5 bg-brand-alabaster">
              <img src="/assets/logo.png" alt="ELE Logo" className="w-full h-full object-cover" />
            </div>
            <span className={`font-serif text-xl tracking-wider font-semibold transition-colors duration-300 ${
              isHeaderTransparent ? "text-brand-cream" : "text-brand-charcoal"
            }`}>
              ELE
            </span>
            <span className="font-sans text-[9px] uppercase tracking-widest text-brand-gold font-bold border-l border-brand-charcoal/25 pl-2 hidden sm:inline">
              Cosmetics
            </span>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className={`text-sm font-medium tracking-wide transition-colors duration-300 relative py-1 ${
                  isActive(path)
                    ? "text-brand-gold"
                    : isHeaderTransparent
                      ? "text-brand-cream/80 hover:text-brand-cream"
                      : "text-brand-charcoal/70 hover:text-brand-charcoal"
                }`}
              >
                {label}
                {isActive(path) && (
                  <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-gold rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Icons Section */}
          <div className="flex items-center space-x-4">
            <Link to="/profile" className={`p-2 transition-colors duration-300 relative ${
              isHeaderTransparent ? "text-brand-cream/90 hover:text-brand-gold" : "text-brand-charcoal/80 hover:text-brand-gold"
            }`}>
              <Heart className={`w-5 h-5 ${favorites.length > 0 ? 'fill-brand-gold text-brand-gold' : ''}`} />
              {favorites.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-brand-gold rounded-full" />
              )}
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className={`p-2 transition-colors duration-300 relative ${
                isHeaderTransparent ? "text-brand-cream/90 hover:text-brand-gold" : "text-brand-charcoal/80 hover:text-brand-gold"
              }`}
              aria-label="Open cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-charcoal text-brand-alabaster font-sans font-semibold text-[10px] w-4 h-4 rounded-full flex items-center justify-center border border-brand-alabaster">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className={`flex-grow w-full ${
        location.pathname === "/"
          ? ""
          : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 pt-24"
      }`}>
        {children}
      </main>

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-brand-alabaster/95 backdrop-blur-md border-t border-brand-charcoal/5 h-16 flex items-center justify-around px-4">
        {navLinks.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${
              isActive(path)
                ? "text-brand-gold scale-110"
                : "text-brand-charcoal/50 hover:text-brand-charcoal/85"
            }`}
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-medium tracking-wide">{label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>

      {/* Editorial Footer */}
      <footer className="bg-brand-charcoal text-brand-cream border-t border-brand-charcoal/10 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-white/20 p-0.5 bg-black/40">
                  <img src="/assets/logo.png" alt="ELE Logo" className="w-full h-full object-cover" />
                </div>
                <span className="font-serif text-2xl tracking-wider text-brand-cream font-semibold">ELE</span>
              </div>
              <p className="text-sm text-brand-cream/60 font-sans max-w-xs leading-relaxed">
                Elevating natural skin radiance through botanical biotechnology and modern personalization.
              </p>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-serif text-lg tracking-wider text-brand-gold">Philosophy</h4>
              <ul className="text-sm text-brand-cream/60 font-sans space-y-2">
                <li>100% Vegan & Cruelty-Free</li>
                <li>Zero Synthetic Parabens</li>
                <li>Sustainably Harvested Ingredients</li>
                <li>Carbon-Neutral Curation</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-serif text-lg tracking-wider text-brand-gold">Connect</h4>
              <p className="text-sm text-brand-cream/60 font-sans">
                Subscribe to receive private collections and laboratory reports.
              </p>
              <div className="flex mt-2">
                <input
                  type="email"
                  placeholder="Email Address"
                  className="bg-white/5 border border-white/10 px-4 py-2 text-sm text-brand-cream placeholder-brand-cream/30 focus:outline-none focus:border-brand-gold w-full rounded-l-md"
                />
                <button className="bg-brand-gold hover:bg-brand-gold/90 transition-colors px-4 text-brand-charcoal font-medium text-sm rounded-r-md">
                  Join
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-brand-cream/40 font-sans space-y-4 md:space-y-0">
            <p>&copy; {new Date().getFullYear()} ELE Cosmetics. All rights reserved.</p>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-brand-gold">Privacy Policy</a>
              <a href="#" className="hover:text-brand-gold">Terms of Service</a>
              <a href="#" className="hover:text-brand-gold">Lab Notes</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
