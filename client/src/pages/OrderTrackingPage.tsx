import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  AlertCircle,
  XCircle,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { orderService } from '../services/order.service';
import { Order, OrderStatus } from '../types';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import toast from 'react-hot-toast';

const ORDER_STAGES: Array<{ status: OrderStatus; label: string; desc: string }> = [
  { status: 'PENDING', label: 'Order Placed', desc: 'Order received and awaiting verification' },
  { status: 'CONFIRMED', label: 'Confirmed & Packed', desc: 'Seller has packed the items' },
  { status: 'SHIPPED', label: 'Shipped in Transit', desc: 'Handed over to courier partner' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Delivery agent is on the way' },
  { status: 'DELIVERED', label: 'Delivered', desc: 'Package delivered to recipient' },
];

export function OrderTrackingPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;

    setIsLoading(true);
    orderService
      .getOrderByNumber(orderNumber)
      .then((res) => {
        if (res.success && res.data) {
          setOrder(res.data);
        }
      })
      .catch(() => {
        toast.error('Order not found');
        navigate('/orders');
      })
      .finally(() => {
        setIsLoading(false);
      });

    // Connect to Socket.io for live order tracking
    const socket = io('http://localhost:5000');
    socket.emit('join:order', orderNumber);

    socket.on('order:status_updated', (data: any) => {
      toast.success(`⚡ Live Status Update: Order is now ${data.status.replace('_', ' ')}!`, {
        icon: '📦',
      });
      setOrder((prev) => (prev ? { ...prev, status: data.status } : null));
    });

    return () => {
      socket.disconnect();
    };
  }, [orderNumber]);

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !cancelReason.trim()) return;

    setIsCancelling(true);
    try {
      const res = await orderService.cancelOrder(order.id, cancelReason);
      if (res.success && res.data) {
        setOrder(res.data);
        setCancelModalOpen(false);
        toast.success('Order cancelled successfully. Refund initiated.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading || !order) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-20 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        <Footer />
      </div>
    );
  }

  const currentStageIndex = ORDER_STAGES.findIndex((s) => s.status === order.status);
  const isCancelled = order.status === 'CANCELLED';
  const canCancel = ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div>
            <Link to="/orders" className="text-xs font-bold text-slate-500 hover:text-primary-600 flex items-center gap-1.5 mb-2">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Orders</span>
            </Link>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <span>Tracking Order</span>
              <span className="font-mono text-primary-600">#{order.orderNumber}</span>
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Live updates enabled via Real-time Socket.io
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/orders/${order.orderNumber}/invoice`}
              className="btn-secondary py-2.5 px-4 text-xs font-bold flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4 text-slate-500" />
              <span>Download Invoice</span>
            </Link>

            {canCancel && (
              <button
                onClick={() => setCancelModalOpen(true)}
                className="px-4 py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold transition-colors"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Live Timeline Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-900">Shipment Journey Timeline</h2>
              <p className="text-xs text-slate-500 font-medium">Real-time status updates from warehouse to doorstep</p>
            </div>
            {order.carrier && (
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Carrier</span>
                <p className="text-xs font-bold text-slate-800">{order.carrier} ({order.trackingNumber})</p>
              </div>
            )}
          </div>

          {isCancelled ? (
            <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-4">
              <XCircle className="w-6 h-6 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Order Cancelled</h4>
                <p className="text-xs mt-1">Reason: {order.cancelReason || 'Customer requested cancellation'}</p>
                <p className="text-[11px] text-rose-600 font-semibold mt-2">
                  Any charged amount has been automatically initiated for full refund.
                </p>
              </div>
            </div>
          ) : (
            /* Multi-Stage Visual Stepper Timeline */
            <div className="relative">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
                {ORDER_STAGES.map((stage, idx) => {
                  const isDone = currentStageIndex >= idx;
                  const isCurrent = currentStageIndex === idx;

                  return (
                    <div key={stage.status} className="flex md:flex-col items-center md:items-start gap-4 md:gap-3 z-10">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all flex-shrink-0 ${
                          isDone
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-4 ring-emerald-100'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                      </div>

                      <div>
                        <h4
                          className={`text-xs font-black ${
                            isCurrent ? 'text-primary-700' : isDone ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {stage.label}
                        </h4>
                        <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{stage.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 2-Column Delivery & Items Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Ordered Items */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
              Package Items ({order.items?.length || 0})
            </h3>

            <div className="space-y-4 divide-y divide-slate-100">
              {order.items?.map((item) => (
                <div key={item.id} className="pt-4 first:pt-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        item.imageUrl ||
                        item.product?.images?.[0]?.url ||
                        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&auto=format&fit=crop&q=80'
                      }
                      alt={item.title}
                      className="w-16 h-16 rounded-2xl object-cover bg-slate-100"
                    />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                      <p className="text-[11px] text-slate-400">
                        Qty: {item.quantity} • Unit Price: ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <span className="font-black text-xs text-slate-900">
                    ₹{item.total.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Shipping Address & Total Breakdown */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary-600" />
                <span>Delivery Address</span>
              </h3>
              <div className="text-xs text-slate-600 space-y-1">
                <p className="font-bold text-slate-900">{order.shippingAddress?.fullName}</p>
                <p>
                  {order.shippingAddress?.streetAddress}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
                </p>
                <p className="text-slate-500 font-semibold pt-1">Phone: {order.shippingAddress?.phone}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-slate-900">Payment Breakdown</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-800">₹{order.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount</span>
                    <span>-₹{order.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span className="font-bold text-slate-800">
                    {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Tax (5% GST)</span>
                  <span className="font-bold text-slate-800">₹{order.tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-100">
                  <span>Total Amount</span>
                  <span>₹{order.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Cancellation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-black text-slate-900">Cancel Order #{order.orderNumber}</h3>
            <p className="text-xs text-slate-500">
              Please provide a reason for cancelling this order. Once cancelled, your inventory hold will be released.
            </p>

            <form onSubmit={handleCancelOrder} className="space-y-4">
              <textarea
                required
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason for cancellation (e.g. Changed my mind, Ordered by mistake)"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary-500"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="flex-1 btn-secondary py-2.5 text-xs font-bold"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={isCancelling}
                  className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all"
                >
                  {isCancelling ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
