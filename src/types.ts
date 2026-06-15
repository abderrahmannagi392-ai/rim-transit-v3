/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Amenity {
  id: string;
  name: string;
  icon: string;
}

export interface Trip {
  id: string;
  operator: string;
  operatorLogo: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  fromCity: string;
  toCity: string;
  price: number;
  vip: boolean;
  amenities: Amenity[];
  type: 'direct' | 'fast' | 'scenic';
  stops?: string[];
  baggageLimit: string;
  image: string;
  availableSeatsCount: number;
}

export interface Traveler {
  fullName: string;
  nationalId: string;
  phoneNumber: string;
  gender: 'male' | 'female';
}

export interface Booking {
  id: string;
  trip: Trip;
  travelDate: string;
  travelers: Traveler[];
  selectedSeats: string[];
  totalPrice: number;
  status: 'confirmed' | 'pending' | 'cancelled';
  paymentMethod: string;
  invoiceNumber: string;
  qrcode: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'alert';
}

export interface SupportMessage {
  id: string;
  sender: 'user' | 'support';
  text: string;
  timestamp: string;
}
