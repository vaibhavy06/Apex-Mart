import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { orderService } from '../services/order.service';
import toast from 'react-hot-toast';

export function InvoicePage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    setIsLoading(true);
    orderService
      .getInvoice(orderNumber)
      .then((res) => {
        if (res.success && res.data) {
          setInvoiceData(res.data);
        }
      })
      .catch(() => {
        toast.error('Invoice not found');
        navigate('/orders');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [orderNumber]);

  if (isLoading || !invoiceData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const { company, order, taxBreakdown, invoiceNumber, invoiceDate } = invoiceData;

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <Link
          to={`/orders/${order.orderNumber}`}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-4 py-2 rounded-xl shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Order Tracking</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="btn-primary py-2 px-5 text-xs font-bold flex items-center gap-2 shadow-md"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Invoice Document Paper */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-200 print:border-none print:shadow-none print:p-0">
        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b-2 border-slate-900">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white font-black">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900">
                Apex<span className="text-primary-600">Mart</span>
              </span>
            </div>
            <p className="text-xs font-bold text-slate-700">{company.name}</p>
            <p className="text-[11px] text-slate-500 max-w-sm">{company.address}</p>
            <p className="text-[11px] text-slate-600 font-mono font-semibold">
              GSTIN: {company.gstin} | CIN: {company.cin}
            </p>
          </div>

          <div className="sm:text-right space-y-1">
            <span className="px-3 py-1 bg-slate-900 text-white font-black text-xs uppercase tracking-widest rounded-lg inline-block">
              TAX INVOICE
            </span>
            <p className="font-mono font-bold text-sm text-slate-900 pt-1">Invoice: {invoiceNumber}</p>
            <p className="text-xs text-slate-500 font-semibold">Invoice Date: {invoiceDate}</p>
            <p className="text-xs text-slate-500 font-semibold">Order Ref: {order.orderNumber}</p>
          </div>
        </div>

        {/* Bill To & Ship To Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-6 border-b border-slate-100 text-xs">
          <div className="space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
              Billed & Shipped To
            </span>
            <p className="font-bold text-slate-900 text-sm">{order.shippingAddress?.fullName}</p>
            <p className="text-slate-600 leading-relaxed">
              {order.shippingAddress?.streetAddress}, {order.shippingAddress?.apartment && `${order.shippingAddress.apartment}, `}
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - <strong>{order.shippingAddress?.postalCode}</strong>
            </p>
            <p className="text-slate-500 font-semibold">Phone: {order.shippingAddress?.phone}</p>
          </div>

          <div className="sm:text-right space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
              Payment Summary
            </span>
            <p className="font-bold text-slate-900">Payment Mode: {order.paymentMethod}</p>
            <p className="text-slate-600">Status: <strong className="text-emerald-700">{order.paymentStatus}</strong></p>
            <p className="text-slate-500">Currency: INR (₹)</p>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="py-6 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-2.5">#</th>
                <th className="py-2.5">Item Description & SKU</th>
                <th className="py-2.5 text-center">Qty</th>
                <th className="py-2.5 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Tax (5%)</th>
                <th className="py-2.5 text-right">Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items?.map((item: any, idx: number) => {
                const itemTax = Math.round(item.total * 0.05);

                return (
                  <tr key={item.id}>
                    <td className="py-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="py-3 pr-4">
                      <span className="font-bold text-slate-900 block">{item.title}</span>
                      <span className="text-[11px] font-mono text-slate-400">SKU: {item.sku}</span>
                    </td>
                    <td className="py-3 text-center font-bold text-slate-800">{item.quantity}</td>
                    <td className="py-3 text-right font-mono text-slate-600">
                      ₹{item.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-right font-mono text-slate-600">
                      ₹{itemTax.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-right font-bold text-slate-900 font-mono">
                      ₹{item.total.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Calculation Breakdown & Total */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start gap-6 text-xs">
          <div className="space-y-1 max-w-xs">
            <span className="font-bold text-slate-900 block">Terms & Declaration</span>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-mono font-bold text-slate-900">₹{order.subtotal.toLocaleString('en-IN')}</span>
            </div>

            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Coupon Discount:</span>
                <span className="font-mono">-₹{order.discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>Shipping Charges:</span>
              <span className="font-mono font-bold text-slate-900">
                {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
              </span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>CGST (2.5%):</span>
              <span className="font-mono font-bold text-slate-900">₹{taxBreakdown.cgst.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>SGST (2.5%):</span>
              <span className="font-mono font-bold text-slate-900">₹{taxBreakdown.sgst.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t-2 border-slate-900">
              <span>Grand Total:</span>
              <span className="font-mono text-primary-700">₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Footer Signature */}
        <div className="mt-12 pt-6 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>This is a computer-generated tax invoice. No physical signature required.</span>
          <div className="text-right font-bold text-slate-800">
            For ApexMart Technologies Pvt. Ltd.
            <span className="block text-[10px] text-slate-400">Authorized Signatory</span>
          </div>
        </div>
      </div>
    </div>
  );
}
