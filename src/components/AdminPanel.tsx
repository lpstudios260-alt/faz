/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Match, Ticket } from '../types';
import { STAND_LABELS, PAYMENT_METHODS } from '../data';
import { 
  ShieldAlert, 
  CheckCircle2, 
  QrCode, 
  ClipboardList, 
  RefreshCw, 
  BarChart4, 
  Search, 
  Award, 
  Coins, 
  TrendingUp, 
  Settings, 
  PlusCircle, 
  Calendar, 
  MapPin, 
  Check, 
  User, 
  Sliders, 
  Laptop, 
  UserCheck2,
  Trophy,
  AlertTriangle
} from 'lucide-react';

interface AdminPanelProps {
  tickets: Ticket[];
  matches: Match[];
  onUpdateMatches: (matches: Match[]) => void;
  onVerifyTicket: (ticketId: string) => void;
  onClearTickets: () => void;
}

export default function AdminPanel({
  tickets,
  matches,
  onUpdateMatches,
  onVerifyTicket,
  onClearTickets,
}: AdminPanelProps) {
  // Role switcher selection state
  const [activeRole, setActiveRole] = useState<'auditor' | 'marshal' | 'operations'>('auditor');

  // General state
  const [typedRef, setTypedRef] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Gate Steward scanner states
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraScanProgress, setCameraScanProgress] = useState(false);
  const [gateFilter, setGateFilter] = useState<'all' | 'scanned' | 'pending'>('all');

  // Operations Planner states
  const [selectedMatchForEdit, setSelectedMatchForEdit] = useState<string>(matches[0]?.id || '');
  const [pricingVIP, setPricingVIP] = useState<number>(matches[0]?.ticketPrices.VIP || 500);
  const [pricingWest, setPricingWest] = useState<number>(matches[0]?.ticketPrices.West || 200);
  const [pricingEast, setPricingEast] = useState<number>(matches[0]?.ticketPrices.East || 100);
  const [pricingNorthSouth, setPricingNorthSouth] = useState<number>(matches[0]?.ticketPrices.NorthSouth || 50);

  // New Match construction states
  const [newHomeTeam, setNewHomeTeam] = useState('');
  const [newAwayTeam, setNewAwayTeam] = useState('');
  const [newVenue, setNewVenue] = useState('Levy Mwanawasa Stadium');
  const [newCity, setNewCity] = useState('Ndola');
  const [newDate, setNewDate] = useState('2026-07-12');
  const [newTime, setNewTime] = useState('15:00');
  const [newTournament, setNewTournament] = useState('MTN Zambian Super League - Week 33');
  const [newType, setNewType] = useState<'national' | 'superleague'>('superleague');

  const [opsFeedback, setOpsFeedback] = useState('');

  // Update form inputs when selected match changes
  const handleMatchSelectChange = (matchId: string) => {
    setSelectedMatchForEdit(matchId);
    const m = matches.find(item => item.id === matchId);
    if (m) {
      setPricingVIP(m.ticketPrices.VIP);
      setPricingWest(m.ticketPrices.West);
      setPricingEast(m.ticketPrices.East);
      setPricingNorthSouth(m.ticketPrices.NorthSouth);
    }
  };

  // Submit dynamic price adjustments
  const handleApplyPricing = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = matches.map(m => {
      if (m.id === selectedMatchForEdit) {
        return {
          ...m,
          ticketPrices: {
            VIP: Number(pricingVIP),
            West: Number(pricingWest),
            East: Number(pricingEast),
            NorthSouth: Number(pricingNorthSouth)
          }
        };
      }
      return m;
    });
    onUpdateMatches(updated);
    setOpsFeedback('✓ Ticket base prices adjusted successfully! Fans can instantly purchase with new fees.');
    setTimeout(() => setOpsFeedback(''), 4000);
  };

  // Create customized new fixture
  const handleCreateFixture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHomeTeam || !newAwayTeam) {
      setOpsFeedback('⚠️ Please specify both Home and Away squad names.');
      return;
    }

    const newMatchObj: Match = {
      id: `match-dyn-${Date.now()}`,
      homeTeam: newHomeTeam,
      awayTeam: newAwayTeam,
      date: newDate,
      time: newTime,
      venue: newVenue,
      hostCity: newCity,
      tournament: newTournament,
      type: newType,
      ticketPrices: {
        VIP: newType === 'national' ? 750 : 200,
        West: newType === 'national' ? 250 : 80,
        East: newType === 'national' ? 100 : 40,
        NorthSouth: newType === 'national' ? 50 : 20
      },
      capacity: {
        VIP: { total: 400, booked: 0 },
        West: { total: 4000, booked: 0 },
        East: { total: 12000, booked: 0 },
        NorthSouth: { total: 15000, booked: 0 }
      }
    };

    onUpdateMatches([...matches, newMatchObj]);
    setOpsFeedback(`✓ Match registered successfully! "${newHomeTeam} vs ${newAwayTeam}" is now live.`);
    
    // Clear inputs
    setNewHomeTeam('');
    setNewAwayTeam('');
    setTimeout(() => setOpsFeedback(''), 4000);
  };

  // Access Control verification
  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!typedRef.trim()) {
      setErrorMsg('Please type a ticket reference ID.');
      return;
    }

    const t = tickets.find((ticket) => ticket.id.toLowerCase() === typedRef.trim().toLowerCase());
    if (!t) {
      setErrorMsg('No match found for ticket reference. Ensure the code is correct.');
      return;
    }

    if (t.scanned) {
      setErrorMsg(`Warning: Ticket ${t.id} was already used/scanned on ${t.scannedAt}! Possible duplication.`);
      return;
    }

    onVerifyTicket(t.id);
    setSuccessMsg(`✓ Success: Ticket ${t.id} validated! Gate open for ${t.purchaserName} (Seat: ${t.seatCode}).`);
    setTypedRef('');
  };

  const handleQuickVerify = (ticketId: string) => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const t = tickets.find((t) => t.id === ticketId);
    if (!t) return;

    if (t.scanned) {
      setErrorMsg(`Warning: Ticket ${t.id} was already used!`);
      return;
    }

    onVerifyTicket(ticketId);
    setSuccessMsg(`✓ Verified: Ticket ${t.id} is checked-in.`);
  };

  const triggerMockCameraScan = (ticket: Ticket) => {
    setCameraActive(true);
    setCameraScanProgress(true);
    setErrorMsg('');
    setSuccessMsg('');

    setTimeout(() => {
      setCameraScanProgress(false);
      setCameraActive(false);
      if (ticket.scanned) {
        setErrorMsg(`DUPLICATE TICKET WARNING: Ticket #${ticket.id} of ${ticket.purchaserName} has already been scanned! Entry Denied.`);
      } else {
        onVerifyTicket(ticket.id);
        setSuccessMsg(`CHECK-IN SUCCESS: ${ticket.purchaserName} verified at Gate for Seat ${ticket.seatCode}!`);
      }
    }, 1200);
  };

  // Dynamic calculations for Financial Auditor
  const totalIssued = tickets.length;
  const verifiedCount = tickets.filter((t) => t.scanned).length;
  const pendingCount = totalIssued - verifiedCount;
  const entryPercentage = totalIssued > 0 ? Math.round((verifiedCount / totalIssued) * 100) : 0;

  const grossRevenue = tickets.reduce((sum, t) => sum + t.price, 0);
  const averageTicketPrice = totalIssued > 0 ? parseFloat((grossRevenue / totalIssued).toFixed(2)) : 0;
  const systemClearingFees = grossRevenue * 0.012; // 1.2% average simulated mobile money api service margin

  // Payment provider breakdown values
  const mtnRevenue = tickets.filter(t => t.paymentMethod.includes('MTN')).reduce((sum, t) => sum + t.price, 0);
  const airtelRevenue = tickets.filter(t => t.paymentMethod.includes('Airtel')).reduce((sum, t) => sum + t.price, 0);
  const zanacoRevenue = tickets.filter(t => t.paymentMethod.includes('ZANACO') || t.paymentMethod.includes('Bank')).reduce((sum, t) => sum + t.price, 0);
  const cardRevenue = tickets.filter(t => t.paymentMethod.includes('Card') || t.paymentMethod.includes('Visa')).reduce((sum, t) => sum + t.price, 0);

  const getPercentageShare = (val: number) => {
    if (grossRevenue === 0) return 0;
    return Math.round((val / grossRevenue) * 100);
  };

  // Filter list for gate control
  const filteredTickets = tickets.filter(
    (t) => {
      const matchSearch = t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.purchaserName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.seatCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchSearch) return false;

      if (gateFilter === 'scanned') return t.scanned;
      if (gateFilter === 'pending') return !t.scanned;
      return true;
    }
  );

  return (
    <div className="space-y-6">
      {/* Top Professional Portal Control Room Headers with Operator Role Selector */}
      <div className="rounded-2xl border border-slate-900 bg-slate-950 p-5 md:p-6 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-bold">
                FAZ Unified Electronic Command Center
              </span>
            </div>
            <h2 className="text-xl font-black text-white mt-1 tracking-tight">
              FOOTBALL ASSOCIATION OF ZAMBIA TICKETING ADMINISTRATIVE CENTER
            </h2>
            <p className="text-xs text-slate-400 font-sans tracking-wide mt-1">
              Simulate operational insights of modern African sports infrastructure. Switch between executive audit views, turnstile ticket checkers, and match coordinators.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            <button
              onClick={onClearTickets}
              className="flex items-center gap-1.5 rounded-lg border border-red-950 bg-red-950/20 px-3.5 py-2 text-xs font-bold text-red-400 hover:bg-red-900/40 transition-all cursor-pointer"
              id="btn-global-reset-logs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset Gate Database</span>
            </button>
          </div>
        </div>

        {/* Unified Role Switcher Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800" id="role-switcher-tabs">
          <button
            onClick={() => setActiveRole('auditor')}
            className={`flex items-center justify-center gap-2 rounded-lg py-3 text-xs font-bold transition-all ${
              activeRole === 'auditor'
                ? 'bg-emerald-600 text-white shadow shadow-emerald-900/30'
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
            id="role-tab-auditor"
          >
            <Coins className="h-4 w-4" />
            <div className="text-left">
              <span className="block font-black uppercase text-[10px] tracking-wider">1. FAZ Executive Auditor</span>
              <span className="text-[9px] font-normal text-slate-300 block leading-none">Financial flows & Revenue splits</span>
            </div>
          </button>

          <button
            onClick={() => setActiveRole('marshal')}
            className={`flex items-center justify-center gap-2 rounded-lg py-3 text-xs font-bold transition-all ${
              activeRole === 'marshal'
                ? 'bg-emerald-600 text-white shadow shadow-emerald-900/30'
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
            id="role-tab-marshal"
          >
            <QrCode className="h-4 w-4" />
            <div className="text-left">
              <span className="block font-black uppercase text-[10px] tracking-wider">2. Turnstile Gate Marshal</span>
              <span className="text-[9px] font-normal text-slate-300 block leading-none">Scanner checks & Entrance validator</span>
            </div>
          </button>

          <button
            onClick={() => setActiveRole('operations')}
            className={`flex items-center justify-center gap-2 rounded-lg py-3 text-xs font-bold transition-all ${
              activeRole === 'operations'
                ? 'bg-emerald-600 text-white shadow shadow-emerald-900/30'
                : 'text-slate-400 hover:bg-slate-850 hover:text-white'
            }`}
            id="role-tab-operations"
          >
            <Settings className="h-4 w-4" />
            <div className="text-left">
              <span className="block font-black uppercase text-[10px] tracking-wider">3. Club Operations Coordinator</span>
              <span className="text-[9px] font-normal text-slate-300 block leading-none">Fixture creator & Stand pricings</span>
            </div>
          </button>
        </div>
      </div>


      {/* DASHBOARD VIEW A: FINANCIAL AUDITOR (FAZ Executive Dashboard) */}
      {activeRole === 'auditor' && (
        <div className="space-y-6" id="dashboard-financial-auditor">
          {/* Key Financial Indicators Bar */}
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-5 font-mono relative overflow-hidden">
              <div className="absolute right-3 top-3 rounded-full bg-emerald-950 p-2 text-emerald-400 border border-emerald-900/35">
                <Coins className="h-5 w-5" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Gross Sold (ZMW)</span>
              <span className="text-3xl font-black text-white">K{grossRevenue.toLocaleString()}</span>
              <span className="text-[10px] text-emerald-500 block mt-2">✓ Verified via MoMo APIs</span>
            </div>

            <div className="rounded-xl border border-slate-900 bg-slate-950 p-5 font-mono relative overflow-hidden">
              <div className="absolute right-3 top-3 rounded-full bg-slate-900 p-2 text-amber-500 border border-slate-800">
                <TrendingUp className="h-5 w-5" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Average Order Value</span>
              <span className="text-3xl font-black text-amber-500">K{averageTicketPrice}</span>
              <span className="text-[10px] text-slate-400 block mt-2">Per fan transaction</span>
            </div>

            <div className="rounded-xl border border-slate-900 bg-slate-950 p-5 font-mono relative overflow-hidden">
              <div className="absolute right-3 top-3 rounded-full bg-slate-900 p-2 text-emerald-400 border border-slate-800">
                <ClipboardList className="h-5 w-5" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Gate Entry Ratio</span>
              <span className="text-3xl font-black text-emerald-400">{entryPercentage}%</span>
              <span className="text-[10px] text-slate-400 block mt-2">
                {verifiedCount} checked-in / {totalIssued} total
              </span>
            </div>

            <div className="rounded-xl border border-slate-900 bg-slate-950 p-5 font-mono relative overflow-hidden">
              <div className="absolute right-3 top-3 rounded-full bg-slate-900 p-2 text-slate-400 border border-slate-800">
                <Laptop className="h-5 w-5" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Est. Clearing Margins</span>
              <span className="text-3xl font-black text-slate-300">K{systemClearingFees.toFixed(1)}</span>
              <span className="text-[10px] text-slate-500 block mt-2">1.2% average telecom fee</span>
            </div>
          </div>

          {/* Graphical Split layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            
            {/* Left Box: Custom SVG Financial Pacing Graph & Stand breakdowns */}
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 lg:col-span-7 space-y-6">
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                  Seating Occupancy & Ticket Sales Pace
                </h3>
                <p className="text-xs text-slate-500">
                  Visual stadium stands allocation. Compare total capacity against live orders taken.
                </p>
              </div>

              {/* Pure SVG Custom Stadium Section Graph representation */}
              <div className="border border-slate-900 rounded-lg p-4 bg-slate-950/50 space-y-4">
                <span className="text-xs font-mono font-semibold text-slate-400">🏟️ Levy Mwanawasa Stadium Stands Occupancy Index:</span>
                
                <div className="space-y-3.5 font-mono text-xs">
                  {matches.slice(0, 2).map(m => (
                    <div key={m.id} className="space-y-1 bg-slate-900/40 p-3 rounded-lg border border-slate-900">
                      <div className="flex justify-between font-bold text-slate-200">
                        <span>{m.homeTeam} vs {m.awayTeam}</span>
                        <span className="text-[11px] text-emerald-400">
                          {Math.round(((m.capacity.VIP.booked + m.capacity.West.booked + m.capacity.East.booked + m.capacity.NorthSouth.booked) / 
                            (m.capacity.VIP.total + m.capacity.West.total + m.capacity.East.total + m.capacity.NorthSouth.total)) * 100)}% Occupied
                        </span>
                      </div>
                      
                      {/* Breakdown columns */}
                      <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-slate-400">
                        <div>
                          VIP Stand: <span className="text-slate-200">{m.capacity.VIP.booked}/{m.capacity.VIP.total}</span>
                          <div className="h-1.5 w-full bg-slate-950 rounded overflow-hidden mt-1">
                            <div className="h-full bg-amber-500" style={{ width: `${(m.capacity.VIP.booked / m.capacity.VIP.total) * 100}%` }}></div>
                          </div>
                        </div>
                        <div>
                          West Wing (Main): <span className="text-slate-200">{m.capacity.West.booked}/{m.capacity.West.total}</span>
                          <div className="h-1.5 w-full bg-slate-950 rounded overflow-hidden mt-1">
                            <div className="h-full bg-emerald-500" style={{ width: `${(m.capacity.West.booked / m.capacity.West.total) * 100}%` }}></div>
                          </div>
                        </div>
                        <div>
                          East Wing (General): <span className="text-slate-200">{m.capacity.East.booked}/{m.capacity.East.total}</span>
                          <div className="h-1.5 w-full bg-slate-950 rounded overflow-hidden mt-1">
                            <div className="h-full bg-emerald-500" style={{ width: `${(m.capacity.East.booked / m.capacity.East.total) * 100}%` }}></div>
                          </div>
                        </div>
                        <div>
                          North/South (Goals): <span className="text-slate-200">{m.capacity.NorthSouth.booked}/{m.capacity.NorthSouth.total}</span>
                          <div className="h-1.5 w-full bg-slate-950 rounded overflow-hidden mt-1">
                            <div className="h-full bg-indigo-500" style={{ width: `${(m.capacity.NorthSouth.booked / m.capacity.NorthSouth.total) * 100}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Box: National Payment Provider Share Breakdown */}
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 lg:col-span-5 flex flex-col justify-between">
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                    Payment Networks Audited (ZMW Share)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Calculated in real-time based on the preferred payment systems used by fans at checkout.
                  </p>
                </div>

                <div className="space-y-4 font-mono text-xs">
                  {/* MTN MoMo */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-300">⚡ MTN Mobile Money</span>
                      <span className="text-amber-500">K{mtnRevenue} ZMW ({getPercentageShare(mtnRevenue)}%)</span>
                    </div>
                    <div className="h-2 rounded bg-slate-900 overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${getPercentageShare(mtnRevenue)}%` }}></div>
                    </div>
                  </div>

                  {/* Airtel Money */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-300">🔴 Airtel Money</span>
                      <span className="text-rose-500">K{airtelRevenue} ZMW ({getPercentageShare(airtelRevenue)}%)</span>
                    </div>
                    <div className="h-2 rounded bg-slate-900 overflow-hidden">
                      <div className="h-full bg-rose-500" style={{ width: `${getPercentageShare(airtelRevenue)}%` }}></div>
                    </div>
                  </div>

                  {/* ZANACO BILL PAY */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-300">🏦 ZANACO (App/USSD)</span>
                      <span className="text-emerald-400">K{zanacoRevenue} ZMW ({getPercentageShare(zanacoRevenue)}%)</span>
                    </div>
                    <div className="h-2 rounded bg-slate-900 overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${getPercentageShare(zanacoRevenue)}%` }}></div>
                    </div>
                  </div>

                  {/* International Card payment */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-300">💳 Card Payment Gateways</span>
                      <span className="text-sky-400">K{cardRevenue} ZMW ({getPercentageShare(cardRevenue)}%)</span>
                    </div>
                    <div className="h-2 rounded bg-slate-900 overflow-hidden">
                      <div className="h-full bg-sky-500" style={{ width: `${getPercentageShare(cardRevenue)}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-900 rounded bg-slate-900/30 p-3 flex gap-2.5 items-start text-[11px] leading-relaxed text-slate-500 font-mono">
                <ShieldAlert className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Audit Statement:</strong> This ledger conforms with Zambia financial clearance codes for third-party mobile aggregators. Gross values exclude VAT margins.
                </span>
              </div>
            </div>

          </div>
        </div>
      )}


      {/* DASHBOARD VIEW B: GATE ACCESS CONTROL (Marshal Console) */}
      {activeRole === 'marshal' && (
        <div className="grid gap-6 lg:grid-cols-12" id="dashboard-turnstile-marshal">
          
          {/* Left Column: Verification actions & hologram cams */}
          <div className="space-y-6 lg:col-span-5">
            {/* Verify code */}
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-900 pb-2 flex items-center gap-2">
                <QrCode className="h-4.5 w-4.5 text-amber-500" />
                <span>Verify Ticket Reference</span>
              </h3>

              {successMsg && (
                <div className="rounded-lg bg-emerald-950/40 p-3.5 border border-emerald-800 text-xs text-emerald-300 font-mono">
                  {successMsg}
                </div>
              )}

              {errorMsg && (
                <div className="rounded-lg bg-rose-950/40 p-3.5 border border-rose-900 text-xs text-rose-300 font-mono">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleVerifySubmit} className="space-y-3">
                <div>
                  <label htmlFor="input-verify-ref-new" className="block text-xs font-semibold text-slate-400 font-mono mb-1.5 uppercase">
                    8-Digit Secure Ticket Code *
                  </label>
                  <input
                    id="input-verify-ref-new"
                    type="text"
                    required
                    placeholder="e.g. TICK-VIP-12A"
                    value={typedRef}
                    onChange={(e) => setTypedRef(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-slate-200 placeholder-slate-705 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  id="btn-perform-gate-verify"
                  type="submit"
                  className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 py-3 text-center text-xs font-bold text-white transition-all uppercase tracking-wider cursor-pointer"
                >
                  Verify Reference Code
                </button>
              </form>
            </div>

            {/* Virtual scanner camera simulator */}
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-250 uppercase tracking-wider flex items-center gap-2">
                <BarChart4 className="h-4.5 w-4.5 text-emerald-500" />
                <span>Turnstile Virtual Viewfinder Scanner</span>
              </h3>

              <div className="relative rounded-lg border border-slate-900 bg-slate-950/60 aspect-video overflow-hidden flex flex-col items-center justify-center p-4">
                {cameraActive ? (
                  cameraScanProgress ? (
                    <div className="text-center space-y-3">
                      <RefreshCw className="h-7 w-7 text-emerald-500 animate-spin mx-auto" />
                      <span className="text-xs font-mono text-emerald-400">Scanning security hologram...</span>
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-slate-400">Scanning finished</span>
                  )
                ) : (
                  <div className="text-center text-slate-600 space-y-2 select-none">
                    <QrCode className="h-8 w-8 mx-auto text-slate-800" />
                    <p className="text-[11px] max-w-[210px] font-mono leading-relaxed">
                      Lobby hardware cam offline. Use "Mock Scanner Check-in" action on any ticket log list item.
                    </p>
                  </div>
                )}

                {/* view bounds */}
                <div className="absolute top-2.5 left-2.5 h-4 w-4 border-t-2 border-l-2 border-slate-700"></div>
                <div className="absolute top-2.5 right-2.5 h-4 w-4 border-t-2 border-r-2 border-slate-700"></div>
                <div className="absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-slate-700"></div>
                <div className="absolute bottom-2.5 right-2.5 h-4 w-4 border-b-2 border-r-2 border-slate-700"></div>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Scanned Log database with search & filters */}
          <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 lg:col-span-7 flex flex-col justify-between">
            <div className="space-y-4">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-900 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                    Turnstile Gate Ledger
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Authorized ticket references issued. Confirm check-in status below.
                  </p>
                </div>

                <div className="relative w-full sm:w-auto">
                  <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-600" />
                  <input
                    id="search-marshal-input"
                    type="text"
                    placeholder="Search holder name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-[180px] rounded-md border border-slate-900 bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-700 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live filters table */}
              <div className="flex gap-2 text-xs font-mono">
                <button
                  onClick={() => setGateFilter('all')}
                  className={`px-3 py-1 rounded-full border transition-all ${
                    gateFilter === 'all'
                      ? 'bg-slate-900 text-emerald-400 border-emerald-900/50'
                      : 'text-slate-500 border-transparent hover:text-slate-300'
                  }`}
                >
                  All ({tickets.length})
                </button>
                <button
                  onClick={() => setGateFilter('scanned')}
                  className={`px-3 py-1 rounded-full border transition-all ${
                    gateFilter === 'scanned'
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                      : 'text-slate-500 border-transparent hover:text-slate-300'
                  }`}
                >
                  Checked In ({tickets.filter(t => t.scanned).length})
                </button>
                <button
                  onClick={() => setGateFilter('pending')}
                  className={`px-3 py-1 rounded-full border transition-all ${
                    gateFilter === 'pending'
                      ? 'bg-amber-950/20 text-amber-500 border-amber-900/50'
                      : 'text-slate-500 border-transparent hover:text-slate-300'
                  }`}
                >
                  Pending ({tickets.filter(t => !t.scanned).length})
                </button>
              </div>

              {/* Scanned/Pending list entries */}
              <div className="divide-y divide-slate-900 max-h-[380px] overflow-y-auto pr-1">
                {filteredTickets.length > 0 ? (
                  filteredTickets.map((t) => (
                    <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2 text-xs font-mono">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-200 uppercase">{t.purchaserName}</span>
                          <span className="bg-slate-900 text-amber-500 font-bold px-1.5 py-0.5 rounded text-[10px] border border-slate-800">
                            {t.seatCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          ID: <span className="text-emerald-500 font-bold">{t.id}</span> • Match: {t.matchTitle} <br />
                          {t.scannedAt && <span className="text-amber-500/80">Scanned on: {t.scannedAt}</span>}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {t.scanned ? (
                          <span className="inline-flex rounded bg-emerald-950 border border-emerald-900/50 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            ✓ Entered stadium
                          </span>
                        ) : (
                          <span className="inline-flex rounded bg-slate-900 border border-slate-850 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                            Awaiting gates
                          </span>
                        )}

                        {!t.scanned && (
                          <button
                            id={`btn-marshal-quick-verify-${t.id}`}
                            onClick={() => handleQuickVerify(t.id)}
                            className="rounded bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 text-[11px] transition-all font-bold cursor-pointer"
                          >
                            Quick Verify
                          </button>
                        )}

                        <button
                          id={`btn-marshal-mock-cam-${t.id}`}
                          onClick={() => triggerMockCameraScan(t)}
                          disabled={cameraScanProgress}
                          className="rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white px-2 py-1 text-[11px] hover:bg-slate-850 transition-all font-medium disabled:opacity-50 cursor-pointer"
                        >
                          Mock Scanner
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center font-mono py-16 text-slate-600 block">
                    <ClipboardList className="h-8 w-8 mx-auto text-slate-850 mb-2" />
                    <span>No tickets match selected filters.</span>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      )}


      {/* DASHBOARD VIEW C: CLUB OPERATIONS COORDINATOR (Event Planner Desk) */}
      {activeRole === 'operations' && (
        <div className="grid gap-6 lg:grid-cols-12" id="dashboard-club-operations">
          
          {/* Left Column: Manage ticket tiers & stadiums */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Adjust Ticket Pricing Tier</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Change base pricing bounds in Kwacha for chosen FAZ events. Changes take effect instantly inside the catalog.
                </p>
              </div>

              {opsFeedback && (
                <div className="rounded-lg bg-emerald-950/40 p-3.5 border border-emerald-800 text-xs text-emerald-300 font-mono">
                  {opsFeedback}
                </div>
              )}

              <form onSubmit={handleApplyPricing} className="space-y-4 font-mono text-xs">
                <div>
                  <label htmlFor="select-ops-match" className="block text-xs font-semibold text-slate-400 font-mono mb-1.5 uppercase">
                    Choose Fixture to Configure
                  </label>
                  <select
                    id="select-ops-match"
                    value={selectedMatchForEdit}
                    onChange={(e) => handleMatchSelectChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    {matches.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.homeTeam} vs {m.awayTeam} ({m.venue})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="input-price-vip" className="block text-[11px] font-bold text-slate-400 mb-1">
                      ★ VIP Standing (ZMW)
                    </label>
                    <input
                      id="input-price-vip"
                      type="number"
                      value={pricingVIP}
                      onChange={(e) => setPricingVIP(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-white text-center focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="input-price-west" className="block text-[11px] font-bold text-slate-400 mb-1">
                      West Wing Stand (ZMW)
                    </label>
                    <input
                      id="input-price-west"
                      type="number"
                      value={pricingWest}
                      onChange={(e) => setPricingWest(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-white text-center focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="input-price-east" className="block text-[11px] font-bold text-slate-400 mb-1">
                      East Wing Stand (ZMW)
                    </label>
                    <input
                      id="input-price-east"
                      type="number"
                      value={pricingEast}
                      onChange={(e) => setPricingEast(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-white text-center focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="input-price-north-south" className="block text-[11px] font-bold text-slate-400 mb-1">
                      General Goals (ZMW)
                    </label>
                    <input
                      id="input-price-north-south"
                      type="number"
                      value={pricingNorthSouth}
                      onChange={(e) => setPricingNorthSouth(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-white text-center focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  id="btn-ops-save-prices"
                  type="submit"
                  className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 py-2.5 text-center text-xs font-bold text-white transition-all uppercase tracking-wider cursor-pointer"
                >
                  Apply Base Tariff Changes
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Register New football Fixture card */}
          <div className="rounded-xl border border-slate-900 bg-slate-950 p-6 lg:col-span-7 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <PlusCircle className="h-4.5 w-4.5 text-amber-500" />
                <span>Register New Scheduled Match Fixture</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Establish new events at Levy Mwanawasa Stadium, Edwin Imboela, National Heroes, etc. Instantly opens booking lines!
              </p>
            </div>

            <form onSubmit={handleCreateFixture} className="grid sm:grid-cols-2 gap-4 text-xs font-mono" id="form-register-new-match">
              <div>
                <label htmlFor="input-home-squad" className="block text-slate-400 mb-1">Home Squad *</label>
                <input
                  id="input-home-squad"
                  type="text"
                  required
                  placeholder="e.g. Zambia Women"
                  value={newHomeTeam}
                  onChange={(e) => setNewHomeTeam(e.target.value)}
                  className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="input-away-squad" className="block text-slate-400 mb-1">Away Squad *</label>
                <input
                  id="input-away-squad"
                  type="text"
                  required
                  placeholder="e.g. South Africa"
                  value={newAwayTeam}
                  onChange={(e) => setNewAwayTeam(e.target.value)}
                  className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="input-match-venue" className="block text-slate-400 mb-1">Venue Stadium</label>
                <select
                  id="input-match-venue"
                  className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-white focus:outline-none"
                  value={newVenue}
                  onChange={(e) => {
                    setNewVenue(e.target.value);
                    if (e.target.value.includes('Mwanawasa')) setNewCity('Ndola');
                    else if (e.target.value.includes('Heroes')) setNewCity('Lusaka');
                    else if (e.target.value.includes('Davies')) setNewCity('Kitwe');
                    else setNewCity('Lusaka');
                  }}
                >
                  <option value="Levy Mwanawasa Stadium">Levy Mwanawasa Stadium</option>
                  <option value="National Heroes Stadium">National Heroes Stadium</option>
                  <option value="Arthur Davies Stadium">Arthur Davies Stadium</option>
                  <option value="Edwin Imboela Stadium">Edwin Imboela Stadium</option>
                </select>
              </div>

              <div>
                <label htmlFor="input-match-city" className="block text-slate-400 mb-1">Host City</label>
                <input
                  id="input-match-city"
                  type="text"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="w-full rounded bg-slate-900 border border-slate-850 px-3 py-2 text-white font-bold opacity-80"
                  readOnly
                />
              </div>

              <div>
                <label htmlFor="input-match-date" className="block text-slate-400 mb-1">Kickoff Date</label>
                <input
                  id="input-match-date"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-zinc-300 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="input-match-time" className="block text-slate-400 mb-1">Kickoff Time (Local CAT)</label>
                <input
                  id="input-match-time"
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="e.g. 15:30"
                  className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="input-match-tournament" className="block text-slate-400 mb-1">Tournament / Category Cup</label>
                <input
                  id="input-match-tournament"
                  type="text"
                  value={newTournament}
                  onChange={(e) => setNewTournament(e.target.value)}
                  placeholder="e.g. Cosafa Cup - Semi Finals"
                  className="w-full rounded bg-slate-900 border border-slate-800 px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-400 mb-1.5">Fixture Class Type</label>
                <div className="flex gap-4">
                  <label htmlFor="radio-type-league" className="flex items-center gap-1.5 text-slate-350 cursor-pointer">
                    <input
                      id="radio-type-league"
                      type="radio"
                      name="ops-class"
                      checked={newType === 'superleague'}
                      onChange={() => setNewType('superleague')}
                      className="accent-emerald-500"
                    />
                    <span>MTN Zambian Super League (Standard prices)</span>
                  </label>
                  <label htmlFor="radio-type-nat" className="flex items-center gap-1.5 text-slate-350 cursor-pointer">
                    <input
                      id="radio-type-nat"
                      type="radio"
                      name="ops-class"
                      checked={newType === 'national'}
                      onChange={() => setNewType('national')}
                      className="accent-emerald-500"
                    />
                    <span>Chipolopolo National Team (VIP weighted premium prices)</span>
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  id="btn-confirm-ops-fixture"
                  type="submit"
                  className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 py-3 text-center text-xs font-bold text-white transition-all uppercase tracking-wider cursor-pointer"
                >
                  Register Match Fixture & Activate Bookings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
