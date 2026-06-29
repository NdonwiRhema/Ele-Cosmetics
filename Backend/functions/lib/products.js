"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.onProductCreated = exports.deleteProduct = exports.updateProduct = exports.createProduct = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
/**
 * Create a new product (admin-only in production, simple auth check for simulation).
 */
exports.createProduct = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "Login required");
    }
    const { id, name, price, description, ingredients, usage, rating, category, image, shades, gender, skinConcerns, benefits } = data;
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
exports.updateProduct = functions.https.onCall(async (data, context) => {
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
exports.deleteProduct = functions.https.onCall(async (data, context) => {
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
exports.onProductCreated = functions.firestore
    .document("products/{productId}")
    .onCreate(async (snap, context) => {
    const product = snap.data();
    console.log(`New product created: ${context.params.productId} — ${product.name}`);
});
//# sourceMappingURL=products.js.map