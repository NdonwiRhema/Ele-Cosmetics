import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AppProvider } from "./context/AppContext";
import { Layout } from "./components/Layout";
import { CartDrawer } from "./components/CartDrawer";
import { Home } from "./pages/Home";
import { Catalog } from "./pages/Catalog";
import { ProductDetail } from "./pages/ProductDetail";
import { MatchLab } from "./pages/MatchLab";
import { UserProfile } from "./pages/UserProfile";
import { Checkout } from "./pages/Checkout";
import { trackPageView } from "./services/analytics";

function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    const pageNames: Record<string, string> = {
      "/": "Home",
      "/catalog": "Catalog",
      "/match-lab": "Match Lab",
      "/profile": "Profile",
      "/checkout": "Checkout",
    };

    const pageName = location.pathname.startsWith("/product/")
      ? "Product Detail"
      : pageNames[location.pathname] || "Unknown";

    trackPageView(pageName, location.pathname);
  }, [location.pathname]);

  return null;
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AnalyticsTracker />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/match-lab" element={<MatchLab />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/checkout" element={<Checkout />} />
          </Routes>
          <CartDrawer />
        </Layout>
      </Router>
    </AppProvider>
  );
}

export default App;
