import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

interface CheckoutCompleteProps {
  orderNumber: string;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingZip: string;
}

export const CheckoutComplete: React.FC<CheckoutCompleteProps> = ({
  orderNumber,
  shippingName,
  shippingAddress,
  shippingCity,
  shippingZip,
}) => {
  return (
    <div className="text-center py-10 space-y-6 flex flex-col items-center">
      <div className="w-16 h-16 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-gold border border-brand-gold/15">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-brand-charcoal">
          Your Order is Placed
        </h2>
        <p className="text-xs text-brand-charcoal/50 font-sans tracking-wide">
          Order Number: <span className="font-bold text-brand-charcoal">{orderNumber}</span>
        </p>
        <p className="text-sm text-brand-charcoal/70 leading-relaxed font-sans max-w-sm mx-auto pt-2">
          Thank you, <span className="font-semibold">{shippingName}</span>. A shipping confirmation containing tracking information will be dispatched to your email shortly.
        </p>
      </div>

      <div className="bg-brand-alabaster rounded-xl p-5 border border-brand-charcoal/5 text-left w-full max-w-md space-y-3 font-sans">
        <h4 className="font-serif text-sm font-semibold text-brand-charcoal">Delivery Details</h4>
        <div className="text-xs space-y-1.5 text-brand-charcoal/75">
          <p><span className="font-semibold text-brand-charcoal">Address:</span> {shippingAddress}, {shippingCity}, {shippingZip}</p>
          <p><span className="font-semibold text-brand-charcoal">Carrier:</span> Eco-Delivery (Carbon Neutral)</p>
          <p><span className="font-semibold text-brand-charcoal">Estimated Delivery:</span> 3 - 5 business days</p>
        </div>
      </div>

      <div className="pt-2">
        <Link
          to="/catalog"
          className="bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-8 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 inline-block shadow-sm"
        >
          Return to Store
        </Link>
      </div>
    </div>
  );
};
