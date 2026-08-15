import React, { useState } from 'react';
import { CreditCard, QrCode, Building2, Lock, CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';

export const PaymentModal = ({ isOpen, onClose, totalAmount, pnr, onPaymentSuccess }) => {
  const [method, setMethod] = useState('UPI');
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1: Select, 2: Processing, 3: Success

  if (!isOpen) return null;

  const handlePay = () => {
    setProcessing(true);
    setStep(2);

    setTimeout(() => {
      setStep(3);
      setProcessing(false);
      setTimeout(() => {
        onPaymentSuccess(method);
      }, 1200);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md glass-panel p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
        
        {/* Close Button */}
        {!processing && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Payment Checkout</h3>
          <p className="text-xs text-slate-400">Secured 256-Bit SSL Encrypted Payment</p>
        </div>

        {/* Amount Badge */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">Total Payable</span>
            <p className="text-2xl font-black text-emerald-400">₹{totalAmount}</p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500">Gateway</span>
            <p className="text-xs font-semibold text-indigo-400">Razorpay / Stripe Mock</p>
          </div>
        </div>

        {/* Payment Steps */}
        {step === 1 && (
          <div className="space-y-4">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Select Payment Method
            </label>

            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setMethod('UPI')}
                className={`p-3 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                  method === 'UPI'
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <QrCode className="w-5 h-5" />
                <span className="text-xs font-bold">UPI / QR</span>
              </button>

              <button
                onClick={() => setMethod('CARD')}
                className={`p-3 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                  method === 'CARD'
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="text-xs font-bold">Card</span>
              </button>

              <button
                onClick={() => setMethod('NETBANKING')}
                className={`p-3 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                  method === 'NETBANKING'
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Building2 className="w-5 h-5" />
                <span className="text-xs font-bold">NetBanking</span>
              </button>
            </div>

            {/* Input Details Mock */}
            {method === 'UPI' && (
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2">
                <p className="text-xs text-slate-300">Scan QR Code or enter VPA ID</p>
                <input
                  type="text"
                  placeholder="username@upi"
                  defaultValue="passenger@okaxis"
                  className="w-full glass-input px-3 py-2 rounded-lg text-xs"
                />
              </div>
            )}

            {method === 'CARD' && (
              <div className="space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="Card Number (4532 •••• •••• 8910)"
                  defaultValue="4532 9812 3456 8910"
                  className="w-full glass-input px-3 py-2 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="MM/YY" defaultValue="12/28" className="glass-input px-3 py-2 rounded-lg" />
                  <input type="password" placeholder="CVV" defaultValue="888" className="glass-input px-3 py-2 rounded-lg" />
                </div>
              </div>
            )}

            <button
              onClick={handlePay}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/25 transition transform active:scale-95 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" />
              Pay ₹{totalAmount} Now
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="py-8 text-center space-y-4">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mx-auto" />
            <h4 className="text-lg font-bold text-white">Processing Payment...</h4>
            <p className="text-xs text-slate-400">Verifying bank authentication token. Please do not refresh.</p>
          </div>
        )}

        {step === 3 && (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto animate-bounce-short" />
            <h4 className="text-xl font-extrabold text-white">Payment Approved!</h4>
            <p className="text-xs text-emerald-300">Transaction ID: TXN{Math.random().toString(36).substring(2, 10).toUpperCase()}</p>
          </div>
        )}

      </div>
    </div>
  );
};
