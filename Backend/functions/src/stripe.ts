import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";

// Read from config, fallback to environment or mock key
const config = functions.config().stripe || {
  secret_key: "mock_secret_key",
  webhook_secret: "mock_webhook_secret",
};

const stripe = new Stripe(config.secret_key, {
  apiVersion: "2024-12-18.acacia" as any,
});

const db = admin.firestore();

/**
 * Create a Stripe PaymentIntent for checkout.
 */
export const createPaymentIntent = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required to checkout");
  }

  const { items, shippingAddress } = data;

  if (!items || items.length === 0) {
    throw new functions.https.HttpsError("invalid-argument", "Cart is empty");
  }

  // Calculate total amount server-side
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
    try {
      const customer = await stripe.customers.create({
        email: context.auth.token.email || undefined,
        metadata: { firebaseUID: context.auth.uid },
      });
      stripeCustomerId = customer.id;
      await db.collection("users").doc(context.auth.uid).update({
        stripeCustomerId: customer.id,
      });
    } catch (err: any) {
      console.warn("Failed to create stripe customer, falling back to local client profile:", err);
      stripeCustomerId = "mock-customer-id";
    }
  }

  // Create PaymentIntent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: "usd",
    customer: stripeCustomerId === "mock-customer-id" ? undefined : stripeCustomerId,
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
 * Stripe Webhook handler.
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

  // Handle successful payments
  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(`PaymentIntent succeeded: ${paymentIntent.id}`);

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
          failureMessage: paymentIntent.last_payment_error?.message || "Payment failed",
        });
      }
      break;
    }
  }

  res.json({ received: true });
});
