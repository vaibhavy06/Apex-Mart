import React from 'react';
import { Truck, Zap, Check } from 'lucide-react';

interface DeliveryOptionSelectorProps {
  shippingMethod: 'STANDARD' | 'EXPRESS';
  onSelectMethod: (method: 'STANDARD' | 'EXPRESS') => void;
  subtotal: number;
}

export function DeliveryOptionSelector({
  shippingMethod,
  onSelectMethod,
  subtotal,
}: DeliveryOptionSelectorProps) {
  const isFreeStandard = subtotal >= 499;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-black text-slate-900">Choose Shipping Speed</h3>
        <p className="text-xs text-slate-500">Select how fast you would like your order delivered</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Standard Delivery Card */}
        <div
          onClick={() => onSelectMethod('STANDARD')}
          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative space-y-2 ${
            shippingMethod === 'STANDARD'
              ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-primary-600">
                <Truck className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs text-slate-900">Standard Delivery</span>
            </div>
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                shippingMethod === 'STANDARD'
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {shippingMethod === 'STANDARD' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Estimated delivery within <strong>2 to 3 business days</strong>.
          </p>

          <div className="text-xs font-black text-slate-900 pt-1">
            {isFreeStandard ? (
              <span className="text-emerald-700 font-extrabold">FREE (Order ₹499+)</span>
            ) : (
              '₹40'
            )}
          </div>
        </div>

        {/* Express Next-Day Delivery Card */}
        <div
          onClick={() => onSelectMethod('EXPRESS')}
          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative space-y-2 ${
            shippingMethod === 'EXPRESS'
              ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                <Zap className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs text-slate-900">Apex Lightning Express</span>
            </div>
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                shippingMethod === 'EXPRESS'
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {shippingMethod === 'EXPRESS' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Priority dispatch with guaranteed <strong>Next-Day Delivery</strong>.
          </p>

          <div className="text-xs font-black text-amber-700 pt-1">
            ₹99 Express Priority
          </div>
        </div>
      </div>
    </div>
  );
}
