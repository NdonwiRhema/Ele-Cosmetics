import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Loader2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { CheckoutShippingForm } from "../components/CheckoutShippingForm";
import { CheckoutPaymentForm } from "../components/CheckoutPaymentForm";
import { CheckoutComplete } from "../components/CheckoutComplete";
import { CheckoutSummary } from "../components/CheckoutSummary";
import { Elements } from "@stripe/react-stripe-js";
import { getStripe, createCheckoutSession } from "../services/stripe";

export const Checkout: React.FC = () => {
  const { cart, checkout } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [shippingName, setShippingName] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingZip, setShippingZip] = useState("");

  const [placedOrderNumber, setPlacedOrderNumber] = useState("");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [stripeAmount, setStripeAmount] = useState<number>(0);
  const [loadingPaymentSession, setLoadingPaymentSession] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (shippingName && shippingAddress && shippingCity && shippingZip) {
      setLoadingPaymentSession(true);
      setError(null);

      try {
        const checkoutItems = cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          shade: item.selectedShade,
        }));

        const addressPayload = {
          name: shippingName,
          address: shippingAddress,
          city: shippingCity,
          zip: shippingZip,
        };

        const session = await createCheckoutSession(checkoutItems, addressPayload);
        setClientSecret(session.clientSecret);
        setStripeAmount(session.amount);
        setStep(2);
      } catch (err: any) {
        console.error("Failed to initiate payment session:", err);
        setError(err.message || "Unable to initiate secure payment. Please try again.");
      } finally {
        setLoadingPaymentSession(false);
      }
    }
  };

  const handlePaymentSuccess = (paymentIntentId: string) => {
    const orderNum = "ELE-" + Math.floor(100000 + Math.random() * 900000);
    setPlacedOrderNumber(orderNum);
    checkout(); // Clear the cart
    setStep(3);
  };

  if (cart.length === 0 && step !== 3) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl text-brand-charcoal font-semibold">Your Cart is Empty</h2>
        <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto leading-relaxed">
          Add some luxury formulations to your bag before proceeding to checkout.
        </p>
        <Link
          to="/catalog"
          className="bg-brand-charcoal text-brand-alabaster hover:bg-brand-gold hover:text-brand-charcoal px-6 py-2.5 text-xs font-semibold uppercase tracking-wider rounded inline-block"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 md:space-y-12">
      {/* Checkout Progress Steps Indicator */}
      <div className="flex items-center justify-center space-x-3 text-xs font-semibold uppercase tracking-widest font-sans border-b border-brand-charcoal/5 pb-5">
        <span className={`${step === 1 ? "text-brand-gold" : "text-brand-charcoal/40"}`}>
          1. Shipping
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-brand-charcoal/20" />
        <span className={`${step === 2 ? "text-brand-gold" : "text-brand-charcoal/40"}`}>
          2. Payment
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-brand-charcoal/20" />
        <span className={`${step === 3 ? "text-brand-gold" : "text-brand-charcoal/40"}`}>
          3. Complete
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-brand-charcoal/5 shadow-sm p-6 sm:p-8">
          {error && (
            <div className="bg-red-50 text-red-600 border border-red-100 rounded-md p-3 text-xs font-medium mb-5">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="relative">
              {loadingPaymentSession && (
                <div className="absolute inset-0 bg-white/70 z-10 flex flex-col items-center justify-center space-y-3 rounded-2xl">
                  <Loader2 className="w-8 h-8 text-brand-gold animate-spin" />
                  <span className="text-xs font-semibold text-brand-charcoal/70 uppercase tracking-wider">
                    Initiating Secure Checkout...
                  </span>
                </div>
              )}
              <CheckoutShippingForm
                onSubmit={handleShippingSubmit}
                shippingName={shippingName}
                setShippingName={setShippingName}
                shippingAddress={shippingAddress}
                setShippingAddress={setShippingAddress}
                shippingCity={shippingCity}
                setShippingCity={setShippingCity}
                shippingZip={shippingZip}
                setShippingZip={setShippingZip}
              />
            </div>
          )}

          {step === 2 && clientSecret && (
            <Elements stripe={getStripe()} options={{ clientSecret }}>
              <CheckoutPaymentForm
                clientSecret={clientSecret}
                amount={stripeAmount}
                shippingName={shippingName}
                onSuccess={handlePaymentSuccess}
                onBack={() => setStep(1)}
              />
            </Elements>
          )}

          {step === 3 && (
            <CheckoutComplete
              orderNumber={placedOrderNumber}
              shippingName={shippingName}
              shippingAddress={shippingAddress}
              shippingCity={shippingCity}
              shippingZip={shippingZip}
            />
          )}
        </div>

        {step !== 3 && <CheckoutSummary cart={cart} subtotal={subtotal} />}
      </div>
    </div>
  );
};
