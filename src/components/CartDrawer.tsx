import React from "react";
import { Link } from "react-router-dom";
import { X, ShoppingBag, Plus, Minus, Trash2, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";

export const CartDrawer: React.FC = () => {
  const { cart, cartOpen, setCartOpen, updateCartQuantity, removeFromCart } = useApp();

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          {/* Dark Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black cursor-pointer"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-brand-alabaster shadow-2xl flex flex-col h-full border-l border-brand-charcoal/10"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-brand-charcoal/5 flex items-center justify-between bg-brand-cream/30">
              <div className="flex items-center space-x-2.5">
                <ShoppingBag className="w-5 h-5 text-brand-gold" />
                <h3 className="font-serif text-xl font-semibold text-brand-charcoal">Your Collection</h3>
                <span className="text-xs bg-brand-charcoal/10 px-2 py-0.5 rounded-full text-brand-charcoal font-medium">
                  {cart.length}
                </span>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-full hover:bg-brand-charcoal/5 transition-colors text-brand-charcoal/70 hover:text-brand-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-grow overflow-y-auto px-6 py-4 space-y-4 no-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-brand-cream/30 flex items-center justify-center text-brand-charcoal/30">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-serif text-lg font-medium text-brand-charcoal">Your cart is empty</p>
                    <p className="text-sm text-brand-charcoal/50 max-w-xs px-4">
                      Explore our collections and find the perfect match for your skin tone.
                    </p>
                  </div>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="mt-2 bg-brand-charcoal text-brand-alabaster hover:bg-brand-gold hover:text-brand-charcoal px-6 py-2.5 text-sm font-medium tracking-wider rounded-md transition-all duration-300"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-widest text-brand-charcoal/40 font-semibold mb-2">
                    Tip: Swipe left on items to delete
                  </p>
                  {cart.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedShade}`}
                      className="relative overflow-hidden rounded-xl border border-brand-charcoal/5 bg-white shadow-sm"
                    >
                      {/* Swipe Underlay Action (Red delete button behind card) */}
                      <div className="absolute inset-0 bg-red-500 flex items-center justify-end pr-6 text-white rounded-xl">
                        <div className="flex flex-col items-center space-y-1">
                          <Trash2 className="w-5 h-5" />
                          <span className="text-[9px] font-sans font-medium uppercase tracking-wider">Remove</span>
                        </div>
                      </div>

                      {/* Foreground Swipable Card */}
                      <motion.div
                        drag="x"
                        dragDirectionLock
                        dragConstraints={{ left: -120, right: 0 }}
                        dragElastic={0.15}
                        onDragEnd={(_, info) => {
                          // If swiped far enough left, trigger removal
                          if (info.offset.x < -90) {
                            removeFromCart(item.product.id, item.selectedShade);
                          }
                        }}
                        className="relative z-10 bg-white p-4 flex space-x-4 touch-pan-y"
                      >
                        <div className="w-20 h-20 bg-brand-alabaster rounded-lg overflow-hidden flex-shrink-0 border border-brand-charcoal/5">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-grow flex flex-col justify-between">
                          <div>
                            <h4 className="font-serif text-sm font-semibold text-brand-charcoal line-clamp-1">
                              {item.product.name}
                            </h4>
                            <p className="text-xs text-brand-gold font-sans font-medium mt-0.5">
                              Shade: {item.selectedShade}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            {/* Quantity Controls */}
                            <div className="flex items-center space-x-1 border border-brand-charcoal/10 rounded bg-brand-alabaster p-0.5">
                              <button
                                onClick={() => updateCartQuantity(item.product.id, item.selectedShade, item.quantity - 1)}
                                className="p-1 hover:bg-brand-charcoal/5 rounded transition-colors text-brand-charcoal/60"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-semibold px-2 text-brand-charcoal w-6 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQuantity(item.product.id, item.selectedShade, item.quantity + 1)}
                                className="p-1 hover:bg-brand-charcoal/5 rounded transition-colors text-brand-charcoal/60"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Price */}
                            <div className="text-sm font-semibold text-brand-charcoal">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="px-6 py-6 border-t border-brand-charcoal/10 bg-brand-cream/20 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-brand-charcoal/60">
                    <span>Shipping</span>
                    <span className="font-medium text-brand-charcoal">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-brand-charcoal">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-2">
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="w-full bg-brand-charcoal text-brand-alabaster hover:bg-brand-gold hover:text-brand-charcoal py-3 px-4 font-medium text-sm rounded-md transition-all duration-300 flex items-center justify-center space-x-2 tracking-wider shadow-sm group"
                  >
                    <span>Proceed to Checkout</span>
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <button
                    onClick={() => setCartOpen(false)}
                    className="w-full text-brand-charcoal/60 hover:text-brand-charcoal py-2 text-xs font-medium transition-colors text-center"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
