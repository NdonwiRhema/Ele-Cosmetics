import React, { useState } from "react";
import { CreditCard, CheckCircle2 } from "lucide-react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

interface CheckoutPaymentFormProps {
  clientSecret: string | null;
  amount: number;
  shippingName: string;
  onSuccess: (paymentIntentId: string) => void;
  onBack: () => void;
}

export const CheckoutPaymentForm: React.FC<CheckoutPaymentFormProps> = ({
  clientSecret,
  amount,
  shippingName,
  onSuccess,
  onBack,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe has not loaded yet
      return;
    }

    if (!clientSecret) {
      // Missing client secret (e.g. mock mode or configuration issue)
      setError("Stripe configuration error. Missing payment client secret.");
      return;
    }

    setProcessing(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setError("Card element not found.");
      setProcessing(false);
      return;
    }

    try {
      const { paymentIntent, error: confirmError } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: shippingName,
            },
          },
        }
      );

      if (confirmError) {
        setError(confirmError.message || "Payment confirmation failed.");
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        onSuccess(paymentIntent.id);
      } else {
        setError("Payment was not completed successfully.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during payment.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      <div className="flex items-center space-x-2 pb-2">
        <CreditCard className="w-5 h-5 text-brand-gold" />
        <h2 className="font-serif text-xl font-semibold text-brand-charcoal">Secure Billing</h2>
      </div>

      <div className="bg-brand-cream/20 border border-brand-gold/15 rounded-xl p-5 space-y-2">
        <div className="text-xs text-brand-charcoal/60">Total Amount due:</div>
        <div className="font-serif text-2xl font-semibold text-brand-charcoal">
          ${amount.toFixed(2)}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 border border-red-100 rounded-md p-3 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="space-y-2.5">
        <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold block">
          Credit or Debit Card
        </label>
        <div className="bg-brand-alabaster border border-brand-charcoal/10 px-4 py-4 rounded-md focus-within:border-brand-gold">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "14px",
                  color: "#1A1C1E", // brand-charcoal
                  fontFamily: "Inter, sans-serif",
                  "::placeholder": {
                    color: "rgba(26, 28, 30, 0.4)",
                  },
                },
                invalid: {
                  color: "#ef4444",
                },
              },
            }}
          />
        </div>
        <span className="text-[10px] text-brand-charcoal/40 font-sans block leading-normal">
          Payments are secured and processed using Stripe. We do not store your credit card information.
        </span>
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={processing}
          className="py-3 px-6 rounded-md border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={!stripe || processing}
          className="flex-grow bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-6 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
        >
          <span>{processing ? "Processing..." : "Complete Order"}</span>
          <CheckCircle2 className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
