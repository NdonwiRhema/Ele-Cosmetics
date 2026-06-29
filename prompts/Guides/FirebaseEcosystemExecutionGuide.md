# Firebase Ecosystem Execution Guide — ELE Cosmetics

> **Goal**: Migrate the ELE Cosmetics app from mock/localStorage-based services to the **full Firebase ecosystem**, enabling production-ready Authentication, AI-powered skin analysis via Gemini (Genkit), Cloud Storage, Firestore, Cloud Functions (Instagram, Wishlist, Purchases, Stripe, Products, Product Matching), Analytics, and Social Sharing.

---

## Table of Contents

1. [Architecture Overview & Current State Audit](#1-architecture-overview--current-state-audit)
2. [Phase 1 — Firebase Core Setup & Authentication](#2-phase-1--firebase-core-setup--authentication)
3. [Phase 2 — Firestore Database (User Data, Products, Scans, Wishlist)](#3-phase-2--firestore-database-user-data-products-scans-wishlist)
4. [Phase 3 — Google Cloud Storage (User Images)](#4-phase-3--google-cloud-storage-user-images)
5. [Phase 4 — Gemini AI Image Analysis via Genkit (Skin Matching)](#5-phase-4--gemini-ai-image-analysis-via-genkit-skin-matching)
6. [Phase 5 — Firebase Functions (Backend Infrastructure)](#6-phase-5--firebase-functions-backend-infrastructure)
7. [Phase 6 — Server-Side Stripe Integration (Purchases)](#7-phase-6--server-side-stripe-integration-purchases)
8. [Phase 7 — Firebase Analytics (Page Metrics)](#8-phase-7--firebase-analytics-page-metrics)
9. [Phase 8 — Social Sharing (Real APIs)](#9-phase-8--social-sharing-real-apis)
10. [Firestore Data Model & Schema](#10-firestore-data-model--schema)
11. [Environment Variables & Secrets](#11-environment-variables--secrets)
12. [Complete File-by-File Change Map](#12-complete-file-by-file-change-map)
13. [Dependency Installation Plan](#13-dependency-installation-plan)
14. [Verification Checklist](#14-verification-checklist)
15. [Execution Order Summary](#15-execution-order-summary)

---

## 1. Architecture Overview & Current State Audit

### Firebase Config (from `firebasePrompts.md`)

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyA7zSoXfE0XmE_p0lOa-nzaVGdgGyIhmJM",
  authDomain: "elecosmetics.firebaseapp.com",
  projectId: "elecosmetics",
  storageBucket: "elecosmetics.firebasestorage.app",
  messagingSenderId: "56156602225",
  appId: "1:56156602225:web:8e57dd77542948f46140d0",
  measurementId: "G-JYXL4TF0ED"
};
```

### Required Features (from `firebasePrompts.md`)

| # | Feature | Firebase Service | Status |
|---|---------|-----------------|--------|
| 1 | **Authentication** | Firebase Auth | ⚠️ Mock mode — `src/services/firebase.ts` has mock auth with localStorage |
| 2 | **Gemini AI Image Analysis** (Skin Matching) | Genkit + Vertex AI (Gemini) | ❌ Simulated — `analyzeSelfieWithGemini()` returns random mock data |
| 3 | **Google Cloud Storage** (User Images) | Firebase Storage | ❌ Not implemented — selfie images are only held in-memory as base64 |
| 4 | **Firestore Database** (User Data) | Cloud Firestore | ⚠️ Mock mode — `db` object simulates Firestore with localStorage |
| 5 | **Firebase Functions** (Backend) | Cloud Functions v2 | ⚠️ Partial — Instagram functions exist but nothing else (no wishlist, purchases, Stripe, products, product matching) |
| 6 | **Analytics** (Page Metrics) | Firebase Analytics / GA4 | ❌ Not initialized — `getAnalytics()` is referenced in config but never called |
| 7 | **Share Function** | Web Share API + Platform Intents | ⚠️ Partial — `sharing.ts` exists with intent URLs but Instagram on mobile send to the OS so that the user can share to their Instagram feed or story but on desktop it will open the instagram website so that the user can share to their Instagram feed or story |
| 8 | **Wishlist (Favorites)** | Firestore + Cloud Functions |  persisted to Firestore per-user |

### Current File Architecture

```
src/
├── services/
│   ├── firebase.ts          ← Mock auth + mock Firestore + mock Gemini
│   ├── instagram.ts         ← Mock Instagram OAuth + publishing
│   └── sharing.ts           ← Web Share API + platform intents (working)
├── context/
│   └── AppContext.tsx        ← All state management (localStorage-backed)
├── pages/
│   ├── Home.tsx
│   ├── Catalog.tsx
│   ├── ProductDetail.tsx
│   ├── MatchLab.tsx
│   ├── UserProfile.tsx
│   └── Checkout.tsx
├── components/              ← 27 components (all UI implemented)
└── assets/

Backend/
├── functions/
│   ├── src/
│   │   ├── index.ts         ← Exports Instagram functions
│   │   └── instagram.ts     ← Instagram OAuth + Content Publishing
│   ├── package.json
│   └── tsconfig.json
└── prompts/                  ← Empty (Genkit prompts go here)
```

### Transition Strategy

We will move from **mock/localStorage** to **real Firebase services** while preserving the existing UI/UX entirely. The changes are all at the **service layer** and **context/state layer** — no visual component changes are needed unless explicitly noted.

---

## 2. Phase 1 — Firebase Core Setup & Authentication

### 2.1 Goal
Replace mock auth in `firebase.ts` with real Firebase Authentication (Email/Password + Google Sign-In). Remove the mock service fallback pattern and use real Firebase SDK exclusively.

### 2.2 Prerequisites
- Firebase project `elecosmetics` already exists
- Firebase Auth enabled in the console with Email/Password and Google sign-in providers
- Environment variables set up via `.env` file

### 2.3 Implementation Steps

#### Step 1: Create `.env` file with Firebase credentials

**File**: `.env` [NEW]

```env
VITE_FIREBASE_API_KEY=AIzaSyA7zSoXfE0XmE_p0lOa-nzaVGdgGyIhmJM
VITE_FIREBASE_AUTH_DOMAIN=elecosmetics.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=elecosmetics
VITE_FIREBASE_STORAGE_BUCKET=elecosmetics.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=56156602225
VITE_FIREBASE_APP_ID=1:56156602225:web:8e57dd77542948f46140d0
VITE_FIREBASE_MEASUREMENT_ID=G-JYXL4TF0ED
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXX
```

> [!WARNING]
> Add `.env` to `.gitignore` immediately. Never commit API keys to version control. Create a `.env.example` with placeholder values for the team.

#### Step 2: Rewrite `firebase.ts` — Remove mocks, use real SDKs

**File**: `src/services/firebase.ts` [REWRITE]

```typescript
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, logEvent as fbLogEvent } from "firebase/analytics";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
export const functions = getFunctions(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Connect to emulators in development
if (import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === "true") {
  connectFunctionsEmulator(functions, "localhost", 5001);
}

// ─── Auth Helper Functions ───

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(email: string, password: string, displayName?: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(cred.user, { displayName });
  }
  return cred;
}

export async function loginWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function logout() {
  return signOut(auth);
}

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// ─── Analytics Helper ───

export function logEvent(eventName: string, params?: Record<string, any>) {
  fbLogEvent(analytics, eventName, params);
}
```

**Key changes:**
- Removed all `setupMockServices()` fallback code
- Removed the `isFirebaseConfigured` guard — now always real Firebase
- Added `getStorage()` for Cloud Storage
- Added `getAnalytics()` for Firebase Analytics
- Added `getFunctions()` for Cloud Functions access
- Added typed auth helpers: `loginWithEmail`, `registerWithEmail`, `loginWithGoogle`, `logout`, `onAuthChange`
- Added `logEvent()` analytics helper
- Removed `analyzeSelfieWithGemini()` — this moves to a dedicated Genkit service file

#### Step 3: Update `AppContext.tsx` — Use real Firebase Auth

**File**: `src/context/AppContext.tsx` [MODIFY]

Replace the mock `auth.onAuthStateChanged` call with real Firebase:

```typescript
import { onAuthChange } from "../services/firebase";
import type { User } from "firebase/auth";

// Change user state type:
const [user, setUserState] = useState<User | null>(null);

// In useEffect:
useEffect(() => {
  const unsubscribe = onAuthChange((firebaseUser) => {
    setUserState(firebaseUser);
    setAuthLoading(false);
    if (firebaseUser) {
      loadScansForUser(firebaseUser);
    } else {
      setScans([]);
    }
  });
  return () => unsubscribe();
}, []);
```

#### Step 4: Update `AuthPortal.tsx` and `AuthGateModal.tsx` — Use real auth functions

**File**: `src/components/AuthPortal.tsx` [MODIFY]

```typescript
import { loginWithEmail, registerWithEmail, loginWithGoogle } from "../services/firebase";

// Replace mock auth calls with real ones:
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);
  setLoading(true);
  try {
    if (isLogin) {
      const cred = await loginWithEmail(email, password);
      setUser(cred.user);
    } else {
      const cred = await registerWithEmail(email, password, displayName);
      setUser(cred.user);
    }
  } catch (err: any) {
    setError(err.message || "Authentication failed.");
  } finally {
    setLoading(false);
  }
};

// Add Google sign-in button handler:
const handleGoogleSignIn = async () => {
  try {
    const cred = await loginWithGoogle();
    setUser(cred.user);
  } catch (err: any) {
    setError(err.message);
  }
};
```

#### Step 5: Enable auth providers in Firebase Console

**Firebase Console Steps:**
1. Go to `console.firebase.google.com` → Project `elecosmetics`
2. Navigate to **Authentication** → **Sign-in method**
3. Enable **Email/Password** provider
4. Enable **Google** provider → Set support email → Save
5. Add authorized domains: `localhost`, `elecosmetics.web.app`, any custom domain

---

## 3. Phase 2 — Firestore Database (User Data, Products, Scans, Wishlist)

### 3.1 Goal
Migrate all data from localStorage to Cloud Firestore. This includes:
- User profiles
- Product catalog (admin-managed)
- Scan results (per-user)
- Wishlist / Favorites (per-user)
- Purchase history (per-user)
- Instagram tokens (per-user)

### 3.2 Firestore Collection Architecture

```
firestore/
├── users/
│   └── {userId}/
│       ├── profile: { displayName, email, photoURL, createdAt }
│       ├── favorites: string[]  (product IDs)
│       └── stripeCustomerId: string
│
├── products/
│   └── {productId}/
│       ├── name, price, description, ingredients, usage
│       ├── rating, category, image, shades[]
│       ├── gender: "male" | "female" | "unisex"
│       ├── skinConcerns: string[]   (e.g., ["acne", "dryness", "wrinkles"])
│       └── benefits: string[]
│
├── scans/
│   └── {scanId}/
│       ├── userId, date (Timestamp)
│       ├── undertone, skinType, toneHex, toneName
│       ├── explanation, blemishes, wrinkles, spots
│       ├── imageUrl (Cloud Storage ref)
│       ├── recommendedProductIds: string[]
│       ├── nextScanDate?: Timestamp
│       └── previousScanId?: string
│
├── purchases/
│   └── {purchaseId}/
│       ├── userId, stripePaymentIntentId
│       ├── items: CartItem[], totalAmount
│       ├── shippingAddress, status
│       └── createdAt: Timestamp
│
├── instagram_tokens/
│   └── {userId}/
│       ├── accessToken, igUserId, igUsername
│       ├── expiresIn, createdAt
│       └── refreshToken?
│
└── admin_config/
    └── genkit_system_prompt/
        └── prompt: string  (the Gemini system prompt)
```

### 3.3 Implementation Steps

#### Step 1: Create Firestore service module

**File**: `src/services/firestore.ts` [NEW]

```typescript
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, query, where, orderBy, getDocs, addDoc,
  serverTimestamp, Timestamp, arrayUnion, arrayRemove,
  onSnapshot
} from "firebase/firestore";
import { db } from "./firebase";
import type { Product, ScanResult, CartItem } from "../context/AppContext";

// ─── User Profiles ───

export async function createUserProfile(userId: string, data: {
  displayName: string;
  email: string;
  photoURL?: string;
}) {
  await setDoc(doc(db, "users", userId), {
    ...data,
    favorites: [],
    createdAt: serverTimestamp(),
  }, { merge: true });
}

export async function getUserProfile(userId: string) {
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? snap.data() : null;
}

// ─── Favorites / Wishlist ───

export async function addFavorite(userId: string, productId: string) {
  await updateDoc(doc(db, "users", userId), {
    favorites: arrayUnion(productId),
  });
}

export async function removeFavorite(userId: string, productId: string) {
  await updateDoc(doc(db, "users", userId), {
    favorites: arrayRemove(productId),
  });
}

export async function getFavorites(userId: string): Promise<string[]> {
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? (snap.data().favorites || []) : [];
}

// Subscribe to real-time favorites changes
export function onFavoritesChange(
  userId: string,
  callback: (favorites: string[]) => void
) {
  return onSnapshot(doc(db, "users", userId), (snap) => {
    if (snap.exists()) {
      callback(snap.data().favorites || []);
    }
  });
}

// ─── Products ───

export async function getAllProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(db, "products"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
}

export async function getProductById(productId: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, "products", productId));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Product) : null;
}

// For Genkit flow — get all products as JSON for the system prompt
export async function getProductsForAI(): Promise<any[]> {
  const snap = await getDocs(collection(db, "products"));
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
}

// ─── Scans ───

export async function saveScanResult(userId: string, scan: Omit<ScanResult, "id">) {
  const docRef = await addDoc(collection(db, "scans"), {
    userId,
    ...scan,
    date: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUserScans(userId: string): Promise<ScanResult[]> {
  const q = query(
    collection(db, "scans"),
    where("userId", "==", userId),
    orderBy("date", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      date: data.date instanceof Timestamp
        ? data.date.toDate().toISOString()
        : data.date,
      nextScanDate: data.nextScanDate instanceof Timestamp
        ? data.nextScanDate.toDate().toISOString()
        : data.nextScanDate,
    } as ScanResult;
  });
}

// ─── Purchases ───

export async function savePurchase(userId: string, purchase: {
  items: CartItem[];
  totalAmount: number;
  shippingAddress: any;
  stripePaymentIntentId: string;
}) {
  const docRef = await addDoc(collection(db, "purchases"), {
    userId,
    ...purchase,
    status: "completed",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUserPurchases(userId: string) {
  const q = query(
    collection(db, "purchases"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
```

#### Step 2: Seed products into Firestore

**File**: `Backend/scripts/seedProducts.ts` [NEW]

Create a one-time script to seed the 4 existing products into Firestore with the additional AI-matching fields (`gender`, `skinConcerns`, `benefits`):

```typescript
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

const products = [
  {
    id: "aura-serum",
    name: "Aura Radiance Serum",
    price: 85.0,
    description: "A luxury botanical elixir designed to infuse skin with deep, glowing hydration...",
    ingredients: "Organic Squalane, Damask Rose Extract, Jojoba Seed Oil, Tocopherol (Vitamin E), Coenzyme Q10, Neroli Blossom Oil.",
    usage: "Press 3-4 drops gently into clean, damp face and neck morning and night.",
    rating: 4.9,
    category: "serum",
    image: "/assets/aura_serum.png",
    shades: ["Roseate Dew", "Golden Shine", "Crystal Clear"],
    gender: "unisex",
    skinConcerns: ["dullness", "dehydration", "fine_lines", "uneven_texture"],
    benefits: ["Deep hydration", "Barrier repair", "Radiance boost", "Antioxidant protection"]
  },
  {
    id: "matte-lipstick",
    name: "Velvet Matte Lip Jewel",
    price: 45.0,
    description: "A highly pigmented satin lip color...",
    ingredients: "Botanical Squalane, Organic Shea Butter, Candelilla Wax, Castor Oil, Vitamin C, Iron Oxides.",
    usage: "Glide directly onto bare lips, starting from the center outward.",
    rating: 4.8,
    category: "lips",
    image: "/assets/matte_lipstick.png",
    shades: ["Crimson Silk", "Rosewood Velvet", "Warm Coral", "Spiced Nude"],
    gender: "female",
    skinConcerns: ["dry_lips", "uneven_lip_tone"],
    benefits: ["Long-wear color", "Moisturizing matte finish", "Vitamin C enriched"]
  },
  {
    id: "shimmer-highlighter",
    name: "Celestial Glow Highlighter",
    price: 62.0,
    description: "A micro-shimmer pressed powder...",
    ingredients: "Ethically Sourced Mica, Squalane, Freshwater Pearl Powder, Magnesium Stearate, Jojoba Esters.",
    usage: "Sweep onto cheekbones, brow bones, and the bridge of the nose.",
    rating: 4.7,
    category: "highlighter",
    image: "/assets/shimmer_highlighter.png",
    shades: ["Champagne Mist", "Rose Quartz", "Bronze Aura"],
    gender: "unisex",
    skinConcerns: ["dullness", "lack_of_radiance"],
    benefits: ["Glass-skin luminosity", "Pearl powder infused", "Natural wet-look glow"]
  },
  {
    id: "dew-moisturizer",
    name: "Hydra-Dew Gel Moisturizer",
    price: 72.0,
    description: "A refreshing water-gel moisturizer...",
    ingredients: "Hyaluronic Acid (Multi-Weight), Organic Aloe Vera Leaf Juice, Glycerin, Centella Asiatica, Cucumber Extract.",
    usage: "Smooth a small amount onto face and neck after serum application.",
    rating: 4.9,
    category: "cream",
    image: "/assets/dew_moisturizer.png",
    shades: ["Satin Silk"],
    gender: "unisex",
    skinConcerns: ["dehydration", "sensitivity", "redness", "acne_scars"],
    benefits: ["Deep multi-layer hydration", "Centella healing", "Lightweight, non-greasy", "Barrier strengthening"]
  }
];

async function seedProducts() {
  for (const product of products) {
    const { id, ...data } = product;
    await db.collection("products").doc(id).set(data);
    console.log(`Seeded product: ${id}`);
  }
  console.log("All products seeded successfully.");
}

seedProducts().catch(console.error);
```

**Run with**: `npx ts-node --esm Backend/scripts/seedProducts.ts`

#### Step 3: Update `AppContext.tsx` — Migrate from localStorage to Firestore

**File**: `src/context/AppContext.tsx` [MODIFY]

Replace all localStorage reads/writes with Firestore service calls:

```typescript
import {
  createUserProfile,
  getUserProfile,
  getFavorites,
  addFavorite,
  removeFavorite,
  getUserScans,
  saveScanResult,
  getAllProducts,
} from "../services/firestore";

// Products: Load from Firestore instead of hardcoded array
const [products, setProducts] = useState<Product[]>(productsData); // Keep as fallback

useEffect(() => {
  getAllProducts().then((firestoreProducts) => {
    if (firestoreProducts.length > 0) {
      setProducts(firestoreProducts);
    }
  }).catch(console.error);
}, []);

// Favorites: Load from Firestore when user logs in
const loadFavoritesForUser = async (userId: string) => {
  const favs = await getFavorites(userId);
  setFavorites(favs);
};

// Scans: Load from Firestore
const loadScansForUser = async (currUser: any) => {
  const userScans = await getUserScans(currUser.uid);
  setScans(userScans);
};

// toggleFavorite: Write to Firestore
const toggleFavorite = async (productId: string) => {
  if (!user) {
    setPendingFavorite(productId);
    return;
  }
  if (favorites.includes(productId)) {
    await removeFavorite(user.uid, productId);
    setFavorites((prev) => prev.filter((id) => id !== productId));
  } else {
    await addFavorite(user.uid, productId);
    setFavorites((prev) => [...prev, productId]);
  }
};

// addScanResult: Write to Firestore
const addScanResult = async (scan: Omit<ScanResult, "id" | "date">) => {
  if (!user) {
    setPendingScan(scan);
    return;
  }
  const scanId = await saveScanResult(user.uid, scan as Omit<ScanResult, "id">);
  const newScan: ScanResult = {
    id: scanId,
    date: new Date().toISOString(),
    ...scan,
  };
  setScans((prev) => [newScan, ...prev]);
};
```

#### Step 4: Create user profile document on first login

In `setUser()` inside AppContext, after successful login:

```typescript
const setUser = async (newUser: any) => {
  setUserState(newUser);
  if (newUser) {
    // Create or merge user profile in Firestore
    await createUserProfile(newUser.uid, {
      displayName: newUser.displayName || newUser.email?.split("@")[0] || "User",
      email: newUser.email || "",
      photoURL: newUser.photoURL || undefined,
    });

    await loadFavoritesForUser(newUser.uid);
    await loadScansForUser(newUser);

    // Resolve pending actions...
    if (pendingFavorite) {
      await addFavorite(newUser.uid, pendingFavorite);
      setFavorites((prev) =>
        prev.includes(pendingFavorite) ? prev : [...prev, pendingFavorite]
      );
      setPendingFavorite(null);
    }
    if (pendingScan) {
      await saveScanResult(newUser.uid, pendingScan as Omit<ScanResult, "id">);
      setPendingScan(null);
      await loadScansForUser(newUser);
    }
  }
};
```

#### Step 5: Set Firestore security rules

**File**: `firestore.rules` [NEW]

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users — only the owner can read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Products — anyone can read; only admin (via Cloud Functions) can write
    match /products/{productId} {
      allow read: if true;
      allow write: if false;  // Admin writes happen via Cloud Functions with admin SDK
    }

    // Scans — only the owner can read; writes happen via Cloud Functions (Genkit)
    match /scans/{scanId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if false;
    }

    // Purchases — only the owner can read; writes happen via Cloud Functions (Stripe)
    match /purchases/{purchaseId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow write: if false;  // Server-side only
    }

    // Instagram tokens — only the owner can read; writes from Cloud Functions
    match /instagram_tokens/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if false;  // Server-side only
    }

    // Admin config — read-only for Cloud Functions
    match /admin_config/{docId} {
      allow read, write: if false;  // Admin SDK only
    }
  }
}
```

#### Step 6: Create composite Firestore indexes

**File**: `firestore.indexes.json` [NEW]

```json
{
  "indexes": [
    {
      "collectionGroup": "scans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "date", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "purchases",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

---

## 4. Phase 3 — Google Cloud Storage (User Images)

### 4.1 Goal
Store user selfie images in Firebase Storage instead of holding them only in memory. This enables:
- Persisting scan images for before/after comparison
- Generating publicly accessible URLs for Instagram sharing
- Associating images with Firestore scan documents

### 4.2 Implementation Steps

#### Step 1: Create Storage service module

**File**: `src/services/storage.ts` [NEW]

```typescript
import { ref, uploadBytes, uploadString, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Upload a base64-encoded selfie image to Cloud Storage.
 * Returns the public download URL.
 */
export async function uploadSelfieImage(
  userId: string,
  base64Data: string,
  scanId?: string
): Promise<string> {
  const fileName = scanId
    ? `selfies/${userId}/${scanId}.jpg`
    : `selfies/${userId}/${Date.now()}.jpg`;

  const storageRef = ref(storage, fileName);

  // Remove the data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Content = base64Data.includes(",")
    ? base64Data.split(",")[1]
    : base64Data;

  await uploadString(storageRef, base64Content, "base64", {
    contentType: "image/jpeg",
  });

  return await getDownloadURL(storageRef);
}

/**
 * Upload a share card image (rendered from canvas) to Cloud Storage.
 * Returns a publicly accessible URL for Instagram/social media posting.
 */
export async function uploadShareCardImage(
  userId: string,
  imageBlob: Blob
): Promise<string> {
  const fileName = `share-cards/${userId}/${Date.now()}-scan.png`;
  const storageRef = ref(storage, fileName);

  await uploadBytes(storageRef, imageBlob, {
    contentType: "image/png",
  });

  return await getDownloadURL(storageRef);
}

/**
 * Upload a product image (admin use).
 */
export async function uploadProductImage(
  productId: string,
  imageFile: File
): Promise<string> {
  const fileName = `products/${productId}/${imageFile.name}`;
  const storageRef = ref(storage, fileName);

  await uploadBytes(storageRef, imageFile, {
    contentType: imageFile.type,
  });

  return await getDownloadURL(storageRef);
}
```

#### Step 2: Set Storage security rules

**File**: `storage.rules` [NEW]

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    // User selfies — users can upload to their own directory
    match /selfies/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId
                   && request.resource.size < 10 * 1024 * 1024  // 10MB max
                   && request.resource.contentType.matches('image/.*');
    }

    // Share cards — users can upload to their own directory
    match /share-cards/{userId}/{allPaths=**} {
      allow read: if true;  // Public read for social sharing
      allow write: if request.auth != null && request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024
                   && request.resource.contentType.matches('image/.*');
    }

    // Product images — admin only (via Cloud Functions / admin SDK)
    match /products/{allPaths=**} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

#### Step 3: Integrate image upload into the MatchLab scan flow

**File**: `src/pages/MatchLab.tsx` [MODIFY]

After the selfie is captured and before sending to Gemini AI:

```typescript
import { uploadSelfieImage } from "../services/storage";

// In the analysis flow:
const handleAnalyze = async () => {
  setLoading(true);

  let imageUrl: string | undefined;

  // Upload selfie to Cloud Storage if user is logged in
  if (user && capturedImage) {
    try {
      imageUrl = await uploadSelfieImage(user.uid, capturedImage);
    } catch (err) {
      console.error("Failed to upload selfie:", err);
      // Continue with analysis even if upload fails
    }
  }

  // Send to Gemini AI for analysis
  const analysisResult = await analyzeSkinWithGenkit(capturedImage);

  // Store the imageUrl with the scan result
  if (imageUrl) {
    analysisResult.imageUrl = imageUrl;
  }

  setResult(analysisResult);
  setLoading(false);
};
```

---

## 5. Phase 4 — Gemini AI Image Analysis via Genkit (Skin Matching)

### 5.1 Goal
Replace the mock `analyzeSelfieWithGemini()` function with a real **Firebase Genkit flow** that:
1. Accepts a selfie image (base64 or Cloud Storage URL)
2. Fetches all products from Firestore
3. Sends the image + products JSON + system prompt to Gemini 2.0 Flash
4. Returns structured JSON with skin analysis and ranked product recommendations

### 5.2 System Prompt (from `firebasePrompts.md`)

```
Detect the undertone, overtone and skin blemishes and uneven textures in the male or female skin from the provided image. Make sure to properly identify and be very specific about THE BLEMISHES ON all the different skin types as pertaining to African skin tones, lighter skin tones, fair skin tones, light medium skin tones, tan skin tones, dark tan skin tones, dark skin tones and deep skin tones. And provided to you is a JSON of all the products and the benefits they have and what aspects of the skin they remedy. Using all the identified imperfections and blemishes in the skin in the image provided create the most suitable product and provide a list of all the products that are a match as the most suitable for the user based on the identified imperfections and blemishes in the skin in the image provided viz a viz the Products JSON from the database which will contain information as to what gender the product is for (male or female), the issues addressible by products (and their ingredients) then return a JSON of all the suitable products and the benefits they have and what aspects of the skin they remedy. Rank the recommended products from the most suitable to the least suitable. Pick the top 3 products that best match the user's skin and skin concerns and return this array of JSON objects.
```

### 5.3 Implementation Steps

#### Step 1: Install Genkit dependencies in the Cloud Functions project

**File**: `Backend/functions/package.json` [MODIFY]

Add Genkit dependencies:

```json
{
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^5.0.0",
    "genkit": "^1.0.0",
    "@genkit-ai/firebase": "^1.0.0",
    "@genkit-ai/googleai": "^1.0.0",
    "@genkit-ai/vertexai": "^1.0.0",
    "zod": "^3.23.0"
  }
}
```

Then run: `cd Backend/functions && npm install`

#### Step 2: Create the Genkit skin analysis flow

**File**: `Backend/functions/src/skinAnalysis.ts` [NEW]

```typescript
import { genkit, z } from "genkit";
import { googleAI, gemini20Flash } from "@genkit-ai/googleai";
import * as admin from "firebase-admin";
import * as functions from "firebase-functions";

// Initialize Genkit with Google AI plugin
const ai = genkit({
  plugins: [googleAI()],
});

// ─── Output Schema ───
const SkinAnalysisOutputSchema = z.object({
  undertone: z.string().describe("The detected skin undertone (e.g., Warm Gold, Cool Pink, Neutral Olive)"),
  overtone: z.string().describe("The detected skin overtone"),
  skinType: z.string().describe("The overall skin type assessment"),
  toneHex: z.string().describe("The closest hex color code for the skin tone"),
  toneName: z.string().describe("A human-readable name for the skin tone shade"),
  blemishes: z.string().describe("Detailed description of any blemishes detected"),
  wrinkles: z.string().describe("Description of wrinkles or fine lines detected"),
  spots: z.string().describe("Description of spots, hyperpigmentation, or uneven areas"),
  unevenTextures: z.string().describe("Description of any uneven textures detected"),
  explanation: z.string().describe("A detailed explanation of the overall skin analysis"),
  recommendedProducts: z.array(z.object({
    id: z.string(),
    name: z.string(),
    matchScore: z.number().min(0).max(100),
    reason: z.string().describe("Why this product is recommended for the user's skin"),
    targetedConcerns: z.array(z.string()),
  })).max(3).describe("Top 3 most suitable products, ranked by match score"),
});

// ─── System Prompt ───
const SYSTEM_PROMPT = `Detect the undertone, overtone and skin blemishes and uneven textures in the male or female skin from the provided image. Make sure to properly identify and be very specific about THE BLEMISHES ON all the different skin types as pertaining to African skin tones, lighter skin tones, fair skin tones, light medium skin tones, tan skin tones, dark tan skin tones, dark skin tones and deep skin tones. And provided to you is a JSON of all the products and the benefits they have and what aspects of the skin they remedy. Using all the identified imperfections and blemishes in the skin in the image provided create the most suitable product and provide a list of all the products that are a match as the most suitable for the user based on the identified imperfections and blemishes in the skin in the image provided viz a viz the Products JSON from the database which will contain information as to what gender the product is for (male or female), the issues addressible by products (and their ingredients) then return a JSON of all the suitable products and the benefits they have and what aspects of the skin they remedy. Rank the recommended products from the most suitable to the least suitable. Pick the top 3 products that best match the user's skin and skin concerns and return this array of JSON objects.

IMPORTANT: You must return ONLY valid JSON matching the specified output schema. Do not include any markdown formatting, code blocks, or explanatory text outside the JSON.`;

// ─── Genkit Flow ───
export const analyzeSkinFlow = ai.defineFlow(
  {
    name: "analyzeSkin",
    inputSchema: z.object({
      imageBase64: z.string().describe("Base64-encoded selfie image"),
      userId: z.string().optional(),
    }),
    outputSchema: SkinAnalysisOutputSchema,
  },
  async (input) => {
    // Fetch all products from Firestore for context
    const productsSnap = await admin.firestore().collection("products").get();
    const products = productsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const productsJSON = JSON.stringify(products, null, 2);

    // Call Gemini with multimodal input (image + text)
    const response = await ai.generate({
      model: gemini20Flash,
      prompt: [
        {
          media: {
            contentType: "image/jpeg",
            url: `data:image/jpeg;base64,${input.imageBase64}`,
          },
        },
        {
          text: `${SYSTEM_PROMPT}\n\nHere is the Products JSON from the database:\n\n${productsJSON}`,
        },
      ],
      output: {
        schema: SkinAnalysisOutputSchema,
      },
      config: {
        temperature: 0.3,  // Lower temperature for more consistent analysis
        maxOutputTokens: 2048,
      },
    });

    const result = response.output;

    if (!result) {
      throw new Error("Gemini returned no output");
    }

    // Save the analysis result to Firestore if userId is provided
    if (input.userId) {
      await admin.firestore().collection("scans").add({
        userId: input.userId,
        date: admin.firestore.FieldValue.serverTimestamp(),
        ...result,
        recommendedProductIds: result.recommendedProducts.map((p) => p.id),
      });
    }

    return result;
  }
);

// ─── Cloud Function Wrapper ───
// Expose the Genkit flow as a callable Cloud Function
export const analyzeSkin = functions.https.onCall(async (data, context) => {
  // Auth is optional for analysis (guests can scan, but results aren't saved)
  const userId = context.auth?.uid;

  const { imageBase64 } = data;
  if (!imageBase64) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "imageBase64 is required"
    );
  }

  try {
    const result = await analyzeSkinFlow({
      imageBase64,
      userId,
    });
    return result;
  } catch (err: any) {
    console.error("Skin analysis failed:", err);
    throw new functions.https.HttpsError("internal", err.message);
  }
});
```

#### Step 3: Store the system prompt in Firestore (optional, for dynamic updates)

**File**: `Backend/functions/src/adminSetup.ts` [NEW — one-time run]

```typescript
import * as admin from "firebase-admin";

admin.initializeApp();

async function storeSystemPrompt() {
  await admin.firestore().collection("admin_config").doc("genkit_system_prompt").set({
    prompt: `Detect the undertone, overtone and skin blemishes and uneven textures...`,  // Full prompt here
    version: "1.0",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  console.log("System prompt stored in Firestore.");
}

storeSystemPrompt();
```

> [!TIP]
> Storing the system prompt in Firestore allows you to update the AI behavior without redeploying Cloud Functions. The Genkit flow can read the prompt dynamically from the `admin_config` collection.

#### Step 4: Create frontend Genkit service

**File**: `src/services/genkit.ts` [NEW]

```typescript
import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

export interface SkinAnalysisResult {
  undertone: string;
  overtone: string;
  skinType: string;
  toneHex: string;
  toneName: string;
  blemishes: string;
  wrinkles: string;
  spots: string;
  unevenTextures: string;
  explanation: string;
  recommendedProducts: Array<{
    id: string;
    name: string;
    matchScore: number;
    reason: string;
    targetedConcerns: string[];
  }>;
}

/**
 * Call the Genkit skin analysis Cloud Function.
 * Sends a base64-encoded selfie image and receives AI-powered skin analysis
 * with ranked product recommendations.
 */
export async function analyzeSkinWithGenkit(
  imageBase64: string
): Promise<SkinAnalysisResult> {
  const analyzeFn = httpsCallable<
    { imageBase64: string },
    SkinAnalysisResult
  >(functions, "analyzeSkin");

  // Strip the data URL prefix if present
  const base64Content = imageBase64.includes(",")
    ? imageBase64.split(",")[1]
    : imageBase64;

  const result = await analyzeFn({ imageBase64: base64Content });
  return result.data;
}
```

#### Step 5: Update `index.ts` to export the new function

**File**: `Backend/functions/src/index.ts` [MODIFY]

```typescript
import * as admin from "firebase-admin";

admin.initializeApp();

export {
  getInstagramAuthUrl,
  instagramCallback,
  publishToInstagramFeed,
  checkInstagramConnection
} from "./instagram";

export { analyzeSkin } from "./skinAnalysis";

// Phase 6 exports (Stripe):
// export { createPaymentIntent, handleStripeWebhook } from "./stripe";

// Phase 5 exports (Product management):
// export { createProduct, updateProduct, deleteProduct } from "./products";
```

#### Step 6: Update MatchLab to use real Genkit analysis

**File**: `src/pages/MatchLab.tsx` [MODIFY]

Replace the simulated call with the real Genkit call:

```typescript
import { analyzeSkinWithGenkit } from "../services/genkit";
import { uploadSelfieImage } from "../services/storage";

const handleAnalyze = async () => {
  if (!capturedImage) return;
  setStep("analyzing");
  setLoading(true);

  try {
    // 1. Call Genkit Cloud Function for AI analysis
    const analysisResult = await analyzeSkinWithGenkit(capturedImage);

    // 2. Upload selfie to Cloud Storage (if logged in)
    let imageUrl: string | undefined;
    if (user) {
      try {
        imageUrl = await uploadSelfieImage(user.uid, capturedImage);
      } catch (err) {
        console.warn("Selfie upload failed, continuing without image storage:", err);
      }
    }

    // 3. Map the Genkit response to the existing UI format
    setResult({
      undertone: analysisResult.undertone,
      skinType: analysisResult.skinType,
      toneHex: analysisResult.toneHex,
      toneName: analysisResult.toneName,
      explanation: analysisResult.explanation,
      blemishes: analysisResult.blemishes,
      wrinkles: analysisResult.wrinkles,
      spots: analysisResult.spots,
      recommendedProducts: analysisResult.recommendedProducts.map((p) => p.id),
      imageUrl,
    });

    setStep("results");
  } catch (err: any) {
    console.error("Skin analysis error:", err);
    setError(err.message || "Analysis failed. Please try again.");
    setStep("capture");
  } finally {
    setLoading(false);
  }
};
```

#### Step 7: Set up Google AI API key for Genkit

```bash
# Set the Google AI API key for Genkit (Gemini)
firebase functions:config:set googleai.api_key="YOUR_GOOGLE_AI_API_KEY"
```

Or, if using Vertex AI (recommended for production):
```bash
# Enable Vertex AI API in Google Cloud Console
gcloud services enable aiplatform.googleapis.com --project=elecosmetics
```

> [!IMPORTANT]
> For production, use **Vertex AI** instead of the Google AI developer API. Vertex AI has higher rate limits, SLAs, and data residency options. Switch the Genkit plugin from `@genkit-ai/googleai` to `@genkit-ai/vertexai` and change the model import accordingly.

---

## 6. Phase 5 — Firebase Functions (Backend Infrastructure)

### 6.1 Goal
Create all the server-side Cloud Functions needed for:
- **Wishlist persistence** (already handled via Firestore direct writes from Phase 2)
- **Product management** (CRUD operations by admin)
- **Product matching to AI analysis** (part of the Genkit flow in Phase 4)
- **Instagram integration** (already exists from RetainersExecutionGuide)
- **Stripe integration** (Phase 6)

### 6.2 Implementation Steps

#### Step 1: Create Product Management Cloud Functions

**File**: `Backend/functions/src/products.ts` [NEW]

```typescript
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();

/**
 * Create a new product (admin-only).
 * Called from an admin dashboard or script.
 */
export const createProduct = functions.https.onCall(async (data, context) => {
  // In production, check for admin custom claims:
  // if (!context.auth?.token?.admin) throw new functions.https.HttpsError("permission-denied", "Admin only");

  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required");
  }

  const {
    id, name, price, description, ingredients, usage,
    rating, category, image, shades,
    gender, skinConcerns, benefits
  } = data;

  if (!name || !price) {
    throw new functions.https.HttpsError("invalid-argument", "name and price are required");
  }

  const productData = {
    name, price, description, ingredients, usage,
    rating: rating || 0,
    category: category || "uncategorized",
    image: image || "",
    shades: shades || [],
    gender: gender || "unisex",
    skinConcerns: skinConcerns || [],
    benefits: benefits || [],
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  const docId = id || db.collection("products").doc().id;
  await db.collection("products").doc(docId).set(productData);

  return { success: true, productId: docId };
});

/**
 * Update an existing product.
 */
export const updateProduct = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required");
  }

  const { productId, ...updateData } = data;
  if (!productId) {
    throw new functions.https.HttpsError("invalid-argument", "productId is required");
  }

  await db.collection("products").doc(productId).update({
    ...updateData,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true };
});

/**
 * Delete a product.
 */
export const deleteProduct = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required");
  }

  const { productId } = data;
  if (!productId) {
    throw new functions.https.HttpsError("invalid-argument", "productId is required");
  }

  await db.collection("products").doc(productId).delete();
  return { success: true };
});

/**
 * Triggered after a new product is created — optionally re-index for search.
 */
export const onProductCreated = functions.firestore
  .document("products/{productId}")
  .onCreate(async (snap, context) => {
    const product = snap.data();
    console.log(`New product created: ${context.params.productId} — ${product.name}`);
    // Future: Update Algolia search index, generate thumbnails, etc.
  });
```

#### Step 2: Create Wishlist Cloud Functions (server-side backup)

**File**: `Backend/functions/src/wishlist.ts` [NEW]

```typescript
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();

/**
 * Toggle a product in the user's wishlist.
 * Uses Firestore arrayUnion/arrayRemove for atomic operations.
 */
export const toggleWishlistItem = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required");
  }

  const { productId, action } = data; // action: "add" | "remove"
  const userId = context.auth.uid;

  if (!productId || !action) {
    throw new functions.https.HttpsError("invalid-argument", "productId and action are required");
  }

  const userRef = db.collection("users").doc(userId);

  if (action === "add") {
    await userRef.update({
      favorites: admin.firestore.FieldValue.arrayUnion(productId),
    });
  } else if (action === "remove") {
    await userRef.update({
      favorites: admin.firestore.FieldValue.arrayRemove(productId),
    });
  }

  return { success: true };
});

/**
 * Get the user's full wishlist with product details.
 */
export const getWishlistWithProducts = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required");
  }

  const userId = context.auth.uid;
  const userDoc = await db.collection("users").doc(userId).get();

  if (!userDoc.exists) {
    return { products: [] };
  }

  const favoriteIds: string[] = userDoc.data()?.favorites || [];

  if (favoriteIds.length === 0) {
    return { products: [] };
  }

  // Fetch all favorited products
  const productDocs = await Promise.all(
    favoriteIds.map((id) => db.collection("products").doc(id).get())
  );

  const products = productDocs
    .filter((doc) => doc.exists)
    .map((doc) => ({ id: doc.id, ...doc.data() }));

  return { products };
});
```

#### Step 3: Update `index.ts` with all new exports

**File**: `Backend/functions/src/index.ts` [REWRITE]

```typescript
import * as admin from "firebase-admin";

admin.initializeApp();

// Instagram Integration
export {
  getInstagramAuthUrl,
  instagramCallback,
  publishToInstagramFeed,
  checkInstagramConnection
} from "./instagram";

// Gemini AI Skin Analysis (Genkit)
export { analyzeSkin } from "./skinAnalysis";

// Product Management (Admin)
export {
  createProduct,
  updateProduct,
  deleteProduct,
  onProductCreated
} from "./products";

// Wishlist (Server-side)
export {
  toggleWishlistItem,
  getWishlistWithProducts
} from "./wishlist";

// Stripe Payments (Phase 6)
export {
  createPaymentIntent,
  handleStripeWebhook
} from "./stripe";
```

---

## 7. Phase 6 — Server-Side Stripe Integration (Purchases)

### 7.1 Goal
Move payment processing from client-side simulation to **server-side Stripe integration** via Cloud Functions. This ensures:
- PCI compliance — card details never touch the frontend
- Secure payment intent creation
- Webhook-verified purchase recording in Firestore

### 7.2 Implementation Steps

#### Step 1: Install Stripe SDK in Cloud Functions

```bash
cd Backend/functions
npm install stripe
```

Update `Backend/functions/package.json`:
```json
{
  "dependencies": {
    "stripe": "^15.0.0"
  }
}
```

#### Step 2: Store Stripe secrets in Firebase config

```bash
firebase functions:config:set \
  stripe.secret_key="sk_test_XXXXXXXXXXXXXXXX" \
  stripe.webhook_secret="whsec_XXXXXXXXXXXXXXXX" \
  stripe.publishable_key="pk_test_XXXXXXXXXXXXXXXX"
```

#### Step 3: Create Stripe Cloud Functions

**File**: `Backend/functions/src/stripe.ts` [NEW]

```typescript
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";

const config = functions.config().stripe;
const stripe = new Stripe(config.secret_key, {
  apiVersion: "2024-12-18.acacia",
});

const db = admin.firestore();

/**
 * Create a Stripe PaymentIntent for the user's cart.
 * Called from the frontend checkout flow.
 */
export const createPaymentIntent = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required to checkout");
  }

  const { items, shippingAddress } = data;

  if (!items || items.length === 0) {
    throw new functions.https.HttpsError("invalid-argument", "Cart is empty");
  }

  // Calculate total amount server-side (never trust client-sent totals)
  let totalAmount = 0;
  const lineItems: any[] = [];

  for (const item of items) {
    const productDoc = await db.collection("products").doc(item.productId).get();
    if (!productDoc.exists) {
      throw new functions.https.HttpsError("not-found", `Product ${item.productId} not found`);
    }
    const product = productDoc.data()!;
    const itemTotal = product.price * item.quantity;
    totalAmount += itemTotal;
    lineItems.push({
      productId: item.productId,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      shade: item.shade,
      subtotal: itemTotal,
    });
  }

  // Convert to cents for Stripe
  const amountInCents = Math.round(totalAmount * 100);

  // Get or create Stripe customer
  let stripeCustomerId: string;
  const userDoc = await db.collection("users").doc(context.auth.uid).get();
  const userData = userDoc.data();

  if (userData?.stripeCustomerId) {
    stripeCustomerId = userData.stripeCustomerId;
  } else {
    const customer = await stripe.customers.create({
      email: context.auth.token.email || undefined,
      metadata: { firebaseUID: context.auth.uid },
    });
    stripeCustomerId = customer.id;
    await db.collection("users").doc(context.auth.uid).update({
      stripeCustomerId: customer.id,
    });
  }

  // Create PaymentIntent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: "usd",
    customer: stripeCustomerId,
    metadata: {
      firebaseUID: context.auth.uid,
      itemCount: items.length.toString(),
    },
    automatic_payment_methods: { enabled: true },
  });

  // Store a pending purchase record
  await db.collection("purchases").add({
    userId: context.auth.uid,
    stripePaymentIntentId: paymentIntent.id,
    items: lineItems,
    totalAmount,
    shippingAddress,
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    amount: totalAmount,
  };
});

