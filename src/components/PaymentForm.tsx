/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Match, UserState } from '../types';
import { PAYMENT_METHODS } from '../data';
import { CreditCard, Wallet, Smartphone, ShieldCheck, Mail, ArrowLeft, Loader2, CheckCircle } from 'lucide-react';

interface PaymentFormProps {
  match: Match;
  category: 'VIP' | 'West' | 'East' | 'NorthSouth';
  seats: string[];
  onBack: () => void;
  onPaymentSuccess: (purchaserName: string, purchaserPhone: string, provider: string, ref: string) => void;
  user: UserState | null;
}

export default function PaymentForm({
  match,
  category,
  seats,
  onBack,
  onPaymentSuccess,
  user,
}: PaymentFormProps) {
  const [activeProvider, setActiveProvider] = useState<'mtn' | 'airtel' | 'zanaco' | 'card'>('mtn');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [fullName, setFullName] = useState(user?.name || '');
  const [emailAddress, setEmailAddress] = useState(user?.email || '');
  
  // Payment Simulator Stages
  const [paymentStage, setPaymentStage] = useState<'idle' | 'processing' | 'ussd_pending' | 'success'>('idle');
  const [countdown, setCountdown] = useState(5);
  const [simulatedRef, setSimulatedRef] = useState('');

  const ticketPrice = match.ticketPrices[category];
  const subtotal = seats.length * ticketPrice;
  const chosenProviderMeta = PAYMENT_METHODS.find((p) => p.id === activeProvider);
  const feeRate = chosenProviderMeta?.feeRate || 0;
  const paymentFee = parseFloat((subtotal * feeRate).toFixed(2));
  const totalAmount = subtotal + paymentFee;

  // Handle number checks or presets based on Zambian telecommunications provider prefix
  const handlePhonePreset = (pId: 'mtn' | 'airtel' | 'zanaco' | 'card') => {
    setActiveProvider(pId);
    if (pId === 'mtn') setPhoneNumber('0966');
    else if (pId === 'airtel') setPhoneNumber('0977');
    else setPhoneNumber('');
  };

  const startSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phoneNumber) return;

    setPaymentStage('processing');

    // Step 1: Processing the request
    setTimeout(() => {
      if (activeProvider === 'mtn' || activeProvider === 'airtel') {
        setPaymentStage('ussd_pending');
        // Simulate a Mobile Money USSD Push prompt countdown
        let count = 6;
        const interval = setInterval(() => {
          count -= 1;
          setCountdown(count);
          if (count === 0) {
            clearInterval(interval);
            const ref = `TX-${activeProvider.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
            setSimulatedRef(ref);
            setPaymentStage('success');
            setTimeout(() => {
              onPaymentSuccess(fullName, phoneNumber, chosenProviderMeta?.name || 'Mobile Money', ref);
            }, 1800);
          }
        }, 1000);
      } else {
        // Bank payment directly
        const ref = `TX-BANK-${Math.floor(100000 + Math.random() * 900000)}`;
        setSimulatedRef(ref);
        setPaymentStage('success');
        setTimeout(() => {
          onPaymentSuccess(fullName, phoneNumber, chosenProviderMeta?.name || 'Card', ref);
        }, 1800);
      }
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Detail Head */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          disabled={paymentStage !== 'idle'}
          className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-850 disabled:opacity-50"
          id="btn-back-to-stadium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Stadium Seats</span>
        </button>
        <span className="text-xs text-slate-500 font-mono">STEP 2: PAYMENT</span>
      </div>

      {paymentStage === 'idle' && (
        <form onSubmit={startSimulation} className="grid gap-6 lg:grid-cols-12" id="payment-checkout-form">
          {/* Left Column: Form Info */}
          <div className="space-y-6 lg:col-span-7">
            {/* General Info */}
            <div className="rounded-xl border border-slate-850 bg-slate-950 p-6 space-y-4">
              <h3 className="text-base font-bold text-white border-b border-slate-900 pb-3 flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-emerald-500" />
                <span>Customer Contact Info</span>
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="input-full-name" className="block text-xs font-semibold text-slate-400 font-mono mb-1.5 uppercase">
                    Full Name (Ticket Holder) *
                  </label>
                  <input
                    id="input-full-name"
                    type="text"
                    required
                    placeholder="e.g. Mwansa Mwape"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="input-phone" className="block text-xs font-semibold text-slate-400 font-mono mb-1.5 uppercase">
                    Phone / Money Account *
                  </label>
                  <input
                    id="input-phone"
                    type="tel"
                    required
                    placeholder="e.g. 0966123456"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="input-email" className="block text-xs font-semibold text-slate-400 font-mono mb-1.5 uppercase">
                  Email Address (Optional receipt copy)
                </label>
                <div className="relative">
                  <Mail className="absolute top-2.5 left-3 h-4 w-4 text-slate-600" />
                  <input
                    id="input-email"
                    type="email"
                    placeholder="e.g. mwansa@gmail.com"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-10 pr-3.5 py-2 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Merchant Payment Selection */}
            <div className="rounded-xl border border-slate-850 bg-slate-950 p-6 space-y-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-amber-500" />
                  <span>Select Payment Method</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Enjoy custom instant payment processing powered by local mobile network APIs inside Zambia.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-4" id="payment-provider-tabs">
                {(['mtn', 'airtel', 'zanaco', 'card'] as const).map((pId) => {
                  const pMeta = PAYMENT_METHODS.find((p) => p.id === pId)!;
                  const isActive = activeProvider === pId;
                  return (
                    <button
                      type="button"
                      key={pId}
                      onClick={() => handlePhonePreset(pId)}
                      className={`flex flex-col items-center justify-center rounded-lg border p-3.5 text-center transition-all ${
                        isActive
                          ? 'border-emerald-500 bg-emerald-950/25 text-white shadow shadow-emerald-500/10'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                      }`}
                      id={`pay-tab-${pId}`}
                    >
                      <span className="text-xl mb-1">{pMeta.icon}</span>
                      <span className="text-[11px] font-bold truncate max-w-full">{pMeta.name.split(' ')[0]}</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">
                        {pMeta.feeRate > 0 ? `${(pMeta.feeRate * 100).toFixed(1)}% fee` : 'Zero fee'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sub-form info based on active service */}
              <div className="rounded-lg bg-slate-900/50 p-4 border border-slate-900">
                <div className="flex items-start gap-3">
                  <div className="text-xl mt-0.5">{chosenProviderMeta?.icon}</div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-300 font-mono">
                      {chosenProviderMeta?.name} API Gateway
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {activeProvider === 'mtn' || activeProvider === 'airtel' ? (
                        <span>
                          Upon checkout, a secure mobile push trigger will pop up on phone number{' '}
                          <span className="text-amber-500 font-mono font-bold">
                            {phoneNumber || '09xx xxx xxx'}
                          </span>{' '}
                          requesting mobile money PIN confirmation.
                        </span>
                      ) : activeProvider === 'zanaco' ? (
                        <span>
                          Generates an instant FAZ bill pay clearing reference to pay via Zanaco Mobile App or ZANACO USSD *444#.
                        </span>
                      ) : (
                        <span>
                          Standard secure Visa / Mastercard terminal supporting credit or debit cards issued in Zambia.
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Recaps */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-850 bg-slate-950 p-6 space-y-5 flex flex-col justify-between h-full">
              <div>
                <h3 className="text-base font-bold text-white border-b border-slate-900 pb-3 uppercase tracking-wider font-mono">
                  Booking Summary
                </h3>

                <div className="py-2.5 space-y-3 font-mono text-xs">
                  {/* Event details */}
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-slate-500">Event:</span>
                    <span className="text-right font-bold text-slate-200">
                      {match.homeTeam} vs {match.awayTeam}
                    </span>
                  </div>

                  {/* Seat tier */}
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Tier:</span>
                    <span className="font-bold text-emerald-400">
                      {category === 'VIP' ? '★ VIP Stand' : category === 'West' ? 'West Wing' : category === 'East' ? 'East Wing' : 'North/South Wing'}
                    </span>
                  </div>

                  {/* Seat Numbers */}
                  <div className="flex justify-between items-start">
                    <span className="text-slate-500">Seats ({seats.length}):</span>
                    <div className="flex flex-wrap gap-1 justify-end max-w-[180px]">
                      {seats.map((s) => (
                        <span key={s} className="bg-slate-900 text-amber-500 px-1 py-0.5 rounded text-[10px] border border-slate-800">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <hr className="border-slate-900 my-2" />

                  {/* Calculations */}
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Base Fare:</span>
                    <span>
                      {seats.length} × K{ticketPrice} = K{subtotal}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-400">
                    <span>Service Gateway Fee:</span>
                    <span>K{paymentFee.toFixed(2)}</span>
                  </div>

                  <hr className="border-slate-900 my-2" />

                  {/* Grand total */}
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-300 text-sm">Amount Due (ZMW):</span>
                    <span className="text-xl font-bold text-amber-500">K{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Secure badges */}
              <div className="space-y-3.5 pt-4">
                <div className="flex items-center gap-2 rounded bg-slate-900/65 px-3 py-2 border border-slate-900 text-[10px] text-slate-500 font-mono">
                  <ShieldCheck className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                  <span>Authorized by FAZ Electronic Audit Hub. Secured with standard SHA-256 secure encryption layers.</span>
                </div>

                <button
                  id="btn-trigger-payment"
                  type="submit"
                  disabled={!fullName || !phoneNumber}
                  className={`w-full rounded-xl py-3.5 text-center text-sm font-bold tracking-wider uppercase transition-all ${
                    fullName && phoneNumber
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-950/40 cursor-pointer'
                      : 'bg-slate-900 text-slate-500 border border-slate-850 cursor-not-allowed'
                  }`}
                >
                  Pay K{totalAmount.toFixed(2)} Kwacha
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Simulator Process Layout screens */}
      {paymentStage === 'processing' && (
        <div className="flex flex-col items-center justify-center p-16 rounded-xl border border-slate-850 bg-slate-950 text-center space-y-4" id="checkout-loading-screen">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
          <h3 className="text-lg font-bold text-white">Starting Security Handshake</h3>
          <p className="max-w-md text-slate-400 text-xs leading-relaxed">
            Connecting securely with local telecom operators in Lusaka... Please do not close this browser or reload.
          </p>
        </div>
      )}

      {paymentStage === 'ussd_pending' && (
        <div className="flex flex-col items-center justify-center p-12 rounded-xl border border-amber-500/20 bg-slate-950 text-center" id="checkout-ussd-wait-screen">
          <div className="relative mb-4">
            <div className="absolute inset-0 rounded-full bg-amber-500/10 animate-ping"></div>
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
              <Smartphone className="h-8 w-8 animate-bounce" />
            </div>
          </div>
          
          <h3 className="text-lg font-black text-amber-500 font-mono uppercase">
            Mobile Money Prompt Dispatched!
          </h3>
          
          <div className="mt-4 p-5 rounded-lg bg-amber-500/5 max-w-sm border border-amber-500/10 text-xs text-slate-300 font-mono">
            <p className="font-bold">⚠️ MTN / Airtel PIN Authorization Requested:</p>
            <p className="text-slate-400 mt-1 leading-relaxed text-[11px]">
              We have sent an automatic push request to <span className="text-amber-500">{phoneNumber}</span>. 
              Please verify your phone screen and type your Mobile Money PIN code to authorize the transfer.
            </p>
            <div className="mt-3 text-slate-500 text-[10px]">
              Prompt expires in: <span className="font-bold text-amber-500">{countdown}s</span>
            </div>
          </div>
        </div>
      )}

      {paymentStage === 'success' && (
        <div className="flex flex-col items-center justify-center p-16 rounded-xl border border-emerald-500/25 bg-slate-950 text-center space-y-4" id="checkout-success-screen">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-950/50 text-emerald-400 border border-emerald-800">
            <CheckCircle className="h-10 w-10 text-emerald-500" />
          </div>
          <h3 className="text-xl font-bold text-white">Payment Received Successfully</h3>
          <p className="max-w-sm text-xs text-slate-400 leading-relaxed font-mono">
            Zambian Clearing Reference: {simulatedRef} <br />
            Preparing your official FAZ barcoded tickets...
          </p>
        </div>
      )}
    </div>
  );
}
