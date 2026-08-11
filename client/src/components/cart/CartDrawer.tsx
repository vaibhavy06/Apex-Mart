import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Trash2,
  Tag,
  ArrowRight,
  Truck,
  Sparkles,
  Check,
} from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import toast from 'react-hot-toast';

export function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscountAmount,
    getShippingFee,
    getTaxAmount,
    getTotal,
    getTotalItemCount,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const navigate = useNavigate();

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const shipping = getShippingFee();
  const tax = getTaxAmount();
  const total = getTotal();
  const freeShippingThreshold = 499;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setIsApplying(true);
    const code = couponInput.trim().toUpperCase();

    if (code === 'APEXFIRST') {
      applyCoupon({
        code: 'APEXFIRST',
        discountType: 'PERCENTAGE',
        discountValue: 15,
        minOrderValue: 499,
        maxDiscount: 1000,
      });
      toast.success('Coupon APEXFIRST applied! 15% discount activated.');
      setCouponInput('');
    } else if (code === 'MEGA500') {
      if (subtotal < 2999) {
        toast.error('Coupon MEGA500 requires minimum order value of ₹2,999');
      } else {
        applyCoupon({
          code: 'MEGA500',
          discountType: 'FIXED',
          discountValue: 500,
          minOrderValue: 2999,
        });
        toast.success('Coupon MEGA500 applied! ₹500 flat discount.');
        setCouponInput('');
      }
    } else if (code === 'TECH20') {
      applyCoupon({
        code: 'TECH20',
        discountType: 'PERCENTAGE',
        discountValue: 20,
        minOrderValue: 5000,
        maxDiscount: 2500,
      });
      toast.success('Coupon TECH20 applied! 20% discount activated.');
      setCouponInput('');
    } else {
      toast.error('Invalid or expired coupon code');
    }
    setIsApplying(false);
  };

  const handleCheckout = () => {
    setIsOpen(false);
    navigate('/checkout');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        />

        {/* Drawer Panel */}
        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Shopping Cart ({getTotalItemCount()})
                  </h2>
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                    Instant Fast Checkout
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress Indicator */}
            <div className="bg-slate-50 p-4 border-b border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5 text-primary-700">
                  <Truck className="w-4 h-4 text-primary-600" />
                  {amountToFreeShipping === 0
                    ? '🎉 You have unlocked FREE Express Delivery!'
                    : `Add ₹${amountToFreeShipping} more to get FREE Delivery`}
                </span>
                <span className="text-[11px] font-black text-slate-500">
                  {Math.round(freeShippingProgress)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-primary-500 to-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-slate-100">
              {items.length > 0 ? (
                items.map((item) => {
                  const imgUrl =
                    item.product.images?.find((i) => i.isPrimary)?.url ||
                    item.product.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80';

                  return (
                    <div key={`${item.productId}-${item.variantId || 'novar'}`} className="pt-4 first:pt-0 flex gap-4">
                      {/* Product Thumbnail */}
                      <div className="w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-100">
                        <img src={imgUrl} alt={item.product.title} className="w-full h-full object-cover" />
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1 leading-snug">
                            {item.product.title}
                          </h4>
                          {item.variant && (
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                              {item.variant.title}
                            </span>
                          )}
                          <div className="text-xs font-black text-slate-900 mt-1">
                            ₹{item.price.toLocaleString('en-IN')}
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-0.5">
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                              className="w-6 h-6 flex items-center justify-center font-bold text-slate-600 hover:bg-white rounded-lg"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                              className="w-6 h-6 flex items-center justify-center font-bold text-slate-600 hover:bg-white rounded-lg"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.productId, item.variantId)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Empty Cart State */
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Your shopping cart is empty</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Explore top gadgets, smartphones, and fashion and add items to your cart.
                  </p>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/products');
                    }}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    Start Shopping
                  </button>
                </div>
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {items.length > 0 && (
              <div className="p-6 bg-slate-50 border-t border-slate-200/80 space-y-4">
                {/* Promo Coupon Form */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Coupon Code (e.g. APEXFIRST)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold uppercase focus:ring-2 focus:ring-primary-500"
                    />
                    <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                  <button
                    type="submit"
                    disabled={isApplying}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Apply
                  </button>
                </form>

                {/* Applied Coupon Badge */}
                {appliedCoupon && (
                  <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Code: <strong>{appliedCoupon.code}</strong> (Save ₹{discount.toLocaleString('en-IN')})
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-[11px] font-bold text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500 font-semibold">
                    <span>Subtotal</span>
                    <span className="text-slate-800 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Coupon Discount</span>
                      <span>-₹{discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-500 font-semibold">
                    <span>Shipping Fee</span>
                    <span className="text-slate-800 font-bold">
                      {shipping === 0 ? (
                        <strong className="text-emerald-600">FREE</strong>
                      ) : (
                        `₹${shipping}`
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-500 font-semibold">
                    <span>Estimated GST (5%)</span>
                    <span className="text-slate-800 font-bold">₹{tax.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Amount</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Checkout CTA */}
                <button
                  onClick={handleCheckout}
                  className="btn-primary w-full py-3.5 text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