/**
 * Stripe Webhook handler — confirms payment and updates purchase status.
 * Must be an HTTP function (not callable) for Stripe webhook delivery.
 */
export const handleStripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers["stripe-signature"];
  if (!sig) {
    res.status(400).send("Missing stripe-signature header");
    return;
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      sig,
      config.webhook_secret
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(`PaymentIntent succeeded: ${paymentIntent.id}`);

      // Update purchase status in Firestore
      const purchasesQuery = await db
        .collection("purchases")
        .where("stripePaymentIntentId", "==", paymentIntent.id)
        .get();

      for (const doc of purchasesQuery.docs) {
        await doc.ref.update({
          status: "completed",
          completedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      break;
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(`PaymentIntent failed: ${paymentIntent.id}`);

      const purchasesQuery = await db
        .collection("purchases")
        .where("stripePaymentIntentId", "==", paymentIntent.id)
        .get();

      for (const doc of purchasesQuery.docs) {
        await doc.ref.update({
          status: "failed",
          failedAt: admin.firestore.FieldValue.serverTimestamp(),
          failureMessage: paymentIntent.last_payment_error?.message || "Unknown error",
        });
      }
      break;
    }
  }

  res.json({ received: true });
});
```

#### Step 4: Create frontend Stripe service

**File**: `src/services/stripe.ts` [NEW]

```typescript
import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";
import { loadStripe, type Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null>;

export function getStripe() {
  if (!stripePromise) {
    stripePromise = loadStripe(
      import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
    );
  }
  return stripePromise;
}

export interface CheckoutItem {
  productId: string;
  quantity: number;
  shade: string;
}

/**
 * Create a Stripe PaymentIntent via Cloud Function.
 * Returns the client secret needed for Stripe Elements.
 */
export async function createCheckoutSession(
  items: CheckoutItem[],
  shippingAddress: any
): Promise<{
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
}> {
  const createPI = httpsCallable(functions, "createPaymentIntent");
  const result = await createPI({ items, shippingAddress });
  return result.data as any;
}
```

#### Step 5: Install Stripe frontend SDK

```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
```

#### Step 6: Update `Checkout.tsx` — Use real Stripe Elements

**File**: `src/pages/Checkout.tsx` [MODIFY]

Wrap the checkout page with `Elements` provider and use `CardElement` or `PaymentElement`:

```typescript
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { getStripe, createCheckoutSession } from "../services/stripe";

// In CheckoutPaymentForm:
const stripe = useStripe();
const elements = useElements();

const handlePayment = async () => {
  if (!stripe || !elements) return;

  setProcessing(true);

  // 1. Create PaymentIntent via Cloud Function
  const cartItems = cart.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
    shade: item.selectedShade,
  }));

  const { clientSecret } = await createCheckoutSession(cartItems, shippingAddress);

  // 2. Confirm payment with Stripe
  const { error, paymentIntent } = await stripe.confirmPayment({
    elements,
    clientSecret,
    confirmParams: {
      return_url: `${window.location.origin}/checkout?status=complete`,
    },
    redirect: "if_required",
  });

  if (error) {
    setError(error.message || "Payment failed");
  } else if (paymentIntent?.status === "succeeded") {
    checkout(); // Clear cart
    setStep("complete");
  }

  setProcessing(false);
};
```

> [!IMPORTANT]
> Register the Stripe webhook URL in the Stripe Dashboard:
> - Endpoint: `https://us-central1-elecosmetics.cloudfunctions.net/handleStripeWebhook`
> - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`

---

## 8. Phase 7 — Firebase Analytics (Page Metrics)

### 8.1 Goal
Implement Firebase Analytics / Google Analytics 4 (GA4) to track:
- Page views on every route
- Custom events: scan completion, product favorites, cart additions, purchases, share actions
- User properties: auth status, scan count

### 8.2 Implementation Steps

#### Step 1: Analytics is already initialized in `firebase.ts` (Phase 1)

The `getAnalytics(app)` call with the `measurementId: "G-JYXL4TF0ED"` automatically starts collecting basic page view data in GA4.

#### Step 2: Create analytics helper module

**File**: `src/services/analytics.ts` [NEW]

```typescript
import { logEvent } from "./firebase";

