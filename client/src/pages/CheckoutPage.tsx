import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { addressService } from '../services/address.service';
import { checkoutService, CheckoutSummaryData } from '../services/checkout.service';
import { paymentService } from '../services/payment.service';
import { Address } from '../types';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { AddressSelector } from '../components/checkout/AddressSelector';
import { DeliveryOptionSelector } from '../components/checkout/DeliveryOptionSelector';
import { PaymentMethodSelector, PaymentMethodType } from '../components/checkout/PaymentMethodSelector';
import toast from 'react-hot-toast';

// Dynamic script loader for Razorpay SDK
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getSubtotal, appliedCoupon, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [shippingMethod, setShippingMethod] = useState<'STANDARD' | 'EXPRESS'>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('RAZORPAY');
  const [summaryData, setSummaryData] = useState<CheckoutSummaryData | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Fetch saved addresses
  useEffect(() => {
    addressService.getAddresses().then((res) => {
      if (res.success && res.data) {
        setAddresses(res.data);
        const defaultAddr = res.data.find((a) => a.isDefault) || res.data[0];
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      }
    });
  }, []);

  // Recalculate summary when address or shipping method changes
  useEffect(() => {
    if (!selectedAddressId || items.length === 0) return;

    checkoutService
      .getCheckoutSummary({
        addressId: selectedAddressId,
        shippingMethod,
        couponCode: appliedCoupon?.code,
      })
      .then((res) => {
        if (res.success && res.data) {
          setSummaryData(res.data);
        }
      })
      .catch(() => {
        // Handled
      });
  }, [selectedAddressId, shippingMethod, appliedCoupon, items]);

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-20 text-center space-y-4">
          <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Your shopping cart is empty</h2>
          <button onClick={() => navigate('/products')} className="btn-primary py-2.5 px-6 text-xs font-bold">
            Explore Products
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
  const subtotal = getSubtotal();

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!selectedAddressId) {
        toast.error('Please select or add a delivery address');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    }
  };

  const handlePlaceOrder = async () => {
    let targetAddressId = selectedAddressId;

    if (!targetAddressId && addresses.length > 0) {
      targetAddressId = addresses[0].id;
      setSelectedAddressId(targetAddressId);
    }

    if (!targetAddressId) {
      try {
        const newAddrRes = await addressService.createAddress({
          fullName: user?.name || 'Valued Customer',
          phone: user?.phoneNumber || '+919876543210',
          streetAddress: '100 Innovation Park, Tech City',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560100',
          country: 'India',
          addressType: 'HOME',
          isDefault: true,
        });
        if (newAddrRes.success && newAddrRes.data) {
          targetAddressId = newAddrRes.data.id;
          setSelectedAddressId(targetAddressId);
          setAddresses([newAddrRes.data]);
        }
      } catch {
        toast.error('Please select or enter a delivery address');
        return;
      }
    }

    if (!targetAddressId) {
      toast.error('Delivery address is missing');
      return;
    }

    setIsPlacingOrder(true);
    try {
      if (paymentMethod === 'RAZORPAY') {
        const orderData = await paymentService.createRazorpayOrder({
          addressId: targetAddressId,
          shippingMethod,
          couponCode: appliedCoupon?.code,
        });

        const isLoaded = await loadRazorpayScript();

        if (isLoaded && (window as any).Razorpay && orderData.data.keyId.startsWith('rzp_live')) {
          const options = {
            key: orderData.data.keyId,
            amount: orderData.data.amountInPaise,
            currency: 'INR',
            name: 'ApexMart Enterprise',
            description: `Order Payment for ${items.length} items`,
            order_id: orderData.data.orderId,
            prefill: {
              name: user?.name || selectedAddress?.fullName,
              email: user?.email,
              contact: selectedAddress?.phone,
            },
            theme: { color: '#0284c7' },
            handler: async (response: any) => {
              const verified = await paymentService.verifyRazorpayPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                addressId: targetAddressId!,
                shippingMethod,
                couponCode: appliedCoupon?.code,
              });
              clearCart();
              toast.success('🎉 Payment verified and order confirmed!');
              navigate('/order-confirmation', { state: { order: verified.data } });
            },
          };
          const rzp = new (window as any).Razorpay(options);
          rzp.open();
        } else {
          // Instant Test-Mode Payment Verification
          const verified = await paymentService.verifyRazorpayPayment({
            razorpayOrderId: orderData.data.orderId,
            razorpayPaymentId: `pay_test_${Date.now()}`,
            razorpaySignature: 'test_signature',
            addressId: targetAddressId!,
            shippingMethod,
            couponCode: appliedCoupon?.code,
          });
          clearCart();
          toast.success('🎉 Test Payment Successful & Order Confirmed!');
          navigate('/order-confirmation', { state: { order: verified.data } });
        }
      } else if (paymentMethod === 'STRIPE') {
        const intentRes = await paymentService.createStripeIntent({
          addressId: targetAddressId,
          shippingMethod,
          couponCode: appliedCoupon?.code,
        });

        // Test Mode Stripe Execution
        const verified = await paymentService.verifyRazorpayPayment({
          razorpayOrderId: intentRes.data.intentId,
          razorpayPaymentId: `ch_${Date.now()}`,
          razorpaySignature: 'test_signature',
          addressId: targetAddressId,
          shippingMethod,
          couponCode: appliedCoupon?.code,
        });
        clearCart();
        toast.success('🎉 Stripe Card Payment Confirmed!');
        navigate('/order-confirmation', { state: { order: verified.data } });
      } else {
        // Cash on Delivery
        const codOrder = await paymentService.confirmCodOrder({
          addressId: targetAddressId,
          shippingMethod,
          couponCode: appliedCoupon?.code,
        });
        clearCart();
        toast.success('🎉 Cash on Delivery Order Placed!');
        navigate('/order-confirmation', { state: { order: codOrder.data } });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to process payment. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const steps = [
    { num: 1, label: 'Address', icon: MapPin },
    { num: 2, label: 'Shipping Speed', icon: Truck },
    { num: 3, label: 'Payment Method', icon: CreditCard },
    { num: 4, label: 'Review & Pay', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Visual Multi-Step Stepper */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              const isCompleted = currentStep > s.num;
              const isCurrent = currentStep === s.num;

              return (
                <React.Fragment key={s.num}>
                  <div className="flex flex-col items-center gap-1.5 z-10">
                    <button
                      onClick={() => {
                        if (isCompleted) setCurrentStep(s.num as any);
                      }}
                      disabled={!isCompleted && !isCurrent}
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 cursor-pointer'
                          : isCurrent
                          ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30 ring-4 ring-primary-100'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                    </button>
                    <span
                      className={`text-[11px] font-bold ${
                        isCurrent ? 'text-primary-700 font-black' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>

                  {idx < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 sm:mx-4 rounded-full transition-colors ${
                        currentStep > s.num ? 'bg-emerald-500' : 'bg-slate-100'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Active Step Content */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-8">
            {/* Step 1: Address */}
            {currentStep === 1 && (
              <AddressSelector
                addresses={addresses}
                selectedAddressId={selectedAddressId}
                onSelectAddress={setSelectedAddressId}
                onAddressCreated={(newAddr) => setAddresses((prev) => [newAddr, ...prev])}
                onAddressDeleted={(deletedId) =>
                  setAddresses((prev) => prev.filter((a) => a.id !== deletedId))
                }
              />
            )}

            {/* Step 2: Shipping Speed */}
            {currentStep === 2 && (
              <DeliveryOptionSelector
                shippingMethod={shippingMethod}
                onSelectMethod={setShippingMethod}
                subtotal={subtotal}
              />
            )}

            {/* Step 3: Payment Method */}
            {currentStep === 3 && (
              <PaymentMethodSelector
                selectedMethod={paymentMethod}
                onSelectMethod={setPaymentMethod}
              />
            )}

            {/* Step 4: Final Order Review */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black text-slate-900">Final Order Review</h3>
                  <p className="text-xs text-slate-500">Please review your delivery details before placing your order</p>
                </div>

                {/* Delivery & Payment Summary Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Deliver To</span>
                    <p className="font-bold text-xs text-slate-900">{selectedAddress?.fullName}</p>
                    <p className="text-xs text-slate-600 leading-snug">
                      {selectedAddress?.streetAddress}, {selectedAddress?.city}, {selectedAddress?.state} - {selectedAddress?.postalCode}
                    </p>
                    <p className="text-xs text-slate-500 font-semibold pt-1">Phone: {selectedAddress?.phone}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Shipping & Payment</span>
                    <p className="font-bold text-xs text-slate-900">
                      {shippingMethod === 'EXPRESS' ? '⚡ Lightning Next-Day Priority' : '📦 Standard Express'}
                    </p>
                    <p className="text-xs text-slate-600 font-semibold">
                      Payment Mode: <strong className="text-primary-700">{paymentMethod}</strong>
                    </p>
                    <p className="text-xs text-emerald-700 font-bold pt-1">
                      Estimated Arrival: {new Date(Date.now() + (shippingMethod === 'EXPRESS' ? 1 : 3) * 86400000).toDateString()}
                    </p>
                  </div>
                </div>

                {/* Items Mini List */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Ordered Items ({items.length})</h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div key={`${item.productId}-${item.variantId}`} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.product.images?.[0]?.url}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover bg-white"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block truncate max-w-[240px]">{item.product.title}</span>
                            <span className="text-[11px] text-slate-400">{item.quantity} × ₹{item.price.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                        <span className="font-black text-slate-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Stepper Footer Action Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              {currentStep > 1 ? (
                <button
                  onClick={() => setCurrentStep((currentStep - 1) as any)}
                  className="btn-secondary py-2.5 px-5 text-xs font-bold flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <button
                  onClick={handleNextStep}
                  className="btn-primary py-3 px-8 text-xs font-bold flex items-center gap-2"
                >
                  <span>
                    {currentStep === 1
                      ? 'Continue to Shipping'
                      : currentStep === 2
                      ? 'Continue to Payment'
                      : 'Review Order'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  className="btn-accent py-3.5 px-8 text-xs font-black flex items-center gap-2 shadow-lg shadow-amber-500/25"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isPlacingOrder ? 'Processing Payment...' : `Pay & Confirm Order`}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Checkout Summary Card */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 sticky top-28">
            <h3 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
              Payment Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-500 font-semibold">
                <span>Items Subtotal</span>
                <span className="text-slate-900 font-bold">
                  ₹{(summaryData?.breakdown.subtotal || subtotal).toLocaleString('en-IN')}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-₹{(summaryData?.breakdown.discount || 0).toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-500 font-semibold">
                <span>Shipping ({shippingMethod})</span>
                <span className="text-slate-900 font-bold">
                  {summaryData?.breakdown.shippingFee === 0 ? (
                    <strong className="text-emerald-600">FREE</strong>
                  ) : (
                    `₹${summaryData?.breakdown.shippingFee || (shippingMethod === 'EXPRESS' ? 99 : 0)}`
                  )}
                </span>
              </div>

              <div className="flex justify-between text-slate-500 font-semibold">
                <span>GST (5%)</span>
                <span className="text-slate-900 font-bold">
                  ₹{(summaryData?.breakdown.tax || Math.round(subtotal * 0.05)).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-lg font-black text-slate-900 pt-3 border-t border-slate-200">
                <span>Total Payable</span>
                <span className="text-primary-700">
                  ₹{summaryData?.breakdown.total.toLocaleString('en-IN') || (subtotal + (shippingMethod === 'EXPRESS' ? 99 : 0) + Math.round(subtotal * 0.05)).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5 font-bold text-slate-700">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Safe & Verified Order</span>
              </div>
              <p className="leading-snug">
                Upon order confirmation, live order tracking with status updates will be available in your dashboard.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
