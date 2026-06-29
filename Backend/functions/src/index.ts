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

// Stripe Payments
export {
  createPaymentIntent,
  handleStripeWebhook
} from "./stripe";