// ─── Page View Tracking ───

export function trackPageView(pageName: string, pagePath: string) {
  logEvent("page_view", {
    page_title: pageName,
    page_path: pagePath,
  });
}

// ─── Custom Events ───

export function trackScanCompleted(scanData: {
  undertone: string;
  skinType: string;
  toneName: string;
}) {
  logEvent("scan_completed", {
    undertone: scanData.undertone,
    skin_type: scanData.skinType,
    tone_name: scanData.toneName,
  });
}

export function trackProductFavorited(productId: string, productName: string) {
  logEvent("product_favorited", {
    product_id: productId,
    product_name: productName,
  });
}

export function trackProductUnfavorited(productId: string) {
  logEvent("product_unfavorited", {
    product_id: productId,
  });
}

export function trackAddToCart(productId: string, productName: string, shade: string, quantity: number) {
  logEvent("add_to_cart", {
    product_id: productId,
    product_name: productName,
    shade,
    quantity,
    currency: "USD",
  });
}

export function trackCheckoutStarted(cartTotal: number, itemCount: number) {
  logEvent("begin_checkout", {
    value: cartTotal,
    currency: "USD",
    items: itemCount,
  });
}

export function trackPurchaseCompleted(purchaseId: string, totalAmount: number) {
  logEvent("purchase", {
    transaction_id: purchaseId,
    value: totalAmount,
    currency: "USD",
  });
}

