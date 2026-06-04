/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Ticket } from '../types';
import { Download, Share2, Calendar, MapPin, ClipboardList, CheckCircle, Flame, Lock } from 'lucide-react';

interface TicketItemProps {
  ticket: Ticket;
  index: number;
}

export default function TicketItem({ ticket, index }: TicketItemProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const simulateDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    }, 1500);
  };

  // Generate a mock geometric QR code layout using tiny colored pixels
  const renderMockQRCode = (code: string) => {
    return (
      <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-lg bg-white p-1.5 shadow-inner" id={`qr-code-${code}`}>
        <div className="grid grid-cols-6 gap-0.5 h-full w-full">
          {/* Quick simulation of QR finder blocks */}
          <div className="col-span-2 row-span-2 bg-slate-950 border border-white"></div>
          <div className="bg-slate-900"></div>
          <div className="bg-white"></div>
          <div className="col-span-2 row-span-2 bg-slate-950 border border-white"></div>
          
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-slate-900"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>

          <div className="bg-slate-900"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-slate-900"></div>
          <div className="bg-white"></div>

          <div className="col-span-2 row-span-2 bg-slate-950 border border-white"></div>
          <div className="bg-slate-900"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white col-span-2"></div>
          
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-900"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-900"></div>
        </div>
        {/* Core center icon */}
        <div className="absolute inset-8 flex items-center justify-center rounded bg-emerald-600 border border-white text-[8px] font-black text-white">
          FAZ
        </div>
      </div>
    );
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-xl" id={`ticket-card-${ticket.id}`}>
      {/* Decorative Top Zambia Flag strip */}
      <div className="flex h-1.5 w-full">
        <div className="w-1/4 bg-emerald-500"></div>
        <div className="w-1/12 bg-red-600"></div>
        <div className="w-1/12 bg-black"></div>
        <div className="w-1/12 bg-amber-500"></div>
        <div className="w-[50%] bg-emerald-500"></div>
      </div>

      <div className="p-5 md:p-6 space-y-6">
        {/* Header summary info */}
        <div className="flex items-center justify-between border-b border-slate-900 pb-4">
          <div>
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">
              OFFICIAL FAZ E-TICKET
            </span>
            <h4 className="text-lg font-extrabold text-white tracking-tight mt-0.5">
              {ticket.matchTitle}
            </h4>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center rounded-full bg-slate-900 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-950/40">
              {ticket.category === 'VIP' ? '★ VIP STAND' : ticket.category === 'West' ? 'WEST WING' : ticket.category === 'East' ? 'EAST WING' : 'NORTH/SOUTH'}
            </span>
          </div>
        </div>

        {/* Ticket Details with dotted cutoff simulators */}
        <div className="grid gap-6 md:grid-cols-12 relative">
          {/* Main Info Columns */}
          <div className="md:col-span-8 grid grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> DATE & TIME
              </span>
              <p className="font-bold text-slate-200">
                {ticket.date} @ {ticket.time}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> VENUE CITY
              </span>
              <p className="font-bold text-slate-200">
                {ticket.venue}, {ticket.hostCity}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500">SEAT ASSIGNMENT</span>
              <p className="font-extrabold text-amber-500 text-sm">
                Seat {ticket.seatCode}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500">HOLDER CONTACT</span>
              <p className="font-bold text-slate-200 truncate">
                {ticket.purchaserName} ({ticket.purchaserPhone})
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500">GATE REFERENCE</span>
              <p className="font-bold text-slate-350">
                GATE {ticket.category === 'VIP' ? 'A (Main)' : ticket.category === 'West' ? 'B (West Left)' : ticket.category === 'East' ? 'C (East Side)' : 'D (General Back)'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500">VERIFICATION REF</span>
              <p className="font-bold text-emerald-400">
                {ticket.id}
              </p>
            </div>
          </div>

          {/* Dotted Border Simulation */}
          <div className="hidden md:block absolute top-0 bottom-0 left-[66%] border-l-2 border-dashed border-slate-900"></div>

          {/* Right Info QR Desk */}
          <div className="md:col-span-4 flex flex-col items-center justify-center space-y-3 pt-4 border-t border-slate-900 md:border-t-0 md:pt-0">
            {renderMockQRCode(ticket.id)}
            
            <div className="text-center font-mono text-[10px] text-slate-500 uppercase tracking-widest">
              Scan barcode at gate
            </div>
          </div>
        </div>

        {/* Footer Security elements and scan statuses */}
        <div className="border-t border-slate-900 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {ticket.scanned ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-500 border border-amber-500/30">
                <CheckCircle className="h-3.5 w-3.5" /> Checked-In (Entered)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-900/45">
                <Lock className="h-3.5 w-3.5" /> Valid & Ready
              </span>
            )}

            <span className="text-xs text-slate-500 font-mono">
              Fare Paid: <strong className="text-slate-300">K{ticket.price} ZMW</strong>
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={simulateDownload}
              disabled={downloading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition-all shadow-md shadow-emerald-950/30"
              id={`btn-download-${ticket.id}`}
            >
              {downloading ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>Generating PDF...</span>
                </>
              ) : downloadSuccess ? (
                <span>✓ Saved to Device</span>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF Ticket</span>
                </>
              )}
            </button>
            
            <button
              onClick={() => alert(`Share Reference: ${ticket.id} \nPass code securely to partners.`)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-400 hover:text-white transition-all"
              title="Share Ticket"
              id={`btn-share-${ticket.id}`}
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 border-t border-slate-900 px-5 py-3 text-[11px] text-slate-500 leading-relaxed font-mono flex items-start gap-1.5">
        <ClipboardList className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <span>
          <strong>Stadium Entry Rules:</strong> Official gates open 4 hours before kickoff. No glass bottles, metallic sprays or heavy baggage. Ensure screen brightness is set to 100% when presenting this code at the electronic scanner turnstiles.
        </span>
      </div>
    </div>
  );
}
