import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";
import { loadStripe, type Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null>;

export function getStripe() {
  if (!stripePromise) {
    stripePromise = loadStripe(
      import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "pk_test_placeholder"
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
 */
export async function createCheckoutSession(
  items: CheckoutItem[],
  shippingAddress: any
): Promise<{
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
}> {
  const createPI = httpsCallable<
    { items: CheckoutItem[]; shippingAddress: any },
    { clientSecret: string; paymentIntentId: string; amount: number }
  >(functions, "createPaymentIntent");

  const result = await createPI({ items, shippingAddress });
  return result.data;
}