export function trackShareAction(platform: string, contentType: string) {
  logEvent("share", {
    method: platform,
    content_type: contentType,
  });
}

export function trackSignUp(method: string) {
  logEvent("sign_up", { method });
}

export function trackLogin(method: string) {
  logEvent("login", { method });
}

export function trackRescanNudgeAccepted() {
  logEvent("rescan_nudge_accepted");
}

export function trackRescanNudgeDismissed() {
  logEvent("rescan_nudge_dismissed");
}
```

#### Step 3: Add page view tracking to every route

**File**: `src/App.tsx` [MODIFY]

Add a route-level analytics tracker using `useLocation`:

```typescript
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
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

// Add inside <Router> but outside <Routes>:
function App() {
  return (
    <AppProvider>
      <Router>
        <AnalyticsTracker />
        <Layout>
          <Routes>...</Routes>
          <CartDrawer />
        </Layout>
      </Router>
    </AppProvider>
  );
}
```

#### Step 4: Instrument key user actions

Add analytics calls to the relevant components:

| Component | Event | Where to Call |
|-----------|-------|---------------|
| `AppContext.tsx` → `toggleFavorite()` | `trackProductFavorited` / `trackProductUnfavorited` | After successful Firestore write |
| `AppContext.tsx` → `addToCart()` | `trackAddToCart` | At the end of the function |
| `MatchLab.tsx` → after analysis complete | `trackScanCompleted` | When `result` is set |
| `Checkout.tsx` → payment success | `trackPurchaseCompleted` | After Stripe confirms |
| `ShareDrawer.tsx` → after share | `trackShareAction` | After `shareToSocial()` succeeds |
| `AuthPortal.tsx` → after login/signup | `trackLogin` / `trackSignUp` | In the success handler |
| `RescanNudgeCard.tsx` → accept/dismiss | `trackRescanNudgeAccepted` / `trackRescanNudgeDismissed` | In button handlers |

#### Step 5: Enable Analytics in Firebase Console

1. Go to Firebase Console → **Analytics** → Enable Google Analytics for the project
2. Link to the GA4 property `G-JYXL4TF0ED`
3. Configure **Data Streams** → Web → Verify `Measurement ID` matches
4. Set up **Custom Definitions** in GA4 for:
   - `undertone` (event-scoped)
   - `skin_type` (event-scoped)
   - `product_id` (event-scoped)
   - `tone_name` (event-scoped)

> [!TIP]
> Use the **DebugView** in Firebase Console during development to verify events are being received in real-time. Add `?debug_mode=true` to the URL or enable debug mode in the Firebase SDK.

---

## 9. Phase 8 — Social Sharing (Real APIs)

### 9.1 Current State
The sharing infrastructure from the Retainers guide is **already partially implemented**:
- `src/services/sharing.ts` — Web Share API + platform intent URLs ✅
- `src/services/instagram.ts` — Mock Instagram OAuth + publishing ⚠️
- `Backend/functions/src/instagram.ts` — Real Instagram Cloud Functions ✅
- `src/components/ShareDrawer.tsx` — Share UI with platform buttons ✅

### 9.2 Remaining Work

#### Step 1: Connect frontend Instagram service to real Cloud Functions

**File**: `src/services/instagram.ts` [REWRITE]

Replace the mock localStorage-based implementation with real Firebase Cloud Function calls:

```typescript
import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

