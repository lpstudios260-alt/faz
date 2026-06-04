/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserState } from '../types';
import { 
  User, 
  ShieldCheck, 
  Phone, 
  Mail, 
  Flame, 
  ChevronRight, 
  AlertCircle, 
  Sparkles, 
  KeyRound, 
  CheckCircle2,
  Bookmark,
  Users
} from 'lucide-react';

interface AuthScreenProps {
  onLogin: (user: UserState) => void;
  onCancel?: () => void;
}

const POPULAR_ZAMBIAN_CLUBS = [
  'ZESCO United FC',
  'Nkana FC',
  'Power Dynamos FC',
  'Red Arrows FC',
  'Zanaco FC',
  'Kabwe Warriors FC',
  'Green Buffaloes FC',
  'FC MUZA',
  'Forest Rangers FC'
];

export default function AuthScreen({ onLogin, onCancel }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<'fan' | 'staff'>('fan');
  const [errorMsg, setErrorMsg] = useState('');
  const [smsSent, setSmsSent] = useState(false);
  const [smsCode, setSmsCode] = useState('');

  // Fan registration state
  const [fanName, setFanName] = useState('');
  const [fanPhone, setFanPhone] = useState('096');
  const [fanEmail, setFanEmail] = useState('');
  const [fanClub, setFanClub] = useState(POPULAR_ZAMBIAN_CLUBS[0]);

  // Staff registration state
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPin, setStaffPin] = useState('');
  const [staffId, setStaffId] = useState('FAZ-2026-');

  const handleFanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fanName.trim() || fanName.trim().length < 3) {
      setErrorMsg('Please specify your actual full stadium entrance name.');
      return;
    }

    // Validate phone structure (Zambian prefixes e.g. 096, 097, 076, 077)
    const phoneNo = fanPhone.trim();
    const validPrefix = ['096', '097', '076', '077', '095', '075'].some(p => phoneNo.startsWith(p));
    if (phoneNo.length < 10 || !validPrefix) {
      setErrorMsg("Please enter a valid Zambian Mobile Money prefix sequence (e.g., 096, 097, 076, 077) configured with 10 digits.");
      return;
    }

    if (!fanEmail.trim() || !fanEmail.includes('@')) {
      setErrorMsg('Please provide a working email address to receive digital PDF match tickets.');
      return;
    }

    // Trigger secure SMS OTP Simulation
    if (!smsSent) {
      setSmsSent(true);
      return;
    }

    // Validate OTP
    if (smsCode !== '1964' && smsCode !== '2012' && smsCode.trim() !== '8888') {
      setErrorMsg('Invalid simulated SMS code. Hint: Use 1964 (Zambia independence year) or 2012 (AFCON triumph year) or 8888.');
      return;
    }

    // Finalize authentic user session
    onLogin({
      id: `usr-fan-${Date.now()}`,
      name: fanName,
      phone: fanPhone,
      email: fanEmail,
      role: 'fan',
      clubPreference: fanClub
    });
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!staffEmail.trim() || !staffEmail.includes('@')) {
      setErrorMsg('Authorized FAZ email credentials required.');
      return;
    }

    if (!staffId.trim() || staffId.trim() === 'FAZ-2026-') {
      setErrorMsg('Please enter your allocated Stadium badge reference ID.');
      return;
    }

    // Official stadium marshal access validation (Default PIN 1964)
    if (staffPin !== '1964' && staffPin !== '2012') {
      setErrorMsg('Invalid Security Pin. Note: Official gate controller bypass PIN is 1964 (Independence) or 2012 (Golden Generation AFCON).');
      return;
    }

    onLogin({
      id: `usr-stf-${Date.now()}`,
      name: staffEmail.split('@')[0].toUpperCase().replace('.', ' '),
      phone: '0960001964',
      email: staffEmail,
      role: 'staff',
      staffId: staffId.trim()
    });
  };

  const loadDemoUser = (type: 'fan' | 'staff') => {
    setErrorMsg('');
    if (type === 'fan') {
      onLogin({
        id: 'usr-fan-demo',
        name: 'Mwansa Mwape',
        phone: '0968774211',
        email: 'mwansa.mwape@stadiumfan.zm',
        role: 'fan',
        clubPreference: 'ZESCO United FC'
      });
    } else {
      onLogin({
        id: 'usr-stf-demo',
        name: 'Chanda Bwalya',
        phone: '0977221199',
        email: 'c.bwalya@fazfootball.zm',
        role: 'staff',
        staffId: 'FAZ-HD-992'
      });
    }
  };

  return (
    <div className="mx-auto max-w-md w-full my-8 animate-fade-in" id="auth-portal-screen">
      
      {/* Visual Header */}
      <div className="text-center space-y-2 mb-6">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white shadow-xl shadow-emerald-950/40">
          <Flame className="h-6 w-6 animate-pulse" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight uppercase">
          Unified FAZ Gate Access Portal
        </h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Sign in to secure live ticket checkouts, view digital mobile wallets, and access official turnstile validation coordinates.
        </p>
      </div>

      {/* Main Container Card */}
      <div className="rounded-2xl border border-slate-900 bg-slate-950 p-6 md:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -tr-12 h-32 w-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Tab Switchers */}
        <div className="grid grid-cols-2 bg-slate-900 p-1 rounded-xl border border-slate-800" id="auth-role-tabs">
          <button
            onClick={() => { setActiveTab('fan'); setErrorMsg(''); setSmsSent(false); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'fan'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
            id="auth-tab-fan"
          >
            <User className="h-3.5 w-3.5" />
            <span>Football Fan</span>
          </button>

          <button
            onClick={() => { setActiveTab('staff'); setErrorMsg(''); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'staff'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
            id="auth-tab-staff"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>FAZ Official</span>
          </button>
        </div>

        {/* Action Error Box */}
        {errorMsg && (
          <div className="rounded-xl bg-red-950/20 border border-red-900/40 p-4 flex gap-3 text-xs leading-relaxed text-red-400 font-mono animate-shake">
            <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Standard Fan Register/Sign-In Panel */}
        {activeTab === 'fan' && (
          <form onSubmit={handleFanSubmit} className="space-y-4" id="fan-auth-form">
            {!smsSent ? (
               <>
                <div className="space-y-1">
                  <label htmlFor="input-fan-name" className="block text-xs font-semibold text-slate-400 font-mono uppercase">
                    Full Name (Matches ID check) *
                  </label>
                  <div className="relative">
                    <User className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                    <input
                      id="input-fan-name"
                      type="text"
                      required
                      placeholder="e.g. Mwansa Mwape"
                      value={fanName}
                      onChange={(e) => setFanName(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:bg-slate-900 font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="input-fan-phone" className="block text-xs font-semibold text-slate-400 font-mono uppercase flex items-center justify-between">
                    <span>Mobile Money Wallet Number *</span>
                    <span className="text-[10px] text-emerald-400">MTN / Airtel / ZamTel</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                    <input
                      id="input-fan-phone"
                      type="tel"
                      required
                      placeholder="e.g. 0968774211"
                      value={fanPhone}
                      onChange={(e) => setFanPhone(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-250 placeholder-slate-700 focus:border-emerald-500 focus:outline-none focus:bg-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="input-fan-email" className="block text-xs font-semibold text-slate-400 font-mono uppercase">
                    Email Address (Ticket Delivery) *
                  </label>
                  <div className="relative">
                    <Mail className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                    <input
                      id="input-fan-email"
                      type="email"
                      required
                      placeholder="e.g. mwansa@gmail.com"
                      value={fanEmail}
                      onChange={(e) => setFanEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:bg-slate-900 font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="select-fan-club" className="block text-xs font-semibold text-slate-400 font-mono uppercase">
                    Zambian Super League Club Affiliation
                  </label>
                  <div className="relative">
                    <Bookmark className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                    <select
                      id="select-fan-club"
                      value={fanClub}
                      onChange={(e) => setFanClub(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:border-emerald-500 focus:outline-none focus:bg-slate-900"
                    >
                      {POPULAR_ZAMBIAN_CLUBS.map(club => (
                        <option key={club} value={club}>{club}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  id="btn-fan-auth-submit"
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-3 text-xs font-bold text-white transition-all uppercase tracking-wider mt-2 cursor-pointer"
                >
                  <span>Request Gate Pass Authentication Code</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
               </>
            ) : (
               <div className="space-y-5 animate-fade-in" id="fan-otp-simulation">
                 <div className="rounded-lg bg-emerald-950/30 border border-emerald-900/60 p-4 text-xs space-y-1.5 font-mono text-emerald-400">
                   <div className="flex items-center gap-1.5 font-bold">
                     <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                     <span>MoMo SMS Verification Gateway Live</span>
                   </div>
                   <p className="text-[11px] leading-relaxed text-slate-300">
                     A simulated SMS code was dispatched successfully to <strong>{fanPhone}</strong>. <br />
                     <span className="text-amber-400 font-semibold">Security Code: Enter 1964 or 2012 to bypass checks immediately.</span>
                   </p>
                 </div>

                 <div className="space-y-1.5 font-mono">
                   <label htmlFor="input-sms-otp" className="block text-xs font-semibold text-slate-400 uppercase">
                     Enter 4-Digit Verification OTP Pin
                   </label>
                   <div className="relative">
                     <KeyRound className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                     <input
                       id="input-sms-otp"
                       type="text"
                       required
                       placeholder="e.g. 1964"
                       value={smsCode}
                       onChange={(e) => setSmsCode(e.target.value)}
                       className="w-full rounded-lg border border-slate-800 bg-slate-900 px-10 py-2.5 text-sm text-center text-slate-200 font-bold focus:border-emerald-500 focus:outline-none"
                     />
                   </div>
                 </div>

                 <div className="flex gap-2">
                   <button
                     type="button"
                     onClick={() => setSmsSent(false)}
                     className="w-1/3 rounded-lg border border-slate-850 bg-slate-900/40 text-slate-400 hover:text-white py-3 text-xs font-bold transition-all uppercase cursor-pointer"
                   >
                     Back
                   </button>
                   <button
                     id="btn-fan-complete-verify"
                     type="submit"
                     className="w-2/3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white py-3 text-xs font-bold transition-all uppercase tracking-wider cursor-pointer"
                   >
                     Confirm & Initialize Wallet
                   </button>
                 </div>
               </div>
            )}
          </form>
        )}

        {/* FAZ Match Official Access Panel */}
        {activeTab === 'staff' && (
          <form onSubmit={handleStaffSubmit} className="space-y-4" id="staff-auth-form">
            <div className="space-y-1">
              <label htmlFor="input-staff-email" className="block text-xs font-semibold text-slate-400 font-mono uppercase">
                Official Staff Email *
              </label>
              <div className="relative">
                <Mail className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                <input
                  id="input-staff-email"
                  type="email"
                  required
                  placeholder="e.g. c.bwalya@fazfootball.zm"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:bg-slate-900"
                />
              </div>
            </div>

            <div className="space-y-1 font-mono">
              <label htmlFor="input-staff-id" className="block text-xs font-semibold text-slate-400 uppercase">
                Stadium Official ID Ref *
              </label>
              <div className="relative">
                <ShieldCheck className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                <input
                  id="input-staff-id"
                  type="text"
                  required
                  placeholder="FAZ-2026-X49"
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-250 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 font-mono">
              <label htmlFor="input-staff-pin" className="block text-xs font-semibold text-slate-400 uppercase">
                Administrative Pass Key PIN *
              </label>
              <div className="relative">
                <KeyRound className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                <input
                  id="input-staff-pin"
                  type="password"
                  required
                  placeholder="Enter 4-character code"
                  value={staffPin}
                  onChange={(e) => setStaffPin(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:border-emerald-500 focus:outline-none placeholder-slate-700"
                />
              </div>
              <p className="text-[10px] text-slate-500">
                Official security bypass key is <strong>1964</strong> or <strong>2012</strong>.
              </p>
            </div>

            <button
              id="btn-staff-auth-submit"
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-3 text-xs font-bold text-white transition-all uppercase tracking-wider mt-2 cursor-pointer"
            >
              <span>Unlock Staff Gate Controls</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Demo Fast Sandbox Login Shortcuts */}
        <div className="border-t border-slate-900/80 pt-5 space-y-3 font-mono">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-black">
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span>Developer Sandbox Sign-In Shortcuts</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => loadDemoUser('fan')}
              className="rounded-lg border border-slate-900 bg-slate-950 px-3 py-2 text-left text-slate-400 hover:text-white hover:border-emerald-800 transition-all cursor-pointer"
              id="btn-bypass-fan-auth"
            >
              <span className="block font-bold text-[11px] text-emerald-400">Fan Profile</span>
              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">Mock Mwansa Mwape</span>
            </button>
            
            <button
              type="button"
              onClick={() => loadDemoUser('staff')}
              className="rounded-lg border border-slate-900 bg-slate-950 px-3 py-2 text-left text-slate-400 hover:text-white hover:border-amber-700 transition-all cursor-pointer"
              id="btn-bypass-staff-auth"
            >
              <span className="block font-bold text-[11px] text-amber-500">FAZ Official</span>
              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">Admin turnstile bypass</span>
            </button>
          </div>
        </div>

        {onCancel && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-slate-500 hover:text-slate-300 font-mono tracking-wide underline cursor-pointer"
            >
              Cancel and Return to Stadium Fixtures
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
