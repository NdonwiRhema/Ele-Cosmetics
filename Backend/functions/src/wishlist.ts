import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();

/**
 * Toggle a product in the user's wishlist/favorites array.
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
