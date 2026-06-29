import React from "react";

interface CartItem {
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
  };
  selectedShade: string;
  quantity: number;
}

interface CheckoutSummaryProps {
  cart: CartItem[];
  subtotal: number;
}

export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({
  cart,
  subtotal,
}) => {
  return (
    <div className="lg:col-span-4 bg-brand-cream/30 rounded-2xl border border-brand-charcoal/5 p-6 space-y-5 text-left">
      <h3 className="font-serif text-lg font-semibold text-brand-charcoal">Order Summary</h3>

      <div className="space-y-3 overflow-y-auto max-h-[220px] no-scrollbar">
        {cart.map((item) => (
          <div key={`${item.product.id}-${item.selectedShade}`} className="flex space-x-3 items-center">
            <div className="w-12 h-12 bg-white rounded border border-brand-charcoal/5 overflow-hidden flex-shrink-0">
              <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-grow min-w-0 text-xs">
              <h4 className="font-serif font-semibold text-brand-charcoal truncate leading-tight">{item.product.name}</h4>
              <p className="text-brand-charcoal/40 font-medium">Qty: {item.quantity}</p>
              <p className="text-brand-gold font-semibold">Shade: {item.selectedShade}</p>
            </div>
            <span className="text-xs font-bold text-brand-charcoal">
              ${(item.product.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <hr className="border-brand-charcoal/10" />

      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between text-brand-charcoal/60">
          <span>Shipping</span>
          <span>Complimentary</span>
        </div>
        <div className="flex justify-between font-bold text-sm text-brand-charcoal pt-1">
          <span>Total Due</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
