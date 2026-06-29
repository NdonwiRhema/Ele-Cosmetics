import React, { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../services/firebase";
import {
  createUserProfile,
  getFavorites,
  addFavorite,
  removeFavorite,
  getAllProducts,
  getUserScans,
  saveScanResult
} from "../services/firestore";
import { trackAddToCart, trackProductFavorited, trackProductUnfavorited } from "../services/analytics";



export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  ingredients: string;
  usage: string;
  rating: number;
  category: string;
  image: string;
  shades: string[];
}

export interface CartItem {
  product: Product;
  selectedShade: string;
  quantity: number;
}

export interface ScanResult {
  id: string;
  date: string; // ISO string
  undertone: string;
  skinType: string;
  toneHex: string;
  toneName: string;
  explanation: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
  nextScanDate?: string;
  previousScanId?: string;
}

interface AppContextType {
  products: Product[];
  cart: CartItem[];
  favorites: string[]; // Product IDs
  user: any | null;
  authLoading: boolean;
  cartOpen: boolean;
  scans: ScanResult[];
  pendingFavorite: string | null;
  setPendingFavorite: (id: string | null) => void;
  pendingScan: Omit<ScanResult, "id" | "date"> | null;
  setPendingScan: (scan: Omit<ScanResult, "id" | "date"> | null) => void;
  addToCart: (product: Product, shade: string, qty?: number) => void;
  removeFromCart: (productId: string, shade: string) => void;
  updateCartQuantity: (productId: string, shade: string, qty: number) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  setCartOpen: (open: boolean) => void;
  setUser: (user: any) => void;
  loadScans: () => void;
  addScanResult: (scan: Omit<ScanResult, "id" | "date">) => void;
  checkout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const productsData: Product[] = [
  {
    id: "aura-serum",
    name: "Aura Radiance Serum",
    price: 85.0,
    description: "A luxury botanical elixir designed to infuse skin with deep, glowing hydration and vitamins. Formulated with organic squalane, pure rose essence, and coenzyme Q10 for instant barrier repair.",
    ingredients: "Organic Squalane, Damask Rose Extract, Jojoba Seed Oil, Tocopherol (Vitamin E), Coenzyme Q10, Neroli Blossom Oil.",
    usage: "Press 3-4 drops gently into clean, damp face and neck morning and night. Follow with moisturizer.",
    rating: 4.9,
    category: "serum",
    image: "/assets/aura_serum.png",
    shades: ["Roseate Dew", "Golden Shine", "Crystal Clear"]
  },
  {
    id: "matte-lipstick",
    name: "Velvet Matte Lip Jewel",
    price: 45.0,
    description: "A highly pigmented satin lip color housed in a heavy, ribbed gold metal casing. Delivers creamy, single-stroke matte color with natural plant waxes that prevent drying.",
    ingredients: "Botanical Squalane, Organic Shea Butter, Candelilla Wax, Castor Oil, Vitamin C, Iron Oxides.",
    usage: "Glide directly onto bare lips, starting from the center outward. Layer for richer pigment.",
    rating: 4.8,
    category: "lips",
    image: "/assets/matte_lipstick.png",
    shades: ["Crimson Silk", "Rosewood Velvet", "Warm Coral", "Spiced Nude"]
  },
  {
    id: "shimmer-highlighter",
    name: "Celestial Glow Highlighter",
    price: 62.0,
    description: "A micro-shimmer pressed powder that catches the light beautifully, giving the high points of the face a natural, wet-look glass luminosity. Infused with real pearl powder.",
    ingredients: "Ethically Sourced Mica, Squalane, Freshwater Pearl Powder, Magnesium Stearate, Jojoba Esters.",
    usage: "Sweep onto cheekbones, brow bones, and the bridge of the nose using a soft tapered brush.",
    rating: 4.7,
    category: "highlighter",
    image: "/assets/shimmer_highlighter.png",
    shades: ["Champagne Mist", "Rose Quartz", "Bronze Aura"]
  },
  {
    id: "dew-moisturizer",
    name: "Hydra-Dew Gel Moisturizer",
    price: 72.0,
    description: "A refreshing water-gel moisturizer that deeply hydrates skin without leaving a heavy, greasy residue. Fortified with Centella and multi-weight Hyaluronic Acid.",
    ingredients: "Hyaluronic Acid (Multi-Weight), Organic Aloe Vera Leaf Juice, Glycerin, Centella Asiatica, Cucumber Extract.",
    usage: "Smooth a small amount onto face and neck after serum application. Massage in circular motions.",
    rating: 4.9,
    category: "cream",
    image: "/assets/dew_moisturizer.png",
    shades: ["Satin Silk"]
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(productsData);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [user, setUserState] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [pendingFavorite, setPendingFavorite] = useState<string | null>(null);
  const [pendingScan, setPendingScan] = useState<Omit<ScanResult, "id" | "date"> | null>(null);

  // Load products from firestore on mount
  useEffect(() => {
    getAllProducts()
      .then((dbProducts) => {
        if (dbProducts && dbProducts.length > 0) {
          setProducts(dbProducts);
        }
      })
      .catch((err) => {
        console.warn("Failed to load products from firestore, using static data:", err);
      });
  }, []);

  // Track Firebase/Mock Authentication status
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currUser: any) => {
      setUserState(currUser);
      setAuthLoading(false);
      if (currUser) {
        loadScansForUser(currUser);
        loadFavoritesForUser(currUser.uid);
      } else {
        setScans([]);
        setFavorites([]);
      }
    });

