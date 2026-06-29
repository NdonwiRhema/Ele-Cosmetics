import {
  doc, getDoc, setDoc, updateDoc,
  collection, query, where, orderBy, getDocs, addDoc,
  serverTimestamp, Timestamp, arrayUnion, arrayRemove,
  onSnapshot
} from "firebase/firestore";
import { db } from "./firebase";
import type { Product, ScanResult } from "../context/AppContext";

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

// ─── Scans ───

export async function saveScanResult(userId: string, scan: Omit<ScanResult, "id" | "date">) {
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
  items: any[];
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
