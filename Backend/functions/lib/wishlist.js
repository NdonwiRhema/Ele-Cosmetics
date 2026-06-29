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
exports.getWishlistWithProducts = exports.toggleWishlistItem = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
/**
 * Toggle a product in the user's wishlist/favorites array.
 */
exports.toggleWishlistItem = functions.https.onCall(async (data, context) => {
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
    }
    else if (action === "remove") {
        await userRef.update({
            favorites: admin.firestore.FieldValue.arrayRemove(productId),
        });
    }
    return { success: true };
});
/**
 * Get the user's full wishlist with product details.
 */
exports.getWishlistWithProducts = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "Login required");
    }
    const userId = context.auth.uid;
    const userDoc = await db.collection("users").doc(userId).get();
    if (!userDoc.exists) {
        return { products: [] };
    }
    const favoriteIds = userDoc.data()?.favorites || [];
    if (favoriteIds.length === 0) {
        return { products: [] };
    }
    // Fetch all favorited products
    const productDocs = await Promise.all(favoriteIds.map((id) => db.collection("products").doc(id).get()));
    const products = productDocs
        .filter((doc) => doc.exists)
        .map((doc) => ({ id: doc.id, ...doc.data() }));
    return { products };
});
//# sourceMappingURL=wishlist.js.map