    // Load Cart from localStorage
    const savedCart = localStorage.getItem("ele_cart");
    if (savedCart) setCart(JSON.parse(savedCart));

    return () => unsubscribe();
  }, []);

  // Sync Cart to localStorage
  useEffect(() => {
    localStorage.setItem("ele_cart", JSON.stringify(cart));
  }, [cart]);

  const loadScans = () => {
    if (user) {
      loadScansForUser(user);
    }
  };

  const loadScansForUser = async (currUser: any) => {
    try {
      const userScans = await getUserScans(currUser.uid);
      setScans(userScans);
    } catch (e) {
      console.error("Failed to load scans from firestore:", e);
    }
  };

  const loadFavoritesForUser = async (userId: string) => {
    try {
      const favs = await getFavorites(userId);
      setFavorites(favs);
    } catch (e) {
      console.error("Failed to load favorites from firestore:", e);
    }
  };

  const addToCart = (product: Product, shade: string, qty: number = 1) => {
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && item.selectedShade === shade
      );

      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += qty;
        return newCart;
      }

      return [...prevCart, { product, selectedShade: shade, quantity: qty }];
    });
    setCartOpen(true); // Open the drawer so user sees items
    trackAddToCart(product.id, product.name, shade, qty);
  };

  const removeFromCart = (productId: string, shade: string) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.product.id === productId && item.selectedShade === shade)
      )
    );
  };

  const updateCartQuantity = (productId: string, shade: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, shade);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId && item.selectedShade === shade
          ? { ...item, quantity: qty }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleFavorite = async (productId: string) => {
    if (!user) {
      setPendingFavorite(productId);
      return;
    }
    try {
      if (favorites.includes(productId)) {
        await removeFavorite(user.uid, productId);
        setFavorites((prev) => prev.filter((id) => id !== productId));
        trackProductUnfavorited(productId);
      } else {
        await addFavorite(user.uid, productId);
        setFavorites((prev) => [...prev, productId]);
        const productObj = products.find(p => p.id === productId);
        trackProductFavorited(productId, productObj?.name || "Product");
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    }
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const setUser = async (newUser: any) => {
    setUserState(newUser);
    if (newUser) {
      try {
        await createUserProfile(newUser.uid, {
          displayName: newUser.displayName || newUser.email?.split("@")[0] || "User",
          email: newUser.email || "",
          photoURL: newUser.photoURL || undefined,
        });

        await loadFavoritesForUser(newUser.uid);
        await loadScansForUser(newUser);

        // Apply pending favorite if present
        if (pendingFavorite) {
          await addFavorite(newUser.uid, pendingFavorite);
          setFavorites((prev) =>
            prev.includes(pendingFavorite) ? prev : [...prev, pendingFavorite]
          );
          setPendingFavorite(null);
        }

        // Apply pending scan if present
        if (pendingScan) {
          const scanId = await saveScanResult(newUser.uid, pendingScan);
          const newScan: ScanResult = {
            id: scanId,
            date: new Date().toISOString(),
            ...pendingScan
          };
          setScans((prev) => [newScan, ...prev]);
          setPendingScan(null);
        }
      } catch (err) {
        console.error("Error setting up user profile/data in firestore:", err);
      }
    }
  };

  const addScanResult = async (scan: Omit<ScanResult, "id" | "date">) => {
    if (user) {
      try {
        const scanId = await saveScanResult(user.uid, scan);
        const newScan: ScanResult = {
          id: scanId,
          date: new Date().toISOString(),
          ...scan
        };
        setScans((prev) => [newScan, ...prev]);
      } catch (err) {
        console.error("Failed to save scan to firestore:", err);
      }
    } else {
      setPendingScan(scan);
    }
  };

  const checkout = () => {
    clearCart();
    setCartOpen(false);
  };

  return (
    <AppContext.Provider
      value={{
        products,
        cart,
        favorites,
        user,
        authLoading,
        cartOpen,
        scans,
        pendingFavorite,
        setPendingFavorite,
        pendingScan,
        setPendingScan,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleFavorite,
        isFavorite,
        setCartOpen,
        setUser,
        loadScans,
        addScanResult,
        checkout
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
