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
exports.handleStripeWebhook = exports.createPaymentIntent = exports.getWishlistWithProducts = exports.toggleWishlistItem = exports.onProductCreated = exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.analyzeSkin = exports.checkInstagramConnection = exports.publishToInstagramFeed = exports.instagramCallback = exports.getInstagramAuthUrl = void 0;
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
// Instagram Integration
var instagram_1 = require("./instagram");
Object.defineProperty(exports, "getInstagramAuthUrl", { enumerable: true, get: function () { return instagram_1.getInstagramAuthUrl; } });
Object.defineProperty(exports, "instagramCallback", { enumerable: true, get: function () { return instagram_1.instagramCallback; } });
Object.defineProperty(exports, "publishToInstagramFeed", { enumerable: true, get: function () { return instagram_1.publishToInstagramFeed; } });
Object.defineProperty(exports, "checkInstagramConnection", { enumerable: true, get: function () { return instagram_1.checkInstagramConnection; } });
// Gemini AI Skin Analysis (Genkit)
var skinAnalysis_1 = require("./skinAnalysis");
Object.defineProperty(exports, "analyzeSkin", { enumerable: true, get: function () { return skinAnalysis_1.analyzeSkin; } });
// Product Management (Admin)
var products_1 = require("./products");
Object.defineProperty(exports, "createProduct", { enumerable: true, get: function () { return products_1.createProduct; } });
Object.defineProperty(exports, "updateProduct", { enumerable: true, get: function () { return products_1.updateProduct; } });
Object.defineProperty(exports, "deleteProduct", { enumerable: true, get: function () { return products_1.deleteProduct; } });
Object.defineProperty(exports, "onProductCreated", { enumerable: true, get: function () { return products_1.onProductCreated; } });
// Wishlist (Server-side)
var wishlist_1 = require("./wishlist");
Object.defineProperty(exports, "toggleWishlistItem", { enumerable: true, get: function () { return wishlist_1.toggleWishlistItem; } });
Object.defineProperty(exports, "getWishlistWithProducts", { enumerable: true, get: function () { return wishlist_1.getWishlistWithProducts; } });
// Stripe Payments
var stripe_1 = require("./stripe");
Object.defineProperty(exports, "createPaymentIntent", { enumerable: true, get: function () { return stripe_1.createPaymentIntent; } });
Object.defineProperty(exports, "handleStripeWebhook", { enumerable: true, get: function () { return stripe_1.handleStripeWebhook; } });
//# sourceMappingURL=index.js.map