/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StadiumSelector from './components/StadiumSelector';
import PaymentForm from './components/PaymentForm';
import TicketItem from './components/TicketItem';
import AdminPanel from './components/AdminPanel';
import AuthScreen from './components/AuthScreen';
import { ZAMBIAN_MATCHES, STAND_LABELS } from './data';
import { Match, Ticket, BookingState, UserState } from './types';
import { Ticket as TicketIcon, Calendar, Trophy, MapPin, Heart, ShoppingBag, Eye, Award, Lock, LogIn, Sparkles, ShieldAlert } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'fixtures' | 'booking' | 'wallet' | 'admin' | 'auth'>('fixtures');
  const [matches, setMatches] = useState<Match[]>(ZAMBIAN_MATCHES);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'national' | 'superleague'>('all');
  const [currentUser, setCurrentUser] = useState<UserState | null>(null);
  const [authRedirectView, setAuthRedirectView] = useState<'fixtures' | 'booking' | 'wallet' | 'admin' | 'auth' | null>(null);

  // Booking details flow
  const [booking, setBooking] = useState<BookingState>({
    match: null,
    category: null,
    seats: [],
    purchaserName: '',
    purchaserPhone: '',
    paymentProvider: 'mtn',
  });

  // Load user from localStorage on init
  useEffect(() => {
    const savedUser = localStorage.getItem('faz_current_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Pre-load mock tickets in localStorage if not exists so users have direct items to test and inspect
  useEffect(() => {
    const saved = localStorage.getItem('faz_tickets');
    if (saved) {
      setTickets(JSON.parse(saved));
    } else {
      // Create interesting initial tickets representing real Zambian fans so that the ticket wallet is not blank on page load!
      const initialTickets: Ticket[] = [
        {
          id: 'TICK-VIP-88A92',
          matchId: 'match-1',
          matchTitle: 'Zambia vs Ivory Coast',
          type: 'national',
          venue: 'Levy Mwanawasa Stadium',
          hostCity: 'Ndola',
          date: '2026-06-18',
          time: '18:00',
          seatCode: 'VIP-A04',
          category: 'VIP',
          price: 750,
          purchaserName: 'Bwalya Tembo',
          purchaserPhone: '0966772154',
          paymentMethod: 'MTN Mobile Money',
          paymentReference: 'TX-MTN-412351',
          purchaseDate: new Date().toISOString().split('T')[0],
          scanned: false,
        },
        {
          id: 'TICK-EST-32H04',
          matchId: 'match-3',
          matchTitle: 'ZESCO United vs Nkana FC',
          type: 'superleague',
          venue: 'Levy Mwanawasa Stadium',
          hostCity: 'Ndola',
          date: '2026-06-13',
          time: '15:00',
          seatCode: 'East-J12',
          category: 'East',
          price: 50,
          purchaserName: 'Chipo Phiri',
          purchaserPhone: '0977412589',
          paymentMethod: 'Airtel Money',
          paymentReference: 'TX-AIRTEL-985614',
          purchaseDate: new Date().toISOString().split('T')[0],
          scanned: true,
          scannedAt: '10:25:01Z 2026-06-04',
        }
      ];
      setTickets(initialTickets);
      localStorage.setItem('faz_tickets', JSON.stringify(initialTickets));
    }
  }, []);

  const saveTickets = (newTickets: Ticket[]) => {
    setTickets(newTickets);
    localStorage.setItem('faz_tickets', JSON.stringify(newTickets));
  };

  const handleLoginSuccess = (user: UserState) => {
    setCurrentUser(user);
    localStorage.setItem('faz_current_user', JSON.stringify(user));
    // Redirect back to context view or home
    if (authRedirectView) {
      setView(authRedirectView);
      setAuthRedirectView(null);
    } else {
      setView('fixtures');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('faz_current_user');
    setView('fixtures');
  };

  // Launch a new ticket booking flow
  const handleStartBooking = (match: Match) => {
    setBooking({
      match,
      category: null,
      seats: [],
      purchaserName: '',
      purchaserPhone: '',
      paymentProvider: 'mtn',
    });
    setView('booking');
  };

  const handleSelectCategory = (category: 'VIP' | 'West' | 'East' | 'NorthSouth' | null) => {
    setBooking((prev) => ({
      ...prev,
      category,
      seats: [], // clear seats when category shifts
    }));
  };

  const handleToggleSeat = (seatCode: string) => {
    setBooking((prev) => {
      const seats = prev.seats.includes(seatCode)
        ? prev.seats.filter((s) => s !== seatCode)
        : [...prev.seats, seatCode];
      return { ...prev, seats };
    });
  };

  // Process checkout step
  const handleProceedToPayment = () => {
    if (!booking.match || !booking.category || booking.seats.length === 0) return;
    setView('booking'); // keeps inside the checkout wrapper state, but progress stage index
  };

  // Complete Payment Successfully
  const handlePaymentSuccess = (
    purchaserName: string,
    purchaserPhone: string,
    paymentMethodName: string,
    referenceCode: string
  ) => {
    if (!booking.match || !booking.category || booking.seats.length === 0) return;

    // Create a new Ticket item for each seat purchased
    const newGeneratedTickets: Ticket[] = booking.seats.map((seatCode) => {
      const ticketId = `TICK-${booking.category?.substring(0, 3).toUpperCase()}-${Math.floor(
        10000 + Math.random() * 90000
      )}`;

      return {
        id: ticketId,
        matchId: booking.match!.id,
        matchTitle: `${booking.match!.homeTeam} vs ${booking.match!.awayTeam}`,
        type: booking.match!.type,
        venue: booking.match!.venue,
        hostCity: booking.match!.hostCity,
        date: booking.match!.date,
        time: booking.match!.time,
        seatCode,
        category: booking.category!,
        price: booking.match!.ticketPrices[booking.category!],
        purchaserName,
        purchaserPhone,
        paymentMethod: paymentMethodName as any,
        paymentReference: referenceCode,
        purchaseDate: new Date().toISOString().split('T')[0],
        scanned: false,
      };
    });

    const updatedTickets = [...newGeneratedTickets, ...tickets];
    saveTickets(updatedTickets);

    // Update match seating capacities to simulate real-time stadium booking changes
    const updatedMatches = matches.map((m) => {
      if (m.id === booking.match!.id) {
        const cat = booking.category!;
        return {
          ...m,
          capacity: {
            ...m.capacity,
            [cat]: {
              ...m.capacity[cat],
              booked: m.capacity[cat].booked + booking.seats.length,
            },
          },
        };
      }
      return m;
    });
    setMatches(updatedMatches);

    // Clear flow & redirect to wallet
    setBooking({
      match: null,
      category: null,
      seats: [],
      purchaserName: '',
      purchaserPhone: '',
      paymentProvider: 'mtn',
    });
    setView('wallet');
  };

  // Admin Verification check-in controller
  const handleVerifyTicket = (ticketId: string) => {
    const updated = tickets.map((t) => {
      if (t.id === ticketId) {
        return {
          ...t,
          scanned: true,
          scannedAt: `${new Date().toLocaleTimeString()} ${new Date().toISOString().split('T')[0]}`,
        };
      }
      return t;
    });
    saveTickets(updated);
  };

  const handleClearTickets = () => {
    if (window.confirm('Are you sure you want to reset stadium gate access logs and clear simulation tickets?')) {
      localStorage.removeItem('faz_tickets');
      setTickets([]);
    }
  };

  // Filter listings
  const filteredMatches = matches.filter((m) => {
    if (filterType === 'all') return true;
    return m.type === filterType;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Header component with Tab Routing */}
      <Header 
        currentView={view} 
        setView={setView} 
        ticketCount={tickets.length}
        user={currentUser}
        onSignOut={handleLogout}
        onSignIn={() => {
          setAuthRedirectView(view);
          setView('auth');
        }}
      />

      {/* Main body viewport */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 md:px-8">
        
        {/* VIEW 1: MATCH FIXTURES LIST */}
        {view === 'fixtures' && (
          <div className="space-y-8" id="fixtures-view-container">
            {/* National Team "Chipolopolo" Hero Promo banner */}
            <div className="relative overflow-hidden rounded-2xl border border-emerald-900 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="space-y-4 md:max-w-lg">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950 border border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>MTN Zambia Football Summit</span>
                </div>
                <h2 className="text-2xl font-black md:text-4xl text-white tracking-tight leading-none uppercase">
                  Secure Your Seat for <span className="text-amber-500">Chipolopolo</span> Matches!
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed font-sans">
                  The Football Association of Zambia (FAZ) invites all copper football fans to book official secure barcoded tickets to avoid gate hassles. Secure verification codes are dispatched instantly.
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-mono pt-1 text-slate-400">
                  <div className="flex items-center gap-1">🛡️ Fully Encrypted</div>
                  <div className="flex items-center gap-1">⚡ Instant MoMo Clearing</div>
                  <div className="flex items-center gap-1">🎫 Automated Gate Verification</div>
                </div>
              </div>

              {/* Decorative design graphic detailing Zambia colors */}
              <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-slate-900/40 border border-slate-900 w-full md:w-auto relative overflow-hidden select-none">
                <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-amber-500/10 blur-xl"></div>
                <div className="text-5xl mb-2 text-center animate-bounce-slow">🇿🇲</div>
                <div className="text-center font-mono text-[10px] font-bold text-slate-500 tracking-widest uppercase">
                  Official FAZ Ticket Hub
                </div>
                <div className="mt-2 text-xs font-bold text-emerald-400">National Pride & Passion</div>
              </div>
            </div>

            {/* Filter Tabs Menu bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
              <div>
                <h3 className="text-lg font-black tracking-tight text-white uppercase">
                  Available Match Tickets
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Filter by International qualifiers and domestic MTN Zambian Super League.
                </p>
              </div>

              <div className="flex rounded-lg bg-slate-900 p-1 border border-slate-850" id="filter-tabs-container">
                <button
                  onClick={() => setFilterType('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    filterType === 'all'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  id="filter-tab-all"
                >
                  All Matches
                </button>
                <button
                  onClick={() => setFilterType('national')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    filterType === 'national'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  id="filter-tab-national"
                >
                  🇿🇲 National Team
                </button>
                <button
                  onClick={() => setFilterType('superleague')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    filterType === 'superleague'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  id="filter-tab-superleague"
                >
                  Super League
                </button>
              </div>
            </div>

            {/* Fixture cards grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" id="fixtures-cards-grid">
              {filteredMatches.map((match) => (
                <div
                  key={match.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-900 bg-slate-950 p-5 transition-all hover:border-emerald-900/60 hover:shadow-lg hover:shadow-emerald-950/20"
                >
                  {/* Category Tag */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">
                      <Trophy className="h-3.5 w-3.5 text-amber-500" />
                      {match.type === 'national' ? 'International' : 'Super League'}
                    </span>
                    {match.isPopular && (
                      <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-500 uppercase tracking-widest animate-pulse border border-rose-500/15">
                        Selling Fast 🔥
                      </span>
                    )}
                  </div>

                  {/* Teams Row description */}
                  <div className="space-y-2 border-b border-slate-900 pb-4">
                    <h4 className="text-lg font-extrabold text-white tracking-tight truncate group-hover:text-emerald-400 transition-colors">
                      {match.homeTeam} vs {match.awayTeam}
                    </h4>
                    
                    <div className="space-y-1.5 text-xs font-mono text-slate-400">
                      <p className="flex items-center gap-1.5 leading-none">
                        <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                        <span>📅 {match.date} @ {match.time}</span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                        <span>🏟️ {match.venue} ({match.hostCity})</span>
                      </p>
                    </div>
                  </div>

                  {/* Price & Booking details */}
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono block">STARTING FROM:</span>
                      <span className="text-base font-black text-amber-550 font-mono text-amber-500">
                        K{match.ticketPrices.NorthSouth} <span className="text-[10px] font-normal text-slate-400">ZMW</span>
                      </span>
                    </div>

                    <button
                      id={`btn-buy-${match.id}`}
                      onClick={() => handleStartBooking(match)}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition-all shadow-md shadow-emerald-950/25 uppercase tracking-wider"
                    >
                      Book Ticket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 2: BOOKING SEAT FLOW (STADIUM MODEL VIEW) */}
        {view === 'booking' && booking.match && (
          <div id="booking-flow-container">
            {booking.category && booking.seats.length > 0 && booking.purchaserName === '' ? (
              // Proceed directly to Checkout Payment view
              <PaymentForm
                match={booking.match}
                category={booking.category}
                seats={booking.seats}
                onBack={() => handleSelectCategory(booking.category)}
                onPaymentSuccess={handlePaymentSuccess}
                user={currentUser}
              />
            ) : (
              // Render standard Stadium sector / slot Selector first
              <StadiumSelector
                match={booking.match}
                selectedCategory={booking.category}
                selectedSeats={booking.seats}
                onSelectCategory={handleSelectCategory}
                onToggleSeat={handleToggleSeat}
                onBack={() => setView('fixtures')}
                onNext={handleProceedToPayment}
              />
            )}
          </div>
        )}

        {/* VIEW 3: TICKET WALLET / ACTIVE DOWNLOADS */}
        {view === 'wallet' && (
          <div className="space-y-6" id="wallet-view-container">
            <div className="border-b border-slate-900 pb-4">
              <h2 className="text-xl font-black text-white uppercase tracking-tight">
                My Ticket Wallet
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Your instant digital access passes for upcoming match days. Present barcode for scanned entrance.
              </p>
            </div>

            {tickets.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2" id="wallet-tickets-grid">
                {tickets.map((ticket, index) => (
                  <div key={ticket.id}>
                    <TicketItem ticket={ticket} index={index} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 bg-slate-950 text-center rounded-2xl border border-dashed border-slate-850 p-6">
                <div className="rounded-full bg-slate-900 p-4 mb-4 text-slate-600">
                  <TicketIcon className="h-10 w-10 text-amber-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-200">Your Wallet is Empty</h3>
                <p className="mt-1.5 max-w-sm text-xs text-slate-400 font-mono leading-relaxed">
                  Go back to Football Fixtures to select a seat stand for upcoming events and execute a mock mobile money check.
                </p>
                <button
                  id="btn-wallet-go-explore"
                  onClick={() => setView('fixtures')}
                  className="mt-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white transition-all uppercase tracking-wider"
                >
                  Explore Fixtures
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: ADMIN GATE SCANNING AND GATE OPERATORS HUB */}
        {view === 'admin' && (
          <div id="admin-view-container">
            {currentUser?.role === 'staff' ? (
              <AdminPanel
                tickets={tickets}
                matches={matches}
                onUpdateMatches={setMatches}
                onVerifyTicket={handleVerifyTicket}
                onClearTickets={handleClearTickets}
              />
            ) : (
              <div className="rounded-2xl border border-red-950 bg-red-950/5 p-6 md:p-8 space-y-6 max-w-lg mx-auto text-center" id="admin-unauthorized-block">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-950 border border-red-905 text-red-400">
                  <Lock className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-white tracking-tight uppercase">
                    FAZ Administrative Access Restrained
                  </h3>
                  <p className="text-xs text-slate-400 font-mono leading-relaxed select-none">
                    Turnstile gate verification controls and stadium fixture builders are reserved solely for authorized officials from the Football Association of Zambia.
                  </p>
                </div>

                <div className="rounded-lg bg-slate-900/80 p-4 border border-slate-850 text-left font-mono text-xs space-y-2 text-slate-400">
                  <div className="flex items-center gap-1.5 font-bold text-amber-500">
                    <ShieldAlert className="h-4 w-4" />
                    <span>Self-Service PIN Clearance Guide:</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Click the button below to authenticate. Set role as <strong>FAZ Official</strong> and enter bypass authorization code <strong>1964</strong> (Zambia's political milestone year) or choose secondary year <strong>2012</strong>.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setAuthRedirectView('admin');
                      setView('auth');
                    }}
                    className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-3 text-xs font-bold text-white transition-all uppercase tracking-wider cursor-pointer"
                    id="btn-goto-staff-auth"
                  >
                    Authenticate Duty Badge
                  </button>
                  <button
                    onClick={() => setView('fixtures')}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white py-3 text-xs font-bold transition-all uppercase cursor-pointer"
                  >
                    Exit Gate Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 5: UNIFIED AUTHENTICATION VIEWER */}
        {view === 'auth' && (
          <AuthScreen 
            onLogin={handleLoginSuccess} 
            onCancel={() => {
              setView(authRedirectView && authRedirectView !== 'auth' ? authRedirectView : 'fixtures');
              setAuthRedirectView(null);
            }} 
          />
        )}

      </main>

      {/* Styled Footer Block representing Zambia colors */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-8 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 text-center space-y-4">
          <div className="flex justify-center gap-6">
            <a href="#" className="hover:text-emerald-400 transition-colors">FAZ Rules</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">MTN Super League</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Chipolopolo TV</a>
          </div>
          <p className="font-mono text-[10px] leading-relaxed max-w-md mx-auto">
            © 2026 Football Association of Zambia (FAZ). All Rights Reserved. This e-portal provides certified secure gate passes representing official system validations for access to Levy Mwanawasa & National Heroes Stadium.
          </p>
        </div>
      </footer>
    </div>
  );
}
