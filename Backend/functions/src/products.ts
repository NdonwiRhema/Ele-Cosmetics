import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();

/**
 * Create a new product (admin-only in production, simple auth check for simulation).
 */
export const createProduct = functions.https.onCall(async (data, context) => {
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
    name,
    price: Number(price),
    description: description || "",
    ingredients: ingredients || "",
    usage: usage || "",
    rating: Number(rating) || 0,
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
 * Triggered after a new product is created.
 */
export const onProductCreated = functions.firestore
  .document("products/{productId}")
  .onCreate(async (snap, context) => {
    const product = snap.data();
    console.log(`New product created: ${context.params.productId} — ${product.name}`);
  });
