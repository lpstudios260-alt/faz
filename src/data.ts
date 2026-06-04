/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Match } from './types';

export const ZAMBIAN_MATCHES: Match[] = [
  {
    id: 'match-1',
    homeTeam: 'Zambia',
    awayTeam: 'Ivory Coast',
    date: '2026-06-18',
    time: '18:00',
    venue: 'Levy Mwanawasa Stadium',
    hostCity: 'Ndola',
    tournament: 'AFCON 2027 Qualifiers - Group Stage',
    type: 'national',
    isPopular: true,
    ticketPrices: {
      VIP: 750,
      West: 250,
      East: 100,
      NorthSouth: 50
    },
    capacity: {
      VIP: { total: 500, booked: 412 },
      West: { total: 5000, booked: 3200 },
      East: { total: 15000, booked: 9800 },
      NorthSouth: { total: 20000, booked: 11200 }
    }
  },
  {
    id: 'match-2',
    homeTeam: 'Zambia',
    awayTeam: 'Morocco',
    date: '2026-07-05',
    time: '15:00',
    venue: 'National Heroes Stadium',
    hostCity: 'Lusaka',
    tournament: 'FIFA World Cup 2026 Qualifiers',
    type: 'national',
    isPopular: true,
    ticketPrices: {
      VIP: 1000,
      West: 300,
      East: 120,
      NorthSouth: 60
    },
    capacity: {
      VIP: { total: 800, booked: 620 },
      West: { total: 10000, booked: 7500 },
      East: { total: 20000, booked: 14200 },
      NorthSouth: { total: 25000, booked: 19500 }
    }
  },
  {
    id: 'match-3',
    homeTeam: 'ZESCO United',
    awayTeam: 'Nkana FC',
    date: '2026-06-13',
    time: '15:00',
    venue: 'Levy Mwanawasa Stadium',
    hostCity: 'Ndola',
    tournament: 'MTN Zambian Super League - Week 30',
    type: 'superleague',
    isPopular: false,
    ticketPrices: {
      VIP: 250,
      West: 100,
      East: 50,
      NorthSouth: 20
    },
    capacity: {
      VIP: { total: 300, booked: 80 },
      West: { total: 3500, booked: 1100 },
      East: { total: 10000, booked: 2300 },
      NorthSouth: { total: 12000, booked: 4100 }
    }
  },
  {
    id: 'match-4',
    homeTeam: 'Power Dynamos',
    awayTeam: 'Red Arrows',
    date: '2026-06-21',
    time: '15:30',
    venue: 'Arthur Davies Stadium',
    hostCity: 'Kitwe',
    tournament: 'MTN Zambian Super League - Week 31',
    type: 'superleague',
    isPopular: false,
    ticketPrices: {
      VIP: 200,
      West: 80,
      East: 40,
      NorthSouth: 20
    },
    capacity: {
      VIP: { total: 200, booked: 145 },
      West: { total: 2000, booked: 980 },
      East: { total: 5000, booked: 2100 },
      NorthSouth: { total: 8000, booked: 4120 }
    }
  },
  {
    id: 'match-5',
    homeTeam: 'Green Buffaloes',
    awayTeam: 'Zanaco FC',
    date: '2026-06-28',
    time: '15:00',
    venue: 'Edwin Imboela Stadium',
    hostCity: 'Lusaka',
    tournament: 'MTN Zambian Super League - Week 32',
    type: 'superleague',
    isPopular: false,
    ticketPrices: {
      VIP: 150,
      West: 60,
      East: 30,
      NorthSouth: 15
    },
    capacity: {
      VIP: { total: 150, booked: 40 },
      West: { total: 1500, booked: 420 },
      East: { total: 4000, booked: 1120 },
      NorthSouth: { total: 5000, booked: 1800 }
    }
  }
];

export const STAND_LABELS = {
  VIP: { name: 'VIP Grandstand', desc: 'Premium luxury viewing with lounge access' },
  West: { name: 'West Wing (Main Grandstand)', desc: 'Shaded seating behind player benches' },
  East: { name: 'East Wing (General)', desc: 'Opposite side, great atmosphere' },
  NorthSouth: { name: 'North & South Wings (General Wings)', desc: 'Lively atmosphere behind headers/goals' }
};

export const PAYMENT_METHODS = [
  { id: 'mtn', name: 'MTN Mobile Money', icon: '⚡', placeholder: '096 / 076 xxx xxxx', feeRate: 0.01 },
  { id: 'airtel', name: 'Airtel Money', icon: '🔴', placeholder: '097 / 077 xxx xxxx', feeRate: 0.01 },
  { id: 'zanaco', name: 'ZANACO Bill Pay', icon: '🏦', placeholder: 'Bank Account or Phone', feeRate: 0.00 },
  { id: 'card', name: 'Zambian Card payment', icon: '💳', placeholder: 'Cardholder Number', feeRate: 0.025 }
];