/**
 * Check if the current user has connected their Instagram account.
 */
export async function isInstagramConnected(): Promise<{
  connected: boolean;
  username?: string;
}> {
  try {
    const checkFn = httpsCallable(functions, "checkInstagramConnection");
    const result = await checkFn();
    return result.data as { connected: boolean; username?: string };
  } catch {
    return { connected: false };
  }
}

/**
 * Start the Instagram OAuth flow by redirecting to Meta's authorization page.
 */
export async function connectInstagram(): Promise<void> {
  const getAuthUrl = httpsCallable(functions, "getInstagramAuthUrl");
  const result = await getAuthUrl();
  const { url } = result.data as { url: string };
  window.location.href = url; // Redirect to Instagram authorization
}

/**
 * Publish a scan result image and caption to the user's Instagram feed.
 */
export async function publishToInstagram(payload: {
  title: string;
  text: string;
  url?: string;
  imageUrl?: string;
}): Promise<boolean> {
  try {
    const { connected } = await isInstagramConnected();
    if (!connected) {
      await connectInstagram();
      return false; // Will redirect away
    }

    const publishFn = httpsCallable(functions, "publishToInstagramFeed");
    const caption = `${payload.text}\n\n${payload.url || window.location.href}`;

    await publishFn({
      imageUrl: payload.imageUrl || "",
      caption,
    });

    return true;
  } catch (err) {
    console.error("Instagram publishing failed:", err);
    return false;
  }
}
```

#### Step 2: Add analytics tracking to share actions

In `ShareDrawer.tsx`, after a successful share:

```typescript
import { trackShareAction } from "../services/analytics";

