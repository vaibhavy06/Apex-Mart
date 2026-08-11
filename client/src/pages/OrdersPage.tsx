import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, ArrowRight, FileText, Clock, CheckCircle2, XCircle, ShoppingBag } from 'lucide-react';
import { orderService } from '../services/order.service';
import { Order, OrderStatus } from '../types';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    orderService
      .getUserOrders()
      .then((res) => {
        if (res.success && res.data) {
          setOrders(res.data);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (selectedStatus === 'ALL') return true;
    if (selectedStatus === 'ACTIVE') {
      return ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(order.status);
    }
    if (selectedStatus === 'DELIVERED') return order.status === 'DELIVERED';
    if (selectedStatus === 'CANCELLED') return order.status === 'CANCELLED';
    return true;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      case 'SHIPPED':
      case 'OUT_FOR_DELIVERY':
        return (
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-black flex items-center gap-1.5 animate-pulse">
            <Truck className="w-3.5 h-3.5" /> {status.replace('_', ' ')}
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2.5">
              <Package className="w-7 h-7 text-primary-600" />
              <span>My Orders & Delivery History</span>
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              Track live shipping progress, review order invoices, and manage past purchases.
            </p>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-2xl shadow-xs">
            {(['ALL', 'ACTIVE', 'DELIVERED', 'CANCELLED'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedStatus(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedStatus === tab
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab === 'ALL' ? 'All Orders' : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 animate-pulse space-y-4">
                <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                <div className="h-16 bg-slate-100 rounded-2xl"></div>
              </div>
            ))}
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              const formattedTotal = new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0,
              }).format(order.totalAmount);

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:border-slate-300 transition-all"
                >
                  {/* Order Card Header */}
                  <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Order Placed</span>
                        <span className="font-bold text-slate-800">{formattedDate}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Amount</span>
                        <span className="font-black text-slate-900">{formattedTotal}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Ship To</span>
                        <span className="font-bold text-slate-800 truncate max-w-[140px] block">
                          {order.shippingAddress?.fullName || 'Customer'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(order.status)}
                    </div>
                  </div>

                  {/* Order Card Body */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-slate-500">
                        Order #{order.orderNumber}
                      </span>
                      <Link
                        to={`/orders/${order.orderNumber}/invoice`}
                        className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Tax Invoice</span>
                      </Link>
                    </div>

                    {/* Items row */}
                    <div className="space-y-3">
                      {order.items?.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-4 pt-3 first:pt-0 border-t first:border-0 border-slate-100">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={
                                item.imageUrl ||
                                item.product?.images?.[0]?.url ||
                                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&auto=format&fit=crop&q=80'
                              }
                              alt={item.title}
                              className="w-14 h-14 rounded-2xl object-cover bg-slate-100 flex-shrink-0"
                            />
                            <div>
                              <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{item.title}</h4>
                              <span className="text-[11px] text-slate-400 font-semibold">
                                Qty: {item.quantity} • ₹{item.price.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>

                          <span className="font-black text-xs text-slate-900">
                            ₹{item.total.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Order Action CTA */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 font-medium">
                        Payment: <strong className="text-slate-800">{order.paymentMethod}</strong>
                      </span>

                      <Link
                        to={`/orders/${order.orderNumber}`}
                        className="btn-primary py-2.5 px-5 text-xs font-bold flex items-center gap-2"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Track Live Delivery</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">No orders found</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You have not placed any orders matching the selected filter yet.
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
