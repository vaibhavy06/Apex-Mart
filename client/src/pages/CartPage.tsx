import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, Truck, Tag, Sparkles, ShieldCheck, Heart } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import toast from 'react-hot-toast';

export function CartPage() {
  const {
    items,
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
  const navigate = useNavigate();

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const shipping = getShippingFee();
  const tax = getTaxAmount();
  const total = getTotal();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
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
      toast.error('Invalid coupon code');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Shopping Cart ({getTotalItemCount()} Items)
          </h1>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Review your order before proceeding to multi-step address and payment checkout.
          </p>
        </div>

        {items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Items Column */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Item Details</span>
                <button
                  onClick={clearCart}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Clear Cart
                </button>
              </div>

              <div className="space-y-6 divide-y divide-slate-100">
                {items.map((item) => {
                  const imgUrl =
                    item.product.images?.find((i) => i.isPrimary)?.url ||
                    item.product.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80';

                  return (
                    <div key={`${item.productId}-${item.variantId || 'novar'}`} className="pt-6 first:pt-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <img
                          src={imgUrl}
                          alt={item.product.title}
                          className="w-20 h-20 rounded-2xl object-cover bg-slate-100 border border-slate-100 flex-shrink-0"
                        />
                        <div>
                          <Link
                            to={`/products/${item.product.slug}`}
                            className="font-bold text-sm text-slate-900 hover:text-primary-600 transition-colors line-clamp-1"
                          >
                            {item.product.title}
                          </Link>
                          {item.variant && (
                            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                              Variant: {item.variant.title}
                            </span>
                          )}
                          <div className="text-sm font-black text-slate-900 mt-1.5">
                            ₹{item.price.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      {/* Quantity and Actions */}
                      <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center border border-slate-200 rounded-2xl bg-slate-50 p-1">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                            className="w-8 h-8 flex items-center justify-center font-black text-slate-700 hover:bg-white rounded-xl"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-slate-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                            className="w-8 h-8 flex items-center justify-center font-black text-slate-700 hover:bg-white rounded-xl"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-black text-slate-900">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </div>
                          <button
                            onClick={() => removeItem(item.productId, item.variantId)}
                            className="text-xs text-red-500 font-bold hover:underline mt-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Summary Column */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 sticky top-28">
              <h3 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
                Order Summary
              </h3>

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Coupon Code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase focus:ring-2 focus:ring-primary-500"
                  />
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                >
                  Apply
                </button>
              </form>

              {appliedCoupon && (
                <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <span className="font-bold text-emerald-800">
                    Applied: <strong>{appliedCoupon.code}</strong> (-₹{discount.toLocaleString('en-IN')})
                  </span>
                  <button onClick={removeCoupon} className="text-red-600 font-bold text-xs hover:underline">
                    Remove
                  </button>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-600 font-semibold">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600 font-semibold">
                  <span>Estimated Shipping</span>
                  <span className="font-bold text-slate-900">
                    {shipping === 0 ? <strong className="text-emerald-600">FREE</strong> : `₹${shipping}`}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600 font-semibold">
                  <span>GST Tax (5%)</span>
                  <span className="font-bold text-slate-900">₹{tax.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between text-lg font-black text-slate-900 pt-3 border-t border-slate-200">
                  <span>Total Amount</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full py-3.5 text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>256-Bit SSL Encrypted Secure Checkout</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Your shopping cart is currently empty</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Explore thousands of electronics, fashion items, and smart home appliances.
            </p>
            <Link to="/products" className="btn-primary py-3 px-8 text-xs font-bold inline-flex">
              Explore Products
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