const handleShare = async (platform: string) => {
  const success = await shareToSocial(platform, payload);
  if (success) {
    trackShareAction(platform, "scan_results");
  }
};
```

---

## 10. Firestore Data Model & Schema

### Complete Collection Map

```
firestore/
│
├── 📁 users/{userId}
│   ├── displayName: string
│   ├── email: string
│   ├── photoURL: string?
│   ├── favorites: string[]           ← Product IDs (wishlist)
│   ├── stripeCustomerId: string?     ← From Stripe
│   └── createdAt: Timestamp
│
├── 📁 products/{productId}
│   ├── name: string
│   ├── price: number
│   ├── description: string
│   ├── ingredients: string
│   ├── usage: string
│   ├── rating: number
│   ├── category: string
│   ├── image: string                 ← Storage URL or asset path
│   ├── shades: string[]
│   ├── gender: "male" | "female" | "unisex"
│   ├── skinConcerns: string[]        ← ["acne", "dryness", ...]
│   ├── benefits: string[]            ← ["Hydration", "Glow", ...]
│   ├── createdAt: Timestamp
│   └── updatedAt: Timestamp
│
├── 📁 scans/{scanId}
│   ├── userId: string
│   ├── date: Timestamp
│   ├── undertone: string
│   ├── overtone: string?
│   ├── skinType: string
│   ├── toneHex: string
│   ├── toneName: string
│   ├── explanation: string
│   ├── blemishes: string
│   ├── wrinkles: string
│   ├── spots: string
│   ├── unevenTextures: string?
│   ├── imageUrl: string?             ← Cloud Storage URL
│   ├── recommendedProductIds: string[]
│   ├── nextScanDate: Timestamp?      ← 14-day rescan
│   └── previousScanId: string?       ← For before/after
│
├── 📁 purchases/{purchaseId}
│   ├── userId: string
│   ├── stripePaymentIntentId: string
│   ├── items: Array<{
│   │     productId, name, price, quantity, shade, subtotal
│   │   }>
│   ├── totalAmount: number
│   ├── shippingAddress: Map
│   ├── status: "pending" | "completed" | "failed" | "refunded"
│   ├── createdAt: Timestamp
│   ├── completedAt: Timestamp?
│   └── failureMessage: string?
│
├── 📁 instagram_tokens/{userId}
│   ├── accessToken: string
│   ├── igUserId: string
│   ├── igUsername: string
│   ├── expiresIn: number
│   └── createdAt: Timestamp
│
└── 📁 admin_config/genkit_system_prompt
    ├── prompt: string
    ├── version: string
    └── updatedAt: Timestamp
