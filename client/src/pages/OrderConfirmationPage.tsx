import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Package, Truck, ArrowRight, ShoppingBag, ShieldCheck, Clock } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export function OrderConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-20 text-center space-y-4">
          <Package className="w-16 h-16 text-slate-300 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">No active order found</h2>
          <Link to="/orders" className="btn-primary py-2.5 px-6 text-xs font-bold inline-flex">
            View My Orders
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const formattedTotal = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(order.totalAmount);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Success Header Banner */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
          <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs uppercase tracking-wider">
              Payment & Order Confirmed
            </span>
            <h1 className="text-3xl font-black text-slate-900 mt-2">Thank you for your order!</h1>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Your order <strong className="text-slate-800">{order.orderNumber}</strong> has been received and is being prepared for dispatch.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/orders"
              className="btn-primary py-3 px-6 text-xs font-bold flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              <span>Track Live Delivery Status</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="btn-secondary py-3 px-6 text-xs font-bold flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

        {/* Order Details & Summary Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Order ID</span>
              <p className="text-lg font-black text-slate-900">{order.orderNumber}</p>
            </div>
            <div className="sm:text-right">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Paid</span>
              <p className="text-lg font-black text-primary-700">{formattedTotal}</p>
            </div>
          </div>

          {/* 2-Column Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Delivery Address</span>
              <p className="font-bold text-xs text-slate-900">{order.shippingAddress?.fullName || 'Customer'}</p>
              <p className="text-xs text-slate-600 leading-snug">
                {order.shippingAddress?.streetAddress}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
              </p>
              <p className="text-xs text-slate-500 font-semibold pt-1">
                Phone: {order.shippingAddress?.phone}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Payment & Status</span>
              <p className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Method: {order.payment?.method || 'ONLINE'}</span>
              </p>
              <p className="text-xs text-slate-600">
                Payment Status: <strong className="text-emerald-700">{order.payment?.status || 'COMPLETED'}</strong>
              </p>
              <p className="text-xs text-primary-700 font-bold pt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Order Status: {order.status}</span>
              </p>
            </div>
          </div>

          {/* Items List */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Ordered Items ({order.items?.length || 0})
            </h3>
            <div className="divide-y divide-slate-100">
              {order.items?.map((item: any) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">{item.title}</h4>
                    <span className="text-slate-400 text-[11px]">
                      SKU: {item.sku} • Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span className="font-black text-slate-900">
                    ₹{item.total.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
