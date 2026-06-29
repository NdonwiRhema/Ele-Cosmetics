import React from "react";
import { User, MapPin, Truck, ChevronRight } from "lucide-react";

interface CheckoutShippingFormProps {
  onSubmit: (e: React.FormEvent) => void;
  shippingName: string;
  setShippingName: (n: string) => void;
  shippingAddress: string;
  setShippingAddress: (a: string) => void;
  shippingCity: string;
  setShippingCity: (c: string) => void;
  shippingZip: string;
  setShippingZip: (z: string) => void;
}

export const CheckoutShippingForm: React.FC<CheckoutShippingFormProps> = ({
  onSubmit,
  shippingName,
  setShippingName,
  shippingAddress,
  setShippingAddress,
  shippingCity,
  setShippingCity,
  shippingZip,
  setShippingZip,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-5 text-left">
      <div className="flex items-center space-x-2 pb-2">
        <Truck className="w-5 h-5 text-brand-gold" />
        <h2 className="font-serif text-xl font-semibold text-brand-charcoal">Delivery Details</h2>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold flex items-center space-x-1">
          <User className="w-3 h-3" />
          <span>Full Name</span>
        </label>
        <input
          type="text"
          required
          placeholder="Jane Doe"
          value={shippingName}
          onChange={(e) => setShippingName(e.target.value)}
          className="w-full bg-brand-alabaster border border-brand-charcoal/10 px-4 py-2.5 rounded-md text-sm text-brand-charcoal focus:outline-none focus:border-brand-gold"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold flex items-center space-x-1">
          <MapPin className="w-3 h-3" />
          <span>Street Address</span>
        </label>
        <input
          type="text"
          required
          placeholder="123 Luxury Lane"
          value={shippingAddress}
          onChange={(e) => setShippingAddress(e.target.value)}
          className="w-full bg-brand-alabaster border border-brand-charcoal/10 px-4 py-2.5 rounded-md text-sm text-brand-charcoal focus:outline-none focus:border-brand-gold"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold block">
            City
          </label>
          <input
            type="text"
            required
            placeholder="New York"
            value={shippingCity}
            onChange={(e) => setShippingCity(e.target.value)}
            className="w-full bg-brand-alabaster border border-brand-charcoal/10 px-4 py-2.5 rounded-md text-sm text-brand-charcoal focus:outline-none focus:border-brand-gold"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase tracking-wider text-brand-charcoal/50 font-bold block">
            Postal Code
          </label>
          <input
            type="text"
            required
            placeholder="10001"
            value={shippingZip}
            onChange={(e) => setShippingZip(e.target.value)}
            className="w-full bg-brand-alabaster border border-brand-charcoal/10 px-4 py-2.5 rounded-md text-sm text-brand-charcoal focus:outline-none focus:border-brand-gold"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-4 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-1.5 shadow-sm"
      >
        <span>Continue to Payment</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </form>
  );
};