```

---

## 11. Environment Variables & Secrets

### Frontend (`.env`)

| Variable | Description | Source |
|----------|-------------|--------|
| `VITE_FIREBASE_API_KEY` | Firebase API key | Firebase Console → Project Settings |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth domain | `elecosmetics.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Project ID | `elecosmetics` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket | `elecosmetics.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM sender ID | `56156602225` |
| `VITE_FIREBASE_APP_ID` | Web app ID | Firebase Console |
| `VITE_FIREBASE_MEASUREMENT_ID` | GA4 measurement ID | `G-JYXL4TF0ED` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe public key | Stripe Dashboard |
| `VITE_USE_EMULATORS` | Use Firebase emulators | `"true"` in development |

### Backend (Firebase Functions Config)

```bash
# Instagram
firebase functions:config:set instagram.app_id="META_APP_ID"
firebase functions:config:set instagram.app_secret="META_APP_SECRET"
firebase functions:config:set instagram.redirect_uri="https://us-central1-elecosmetics.cloudfunctions.net/instagramCallback"

# Stripe
firebase functions:config:set stripe.secret_key="sk_test_XXX"
firebase functions:config:set stripe.webhook_secret="whsec_XXX"

# Google AI (for Genkit)
firebase functions:config:set googleai.api_key="GOOGLE_AI_API_KEY"
```

> [!CAUTION]
> Never commit real API keys, secrets, or tokens to Git. Use `.env` files (added to `.gitignore`) for frontend and `firebase functions:config` for backend secrets.

---

## 12. Complete File-by-File Change Map

### New Files

| File | Purpose | Phase |
|------|---------|-------|
| `.env` | Firebase + Stripe environment variables | 1 |
| `.env.example` | Template with placeholder values | 1 |
| `firestore.rules` | Firestore security rules | 2 |
| `firestore.indexes.json` | Composite index definitions | 2 |
| `storage.rules` | Cloud Storage security rules | 3 |
| `src/services/firestore.ts` | Firestore CRUD service (users, products, scans, purchases) | 2 |
| `src/services/storage.ts` | Cloud Storage upload service (selfies, share cards) | 3 |
| `src/services/genkit.ts` | Frontend Genkit callable wrapper | 4 |
| `src/services/stripe.ts` | Frontend Stripe integration | 6 |
| `src/services/analytics.ts` | Analytics event tracking helpers | 7 |
| `Backend/functions/src/skinAnalysis.ts` | Genkit flow + Gemini AI Cloud Function | 4 |
| `Backend/functions/src/products.ts` | Product CRUD Cloud Functions | 5 |
| `Backend/functions/src/wishlist.ts` | Wishlist Cloud Functions | 5 |
| `Backend/functions/src/stripe.ts` | Stripe PaymentIntent + Webhook Cloud Functions | 6 |
| `Backend/scripts/seedProducts.ts` | One-time product seeding script | 2 |

### Rewritten Files (major changes)

| File | Changes | Phase |
|------|---------|-------|
| `src/services/firebase.ts` | Remove all mock code; use real Firebase Auth, Firestore, Storage, Analytics, Functions | 1 |
| `src/services/instagram.ts` | Replace localStorage mocks with real Cloud Function calls | 8 |
| `Backend/functions/src/index.ts` | Export all new Cloud Functions | 5 |

### Modified Files (targeted edits)

| File | Changes | Phase |
|------|---------|-------|
| `src/context/AppContext.tsx` | Replace localStorage with Firestore calls; use real Firebase Auth types; add analytics tracking | 2, 7 |
| `src/components/AuthPortal.tsx` | Use real auth helpers; add Google sign-in button | 1 |
| `src/components/AuthGateModal.tsx` | Use real auth helpers | 1 |
| `src/pages/MatchLab.tsx` | Use Genkit for AI analysis; upload selfie to Storage; analytics | 4, 7 |
| `src/pages/Checkout.tsx` | Stripe Elements integration; real payment flow | 6 |
| `src/pages/UserProfile.tsx` | Load data from Firestore; purchase history display | 2 |
| `src/components/ShareDrawer.tsx` | Analytics tracking on share actions | 7, 8 |
| `src/components/ProfileScansList.tsx` | Load scans from Firestore | 2 |
| `src/App.tsx` | Add `AnalyticsTracker` component for page views | 7 |
| `Backend/functions/package.json` | Add Genkit, Stripe, Zod dependencies | 4, 6 |
| `package.json` | Add Stripe frontend SDK | 6 |
| `.gitignore` | Add `.env` | 1 |

---

## 13. Dependency Installation Plan

### Frontend (`npm install` from project root)

```bash
# Already installed:
# firebase, react, react-dom, react-router-dom, framer-motion, gsap, lucide-react, react-webcam

