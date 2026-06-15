/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Armchair, ArrowRight, UserCheck, Shield } from 'lucide-react';
import { Trip } from '../types';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

interface SeatSelectionProps {
  trip: Trip;
  passengersCount: number;
  onBack: () => void;
  onConfirmSeats: (seats: string[]) => void;
}

export default function SeatSelection({ trip, passengersCount, onBack, onConfirmSeats }: SeatSelectionProps) {
  // Real-time occupied seats from Firestore
  const [occupiedSeats, setOccupiedSeats] = useState<string[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    const docRef = doc(db, 'trip_seats', trip.id);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setOccupiedSeats(data.occupied || []);
      } else {
        setOccupiedSeats([]);
      }
    }, (err) => {
      console.error("Failed to load real-time seats from Firestore:", err);
    });

    return () => unsubscribe();
  }, [trip.id]);

  // Toggle seat selection
  const handleSeatClick = (seatId: string) => {
    if (occupiedSeats.includes(seatId)) return; // Occupied seat

    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatId));
    } else {
      if (selectedSeats.length >= passengersCount) {
        // Replace first selected seat or alert
        setSelectedSeats([...selectedSeats.slice(1), seatId]);
      } else {
        setSelectedSeats([...selectedSeats, seatId]);
      }
    }
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    onConfirmSeats(selectedSeats);
  };

  // Generate rows of seats
  // We'll simulate a typical intercity Pullman Coach: 6 rows. Each row has 4 seats (A, B on right | C, D on left)
  const rows = [1, 2, 3, 4, 5, 6];

  return (
    <div className="pb-12 bg-rim-bg/30 font-sans" dir="rtl">
      {/* App Header */}
      <header className="sticky top-0 bg-white border-b border-rim-gray shadow-xs flex items-center justify-between px-4 h-16 z-30">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-rim-bg rounded-full transition-colors">
            <ArrowRight className="w-5 h-5 text-rim-green" />
          </button>
          <div>
            <h1 className="text-sm md:text-base font-bold text-rim-green">اختيار المقاعد المفضلة</h1>
            <p className="text-[10px] md:text-sm text-on-surface-variant font-medium">
              الرحلة: {trip.operator} ({trip.fromCity} ← {trip.toCity})
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 mt-6">
        {/* Ticket requirements alert */}
        <div className="mb-6 p-4 bg-rim-green/5 rounded-2xl border border-rim-green/10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-rim-green/10 flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4 text-rim-green" />
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            مطلوب تحديد <strong className="text-rim-green">{passengersCount} مقاعد</strong> لهذه الرحلة بناءً على رغبتك. لقد حددت حالياً <span className="text-rim-gold-dark font-extrabold">{selectedSeats.length}</span> تذكرة.
          </p>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-3 gap-2 py-4 px-3 bg-white rounded-xl border border-rim-gray mb-6 text-center text-xs font-semibold">
          <div className="flex items-center justify-center gap-1.5">
            <div className="w-4 h-4 rounded-md bg-rim-gray/50"></div>
            <span className="text-on-surface-variant">متاح</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <div className="w-4 h-4 rounded-md bg-rim-gold border border-rim-gold-dark"></div>
            <span className="text-on-surface">محدد</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <div className="w-4 h-4 rounded-md bg-rim-green/30 text-rim-green opacity-40"></div>
            <span className="text-on-surface-variant">محجوز</span>
          </div>
        </div>

        {/* Bus Coach Shell visual */}
        <div className="bg-white rounded-3xl p-8 border border-rim-gray shadow-sm relative overflow-hidden max-w-sm mx-auto mb-20">
          {/* Driver Cockpit Front Banner */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-rim-gray/30 rounded-b-full flex items-center justify-center">
            <span className="text-[7px] text-on-surface-variant tracking-wider uppercase font-extrabold">مقدمة الحافلة</span>
          </div>

          {/* Steering Wheel and door simulation */}
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-rim-gray/30 mt-2">
            <div className="text-xs text-on-surface-variant flex items-center gap-1 bg-rim-bg px-2.5 py-1 rounded-full border border-rim-gray">
              <Shield className="w-3.5 h-3.5 text-rim-green" />
              <span>باب الصعود</span>
            </div>
            
            {/* Steering wheel vector element */}
            <div className="w-10 h-10 rounded-full border-4 border-on-surface-variant/40 flex items-center justify-center relative">
              <div className="w-full h-1 bg-on-surface-variant/45"></div>
              <div className="w-1 h-full bg-on-surface-variant/45 absolute"></div>
            </div>
          </div>

          {/* Seats layout grid */}
          <div className="space-y-4">
            {rows.map((rowNum) => {
              // Row Seat Identifiers
              const leftSeats = [
                { id: `${rowNum}-A`, label: `${rowNum} أ` },
                { id: `${rowNum}-B`, label: `${rowNum} ب` }
              ];
              const rightSeats = [
                { id: `${rowNum}-C`, label: `${rowNum} ج` },
                { id: `${rowNum}-D`, label: `${rowNum} د` }
              ];

              return (
                <div key={rowNum} className="flex items-center justify-between">
                  {/* Left Side (Seats A, B) */}
                  <div className="grid grid-cols-2 gap-3 w-[45%]">
                    {leftSeats.map((seat) => {
                      const isOccupied = occupiedSeats.includes(seat.id);
                      const isSelected = selectedSeats.includes(seat.id);
                      return (
                        <button
                          key={seat.id}
                          disabled={isOccupied}
                          onClick={() => handleSeatClick(seat.id)}
                          className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-150 cursor-pointer ${
                            isOccupied
                              ? 'bg-rim-green/10 text-rim-green/20 border border-transparent opacity-40 cursor-not-allowed'
                              : isSelected
                              ? 'bg-rim-gold text-on-surface border border-rim-gold-dark font-black scale-102 shadow-xs'
                              : 'bg-rim-bg hover:bg-rim-gray text-on-surface border border-rim-gray/60 hover:border-rim-green/30'
                          }`}
                        >
                          <Armchair className="w-4 h-4 shrink-0" />
                          <span className="text-[9px] font-sans font-bold">{seat.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Central Aisle */}
                  <div className="w-[10%] text-center text-[10px] text-on-surface-variant/50 font-bold border-r border-l border-dashed border-rim-gray/40 h-10 flex items-center justify-center">
                    ممر
                  </div>

                  {/* Right Side (Seats C, D) */}
                  <div className="grid grid-cols-2 gap-3 w-[45%]">
                    {rightSeats.map((seat) => {
                      const isOccupied = occupiedSeats.includes(seat.id);
                      const isSelected = selectedSeats.includes(seat.id);
                      return (
                        <button
                          key={seat.id}
                          disabled={isOccupied}
                          onClick={() => handleSeatClick(seat.id)}
                          className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-150 cursor-pointer ${
                            isOccupied
                              ? 'bg-rim-green/10 text-rim-green/20 border border-transparent opacity-40 cursor-not-allowed'
                              : isSelected
                              ? 'bg-rim-gold text-on-surface border border-rim-gold-dark font-black scale-102 shadow-xs'
                              : 'bg-rim-bg hover:bg-rim-gray text-on-surface border border-rim-gray/60 hover:border-rim-green/30'
                          }`}
                        >
                          <Armchair className="w-4 h-4 shrink-0" />
                          <span className="text-[9px] font-sans font-bold">{seat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Backseat Rest row */}
          <div className="mt-8 pt-4 border-t border-rim-gray/40 flex justify-center text-xs text-on-surface-variant/60 font-bold">
            مؤخرة الحافلة الترفيهية
          </div>
        </div>
      </main>

      {/* Floating Bottom action confirmation bar */}
      <footer className="fixed bottom-0 left-0 right-0 w-full bg-white px-6 py-4 border-t border-rim-gray shadow-[0_-4px_16px_rgba(0,0,0,0.05)] border-t border-outline-variant z-40 md:relative md:border-none md:shadow-none md:mt-10">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-on-surface-variant font-bold">المقاعد المحددة ({selectedSeats.length}):</span>
            <span className="text-xl font-black text-rim-green font-sans">
              {selectedSeats.length > 0 ? selectedSeats.sort().join('، ') : 'لم يتم التحديد'}
            </span>
          </div>

          <button
            onClick={handleContinue}
            disabled={selectedSeats.length === 0}
            className={`px-8 py-3.5 rounded-full font-bold text-sm shadow-md transition-all active:scale-95 duration-100 cursor-pointer ${
              selectedSeats.length > 0
                ? 'bg-rim-green hover:bg-rim-green-light text-white'
                : 'bg-rim-gray text-on-surface-variant pointer-events-none'
            }`}
          >
            تأكيد ومتابعة الحجز
          </button>
        </div>
      </footer>
    </div>
  );
}
