import React from 'react';
import { CreditCard, Smartphone, Banknote, ShieldCheck, Check } from 'lucide-react';

export type PaymentMethodType = 'RAZORPAY' | 'STRIPE' | 'COD';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethodType;
  onSelectMethod: (method: PaymentMethodType) => void;
}

export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
}: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-black text-slate-900">Choose Payment Method</h3>
        <p className="text-xs text-slate-500">All transactions are encrypted with 256-bit SSL security</p>
      </div>

      <div className="space-y-3">
        {/* Razorpay / UPI Card */}
        <div
          onClick={() => onSelectMethod('RAZORPAY')}
          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative flex items-center justify-between ${
            selectedMethod === 'RAZORPAY'
              ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-slate-900">Razorpay • UPI / Netbanking / Wallets</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  Recommended
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Google Pay, PhonePe, Paytm, UPI ID, Net Banking & Wallets
              </p>
            </div>
          </div>

          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selectedMethod === 'RAZORPAY'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {selectedMethod === 'RAZORPAY' && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>

        {/* Stripe Credit / Debit Card */}
        <div
          onClick={() => onSelectMethod('STRIPE')}
          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative flex items-center justify-between ${
            selectedMethod === 'STRIPE'
              ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs text-slate-900">Stripe • Credit & Debit Cards</span>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Visa, Mastercard, American Express, RuPay Card
              </p>
            </div>
          </div>

          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selectedMethod === 'STRIPE'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {selectedMethod === 'STRIPE' && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>

        {/* Cash on Delivery */}
        <div
          onClick={() => onSelectMethod('COD')}
          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative flex items-center justify-between ${
            selectedMethod === 'COD'
              ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs text-slate-900">Cash on Delivery (COD)</span>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Pay in cash or scan delivery agent's UPI QR code upon doorstep delivery
              </p>
            </div>
          </div>

          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selectedMethod === 'COD'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {selectedMethod === 'COD' && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>
      </div>
    </div>
  );
}