# New — Stripe frontend
npm install @stripe/stripe-js @stripe/react-stripe-js

# Optional — Share card image generation
npm install html2canvas
```

### Backend (`cd Backend/functions && npm install`)

```bash
# Already installed:
# firebase-admin, firebase-functions

# New — Genkit AI
npm install genkit @genkit-ai/firebase @genkit-ai/googleai @genkit-ai/vertexai zod

# New — Stripe
npm install stripe
```

---

## 14. Verification Checklist

### Phase 1 — Firebase Auth
- [ ] `.env` file exists with all Firebase credentials
- [ ] `.env` is in `.gitignore`
- [ ] `firebase.ts` initializes all services without mock fallbacks
- [ ] Email/Password login works end-to-end
- [ ] Email/Password registration works
- [ ] Google Sign-In popup works
- [ ] Sign-out clears user state
- [ ] `onAuthStateChanged` fires on page reload
- [ ] `AuthPortal` and `AuthGateModal` use real auth functions

### Phase 2 — Firestore
- [ ] Products seeded in Firestore (4 products with AI-matching fields)
- [ ] Products load from Firestore on app start (fallback to hardcoded if empty)
- [ ] User profile document created on first login
- [ ] Favorites persist to Firestore (add/remove)
- [ ] Favorites survive page reload (loaded from Firestore on auth)
- [ ] Scan results save to Firestore with all fields
- [ ] Scan history loads from Firestore sorted by date desc
- [ ] Firestore security rules deployed and tested
- [ ] Composite indexes created for scans and purchases

### Phase 3 — Cloud Storage
- [ ] Selfie images upload to `selfies/{userId}/` path
- [ ] Download URLs are valid and accessible
- [ ] Storage security rules deployed
- [ ] Share card images upload to `share-cards/{userId}/`
- [ ] Image size limits enforced (10MB selfies, 5MB share cards)

### Phase 4 — Genkit AI
- [ ] `skinAnalysis.ts` Cloud Function deploys without errors
- [ ] Genkit flow receives image + products JSON and returns structured analysis
- [ ] Output matches `SkinAnalysisOutputSchema` (Zod validation passes)
- [ ] Top 3 product recommendations are returned with match scores
- [ ] Frontend `analyzeSkinWithGenkit()` successfully calls the function
- [ ] MatchLab displays real AI analysis results
- [ ] Error handling works when Gemini API is unavailable

### Phase 5 — Cloud Functions
- [ ] All Cloud Functions deploy: `firebase deploy --only functions`
- [ ] `createProduct` creates a product in Firestore
- [ ] `updateProduct` updates product fields
- [ ] `deleteProduct` removes a product
- [ ] `toggleWishlistItem` adds/removes from user favorites array
- [ ] `getWishlistWithProducts` returns full product objects for favorite IDs
- [ ] Instagram functions still work after index.ts changes

### Phase 6 — Stripe
- [ ] Stripe SDK installed in both frontend and backend
- [ ] `createPaymentIntent` Cloud Function creates valid PaymentIntents
- [ ] Server-side price calculation prevents client-side tampering
- [ ] Stripe customer created and linked to Firebase UID
- [ ] Stripe Elements render in Checkout page
- [ ] Payment confirmation works end-to-end (test mode)
- [ ] Webhook handler updates purchase status in Firestore
- [ ] Webhook signature verification works

### Phase 7 — Analytics
- [ ] Firebase Analytics initializes with measurement ID
- [ ] Page views tracked on every route change
- [ ] `scan_completed` event fires after AI analysis
- [ ] `product_favorited` event fires on favorite toggle
- [ ] `add_to_cart` event fires on cart addition
- [ ] `purchase` event fires on successful payment
- [ ] `share` event fires on social sharing
- [ ] `sign_up` and `login` events fire on auth actions
- [ ] Events visible in Firebase Console DebugView
- [ ] Custom dimensions configured in GA4

### Phase 8 — Sharing
- [ ] Instagram service uses real Cloud Function calls (not localStorage mocks)
- [ ] Instagram OAuth flow redirects properly
- [ ] Instagram connection status checked via Cloud Function
- [ ] Publishing to Instagram feed works with real image URLs
- [ ] All other share platforms (Twitter, Facebook, WhatsApp, SMS, Email, Copy) work
- [ ] Web Share API works on mobile browsers
- [ ] Analytics tracked on every share action

---

## 15. Execution Order Summary

| Phase | Name | Dependencies | Estimated Time | Priority |
|-------|------|-------------|----------------|----------|
| **1** | Firebase Core Setup & Auth | None | 2–3 hours | 🔴 Critical |
| **2** | Firestore Database | Phase 1 | 3–4 hours | 🔴 Critical |
| **3** | Cloud Storage | Phase 1 | 1–2 hours | 🟡 High |
| **4** | Gemini AI / Genkit | Phases 1, 2, 3 | 3–4 hours | 🔴 Critical |
| **5** | Cloud Functions (Products, Wishlist) | Phases 1, 2 | 2–3 hours | 🟡 High |
| **6** | Stripe Payments | Phases 1, 2, 5 | 3–4 hours | 🟡 High |
| **7** | Firebase Analytics | Phase 1 | 1–2 hours | 🟢 Medium |
| **8** | Social Sharing (Real APIs) | Phases 1, 3, 5 | 1–2 hours | 🟢 Medium |

### Dependency Graph

```mermaid
graph TD
    P1[Phase 1: Firebase Auth] --> P2[Phase 2: Firestore]
    P1 --> P3[Phase 3: Cloud Storage]
    P1 --> P7[Phase 7: Analytics]
    P2 --> P4[Phase 4: Gemini AI / Genkit]
    P3 --> P4
    P2 --> P5[Phase 5: Cloud Functions]
    P2 --> P6[Phase 6: Stripe Payments]
    P5 --> P6
    P3 --> P8[Phase 8: Social Sharing]
    P5 --> P8
```

### Total Estimated Effort

| Scope | Hours |
|-------|-------|
| Phases 1–4 (Core Foundation) | **9–13 hours** |
| Phases 5–6 (Backend + Payments) | **5–7 hours** |
| Phases 7–8 (Analytics + Sharing) | **2–4 hours** |
| **Total** | **~16–24 hours** |

> [!IMPORTANT]
> **Phase 1 (Firebase Auth) must be completed first** — every other phase depends on real Firebase initialization. Phase 4 (Genkit) is the highest-complexity item and should be prioritized immediately after the core database is set up.

---

## Appendix A — Firebase CLI Commands Reference

```bash
# Login to Firebase CLI
firebase login

# Initialize Firebase in the project (first time only)
firebase init

# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Firestore indexes
firebase deploy --only firestore:indexes

# Deploy Storage rules
firebase deploy --only storage

# Deploy Cloud Functions
cd Backend/functions && npm run build
firebase deploy --only functions

# Deploy everything
firebase deploy

# Start emulators for local development
firebase emulators:start --only auth,firestore,functions,storage

# Set Cloud Functions environment config
firebase functions:config:set key="value"

# View current config
firebase functions:config:get
```

## Appendix B — Google AI / Vertex AI Setup for Genkit

### Option A: Google AI (Developer API — faster setup)

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an API key
3. Set in Functions config: `firebase functions:config:set googleai.api_key="YOUR_KEY"`

### Option B: Vertex AI (Production — recommended)

1. Enable Vertex AI API: `gcloud services enable aiplatform.googleapis.com --project=elecosmetics`
2. The Cloud Functions service account automatically has Vertex AI access
3. Change Genkit plugin from `@genkit-ai/googleai` to `@genkit-ai/vertexai`
4. Change model import: `import { vertexAI, gemini20Flash } from "@genkit-ai/vertexai"`

## Appendix C — Meta Developer App Setup for Instagram

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new App of type **"Business"**
3. Note `APP_ID` and `APP_SECRET` from **App Settings → Basic**
4. Add product: **"Instagram API with Instagram Login"**
5. Request permissions:
   - `instagram_business_basic`
   - `instagram_business_content_publish`
6. Set Valid OAuth Redirect URI: `https://us-central1-elecosmetics.cloudfunctions.net/instagramCallback`
7. Submit for **App Review** for production access
