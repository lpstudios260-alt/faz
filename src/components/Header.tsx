/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Ticket, ShieldCheck, ShoppingBag, Globe, CalendarRange, Flame, User, LogOut, LogIn } from 'lucide-react';
import { UserState } from '../types';

interface HeaderProps {
  currentView: 'fixtures' | 'booking' | 'wallet' | 'admin';
  setView: (view: 'fixtures' | 'booking' | 'wallet' | 'admin') => void;
  ticketCount: number;
  user: UserState | null;
  onSignOut: () => void;
  onSignIn: () => void;
}

export default function Header({ 
  currentView, 
  setView, 
  ticketCount, 
  user, 
  onSignOut, 
  onSignIn 
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-900 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 md:px-8">
        {/* FAZ branding badge */}
        <div 
          onClick={() => setView('fixtures')} 
          className="flex cursor-pointer items-center gap-3 transition-opacity hover:opacity-90"
          id="navbar-brand-container"
        >
          {/* Logo representation */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-bold text-white shadow-lg shadow-emerald-900/40">
            <span className="text-xl">🇿🇲</span>
            <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-black text-slate-950">
              F
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-500">FAZ Ticketing</span>
              <div className="flex items-center gap-0.5 rounded-full bg-emerald-950 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400 border border-emerald-800">
                <Flame className="h-2.5 w-2.5 text-amber-500 animate-pulse" />
                <span>CHIPOLOPOLO LIVE</span>
              </div>
            </div>
            <h1 className="text-sm font-bold tracking-tight text-white md:text-base">
              FOOTBALL ASSOCIATION OF ZAMBIA
            </h1>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden items-center gap-1 md:flex" id="desktop-nav-menu">
          <button
            id="nav-btn-fixtures"
            onClick={() => setView('fixtures')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              currentView === 'fixtures' || currentView === 'booking'
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <CalendarRange className="h-4 w-4" />
            <span>Fixtures & Purchase</span>
          </button>

          <button
            id="nav-btn-wallet"
            onClick={() => setView('wallet')}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              currentView === 'wallet'
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>My Ticket Wallet</span>
            {ticketCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-slate-950 ring-2 ring-slate-950">
                {ticketCount}
              </span>
            )}
          </button>

          <button
            id="nav-btn-admin"
            onClick={() => setView('admin')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              currentView === 'admin'
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Gate Validator</span>
          </button>
        </nav>

        {/* Quick controls for mobile/smaller layouts */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2 mr-1" id="user-header-profile-badge">
              <div className="hidden flex-col items-end text-right sm:flex">
                <span className="text-[11px] font-bold text-slate-200 uppercase truncate max-w-[120px]" title={user.name}>
                  {user.name}
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${user.role === 'staff' ? 'bg-amber-950/60 text-amber-500 border border-amber-900/35' : 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/40'}`}>
                  {user.role === 'staff' ? 'FAZ Official' : user.clubPreference ? user.clubPreference.split(' ')[0] + ' Fan' : 'Fan'}
                </span>
              </div>
              <button
                onClick={onSignOut}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-slate-400 transition-colors hover:bg-slate-800 hover:text-red-400"
                title="Sign Out"
                id="btn-header-signout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-505 px-3.5 py-1.5 text-xs font-bold text-white transition-all shadow-md shadow-emerald-950/20 uppercase cursor-pointer"
              id="btn-header-signin"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          <button
            onClick={() => setView('wallet')}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 transition-colors hover:bg-slate-800 md:hidden"
            title="My Tickets"
            id="mobile-wallet-trigger"
          >
            <Ticket className="h-5 w-5" />
            {ticketCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-slate-950">
                {ticketCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setView('admin')}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-amber-500 transition-colors hover:bg-slate-800 md:hidden"
            title="Gate Check-In"
            id="mobile-admin-trigger"
          >
            <ShieldCheck className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-1 text-[11px] font-mono text-slate-500 lg:flex bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
            <Globe className="h-3 w-3 text-emerald-500" />
            <span>Portal v2.6.4Z</span>
          </div>
        </div>
      </div>

      {/* Sub-header navigation on mobile/tablet */}
      <div className="flex border-t border-emerald-950 bg-slate-950 px-3/2 py-2 md:hidden justify-around text-xs">
        <button
          onClick={() => setView('fixtures')}
          className={`px-3 py-1.5 font-medium rounded ${
            currentView === 'fixtures' || currentView === 'booking' 
              ? 'text-emerald-400 bg-emerald-950/40' 
              : 'text-slate-400'
          }`}
        >
          Fixtures
        </button>
        <button
          onClick={() => setView('wallet')}
          className={`px-3 py-1.5 font-medium rounded relative ${
            currentView === 'wallet' ? 'text-emerald-400 bg-emerald-950/40' : 'text-slate-400'
          }`}
        >
          My Wallet
          {ticketCount > 0 && (
            <span className="ml-1 rounded px-1 bg-amber-500 text-xs font-bold text-slate-950">
              {ticketCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setView('admin')}
          className={`px-3 py-1.5 font-medium rounded ${
            currentView === 'admin' ? 'text-amber-500 bg-amber-500/10' : 'text-slate-400'
          }`}
        >
          Gate Validator
        </button>
      </div>
    </header>
  );
}
