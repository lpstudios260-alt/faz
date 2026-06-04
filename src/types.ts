/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeLogo?: string;
  awayLogo?: string;
  date: string;
  time: string;
  venue: string;
  hostCity: string;
  tournament: string;
  ticketPrices: {
    VIP: number;
    West: number; // Main Grandstand
    East: number; // General East
    NorthSouth: number; // General North/South
  };
  capacity: {
    VIP: { total: number; booked: number };
    West: { total: number; booked: number };
    East: { total: number; booked: number };
    NorthSouth: { total: number; booked: number };
  };
  type: 'national' | 'superleague';
  isPopular?: boolean;
}

export interface Ticket {
  id: string;
  matchId: string;
  matchTitle: string;
  type: 'national' | 'superleague';
  venue: string;
  hostCity: string;
  date: string;
  time: string;
  seatCode: string; // e.g., VIP-A12, EAST-B04
  category: 'VIP' | 'West' | 'East' | 'NorthSouth';
  price: number;
  purchaserName: string;
  purchaserPhone: string;
  paymentMethod: 'MTN Mobile Money' | 'Airtel Money' | 'ZANACO' | 'Card';
  paymentReference: string;
  purchaseDate: string;
  scanned: boolean;
  scannedAt?: string;
}

export interface BookingState {
  match: Match | null;
  category: 'VIP' | 'West' | 'East' | 'NorthSouth' | null;
  seats: string[];
  purchaserName: string;
  purchaserPhone: string;
  paymentProvider: 'mtn' | 'airtel' | 'zanaco' | 'card';
}

export interface UserState {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'fan' | 'staff';
  staffId?: string;
  clubPreference?: string;
}

