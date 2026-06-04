/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Match } from '../types';
import { STAND_LABELS } from '../data';
import { Award, Armchair, AlertCircle, ArrowLeft } from 'lucide-react';

interface StadiumSelectorProps {
  match: Match;
  selectedCategory: 'VIP' | 'West' | 'East' | 'NorthSouth' | null;
  selectedSeats: string[];
  onSelectCategory: (category: 'VIP' | 'West' | 'East' | 'NorthSouth' | null) => void;
  onToggleSeat: (seat: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function StadiumSelector({
  match,
  selectedCategory,
  selectedSeats,
  onSelectCategory,
  onToggleSeat,
  onBack,
  onNext,
}: StadiumSelectorProps) {
  // Generate mock seat layouts for each section
  const getSeatsForCategory = (cat: 'VIP' | 'West' | 'East' | 'NorthSouth') => {
    const rows = cat === 'VIP' ? ['A', 'B', 'C'] : cat === 'West' ? ['D', 'E', 'F', 'G'] : ['H', 'J', 'K', 'L', 'M'];
    const colsCount = cat === 'VIP' ? 8 : cat === 'West' ? 12 : 16;
    
    const seats: { code: string; isBooked: boolean }[] = [];
    rows.forEach((row, rIdx) => {
      for (let i = 1; i <= colsCount; i++) {
        const code = `${cat}-${row}${i}`;
        // Deterministic mock booked seats based on hash
        const isBooked = (row.charCodeAt(0) * i + rIdx * 5) % 3 === 0;
        seats.push({ code, isBooked });
      }
    });
    return seats;
  };

  const getStandColor = (cat: 'VIP' | 'West' | 'East' | 'NorthSouth') => {
    if (selectedCategory === cat) return 'stroke-amber-500 fill-amber-500/25';
    switch (cat) {
      case 'VIP': return 'stroke-emerald-400 fill-emerald-950/40 hover:fill-emerald-900/40';
      case 'West': return 'stroke-teal-400 fill-teal-950/40 hover:fill-teal-900/40';
      case 'East': return 'stroke-orange-400 fill-orange-950/40 hover:fill-orange-900/40';
      case 'NorthSouth': return 'stroke-sky-400 fill-sky-950/40 hover:fill-sky-900/40';
    }
  };

  const currentSeats = selectedCategory ? getSeatsForCategory(selectedCategory) : [];

  return (
    <div className="space-y-6">
      {/* Back to listings bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800"
          id="btn-back-to-fixtures"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Match Fixtures</span>
        </button>
        <span className="text-xs text-slate-500 font-mono">STEP 1: SELECT SEATS</span>
      </div>

      {/* Match Context Banner */}
      <div className="rounded-xl border border-emerald-900/50 bg-gradient-to-r from-emerald-950/60 to-slate-950 p-5 shadow-lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center rounded bg-emerald-950 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-800">
                {match.tournament}
              </span>
              {match.type === 'national' && (
                <span className="inline-flex items-center rounded bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-500 border border-amber-500/20">
                  🇿🇲 National Team Match
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-white md:text-2xl">
              {match.homeTeam} vs {match.awayTeam}
            </h2>
            <p className="mt-1 text-xs text-slate-400 font-mono">
              🏟️ {match.venue} • {match.hostCity}, Zambia • 📅 {match.date} @ {match.time}
            </p>
          </div>
          <div className="flex flex-col items-end border-t border-slate-900 pt-3 sm:border-0 sm:pt-0">
            <span className="text-xs text-slate-500 font-mono">Ticket tier limits:</span>
            <span className="text-sm font-bold text-amber-500 font-mono">K{match.ticketPrices.NorthSouth} - K{match.ticketPrices.VIP} ZMW</span>
          </div>
        </div>
      </div>

      {/* Main Stadium Sector & Seat Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Side: Interative Stadium Layout Map */}
        <div className="rounded-xl border border-slate-850 bg-slate-950 p-4 md:p-6 lg:col-span-5 flex flex-col items-center justify-center">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 text-center">
            Stadium Stands Map
          </h3>
          
          {/* Interactive SVG Football Stadium */}
          <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center bg-slate-900/40 rounded-full p-4 border border-slate-900">
            {/* Field representation */}
            <div className="absolute inset-16 rounded-xl border-2 border-emerald-800/60 bg-emerald-950/20 flex items-center justify-center overflow-hidden">
              <div className="w-full h-[1px] bg-emerald-800/60 absolute top-1/2"></div>
              <div className="w-14 h-14 rounded-full border-2 border-emerald-800/60 absolute"></div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-700 uppercase select-none">PITCH</span>
            </div>

            <svg viewBox="0 0 400 400" className="w-full h-full transform rotate-45 select-none" id="stadium-interactive-svg">
              {/* North Stand */}
              <path
                id="svg-stand-north"
                d="M 50,50 A 212,212 0 0,1 350,50 L 300,100 A 141,141 0 0,0 100,100 Z"
                className={`transition-all duration-300 cursor-pointer stroke-2 ${getStandColor('NorthSouth')}`}
                onClick={() => onSelectCategory('NorthSouth')}
              />
              
              {/* East Stand */}
              <path
                id="svg-stand-east"
                d="M 350,50 A 212,212 0 0,1 350,350 L 300,300 A 141,141 0 0,0 300,100 Z"
                className={`transition-all duration-300 cursor-pointer stroke-2 ${getStandColor('East')}`}
                onClick={() => onSelectCategory('East')}
              />

              {/* South Stand */}
              <path
                id="svg-stand-south"
                d="M 350,350 A 212,212 0 0,1 50,350 L 100,300 A 141,141 0 0,0 300,300 Z"
                className={`transition-all duration-300 cursor-pointer stroke-2 ${getStandColor('NorthSouth')}`}
                onClick={() => onSelectCategory('NorthSouth')}
              />

              {/* West Stand / VIP */}
              <path
                id="svg-stand-west"
                d="M 50,350 A 212,212 0 0,1 50,50 L 100,100 A 141,141 0 0,0 100,300 Z"
                className={`transition-all duration-300 cursor-pointer stroke-2 ${getStandColor('West')}`}
                onClick={() => onSelectCategory('West')}
              />
              
              {/* VIP Block - Inner West */}
              <path
                id="svg-stand-vip"
                d="M 90,260 A 100,100 0 0,1 90,140 L 125,140 A 60,60 0 0,0 125,260 Z"
                className={`transition-all duration-300 cursor-pointer stroke-2 ${getStandColor('VIP')}`}
                onClick={() => onSelectCategory('VIP')}
              />
            </svg>

            {/* Stands Compass Labels */}
            <div className="absolute top-2 text-[10px] font-mono font-medium text-slate-500">NORTH WING</div>
            <div className="absolute right-2 text-[10px] font-mono font-medium text-slate-500 select-none">EAST WING</div>
            <div className="absolute bottom-2 text-[10px] font-mono font-medium text-slate-500 select-none">SOUTH WING</div>
            <div className="absolute left-2 text-[10px] font-mono font-medium text-slate-500 select-none">WEST WING</div>
          </div>

          <div className="mt-6 w-full space-y-2.5">
            <span className="text-xs text-slate-400 font-medium">Select Stand/Tier Below:</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(['VIP', 'West', 'East', 'NorthSouth'] as const).map((cat) => (
                <button
                  id={`btn-tier-${cat}`}
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-all ${
                    selectedCategory === cat
                      ? 'border-amber-500 bg-amber-500/10 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    {cat === 'VIP' ? <Award className="h-3.5 w-3.5 text-amber-500" /> : <Armchair className="h-3.5 w-3.5 text-slate-400" />}
                    <span>{STAND_LABELS[cat].name.split(' (')[0]}</span>
                  </div>
                  <span className="mt-1 font-mono text-xs font-bold text-emerald-400">
                    K{match.ticketPrices[cat]} ZMW
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Seat Grid or Call to Action */}
        <div className="rounded-xl border border-slate-850 bg-slate-950 p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            {selectedCategory ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-base font-bold text-white">
                      {STAND_LABELS[selectedCategory].name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {STAND_LABELS[selectedCategory].desc}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 font-mono">Price per Seat:</span>
                    <div className="text-lg font-black text-emerald-400 font-mono">
                      K{match.ticketPrices[selectedCategory]} ZMW
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 text-xs font-mono py-1">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span className="h-3 w-3 rounded-sm bg-slate-850 border border-slate-700 inline-block"></span>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span className="h-3 w-3 rounded-sm bg-amber-500 inline-block"></span>
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span className="h-3 w-3 rounded-sm bg-rose-950/50 border border-rose-900 inline-block"></span>
                    <span>Unavailable</span>
                  </div>
                </div>

                {/* Scrollable Seats Box */}
                <div className="rounded-lg border border-slate-900 bg-slate-950/60 p-4 min-h-[160px] max-h-[280px] overflow-y-auto">
                  <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10" id="seat-selection-grid">
                    {currentSeats.map((seat) => {
                      const isSelected = selectedSeats.includes(seat.code);
                      return (
                        <button
                          key={seat.code}
                          disabled={seat.isBooked}
                          onClick={() => onToggleSeat(seat.code)}
                          className={`flex items-center justify-center rounded py-1.5 text-[10px] font-mono font-bold border transition-all ${
                            seat.isBooked
                              ? 'bg-rose-950/30 border-rose-950/60 text-rose-800 cursor-not-allowed'
                              : isSelected
                              ? 'bg-amber-500 border-amber-600 text-slate-950 shadow-md shadow-amber-500/20'
                              : 'bg-slate-900 border-slate-820 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                          }`}
                          title={seat.isBooked ? `Seat ${seat.code} is Booked` : `Seat ${seat.code}`}
                          id={`seat-${seat.code}`}
                        >
                          {seat.code.split('-')[1]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400 space-y-4">
                <div className="rounded-full bg-slate-900 p-4 text-emerald-400 border border-emerald-950/30">
                  <Armchair className="h-8 w-8 animate-pulse text-amber-500" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-200">Please select a Stand Sector</h4>
                  <p className="mt-1 max-w-sm text-xs text-slate-500 leading-relaxed">
                    Click any stand on the stadium map model or select from the options to choose seat blocks and pricing.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-slate-900 pt-5 flex items-center justify-between">
            {/* Ticket Counter */}
            <div className="text-left">
              <span className="text-xs text-slate-500 font-mono">SELECTED SEATS:</span>
              <div className="font-bold text-slate-200 flex flex-wrap gap-1 mt-1 max-w-[280px]">
                {selectedSeats.length > 0 ? (
                  selectedSeats.map((s) => (
                    <span key={s} className="bg-slate-900 text-amber-500 px-1.5 py-0.5 rounded text-[10px] border border-slate-800 font-mono">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">No seats selected yet</span>
                )}
              </div>
            </div>

            {/* Total price calculation */}
            <div className="text-right">
              <span className="text-xs text-slate-500 font-mono">SUBTOTAL:</span>
              <div className="text-2xl font-black text-amber-500 font-mono">
                K{selectedCategory && selectedSeats.length > 0
                  ? selectedSeats.length * match.ticketPrices[selectedCategory]
                  : 0}{' '}
                <span className="text-xs font-semibold text-slate-400">ZMW</span>
              </div>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            id="btn-checkout-proceed"
            disabled={selectedSeats.length === 0}
            onClick={onNext}
            className={`mt-4 w-full rounded-xl py-3 text-center text-sm font-bold tracking-wide transition-all ${
              selectedSeats.length > 0
                ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/30 cursor-pointer'
                : 'bg-slate-900 text-slate-500 border border-slate-850 cursor-not-allowed'
            }`}
          >
            {selectedSeats.length > 0
              ? `Proceed with (${selectedSeats.length}) Seats`
              : 'Please Select 1 or More Seats'}
          </button>
        </div>
      </div>
    </div>
  );
}
