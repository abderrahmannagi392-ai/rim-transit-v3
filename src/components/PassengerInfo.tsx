/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Smartphone, CreditCard, ArrowRight, ShieldCheck } from 'lucide-react';
import { Traveler } from '../types';

interface PassengerInfoProps {
  seats: string[];
  onBack: () => void;
  onConfirmTravelers: (travelers: Traveler[]) => void;
  showToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function PassengerInfo({ seats, onBack, onConfirmTravelers, showToast }: PassengerInfoProps) {
  // Setup inputs state array matching seats count
  const [passengers, setPassengers] = useState<Traveler[]>(() =>
    seats.map(() => ({
      fullName: '',
      nationalId: '',
      phoneNumber: '',
      gender: 'male'
    }))
  );

  const handleInputChange = (index: number, field: keyof Traveler, value: string) => {
    const updated = [...passengers];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setPassengers(updated);
  };

  const handleGenderChange = (index: number, g: 'male' | 'female') => {
    const updated = [...passengers];
    updated[index].gender = g;
    setPassengers(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate
    const invalid = passengers.some((p) => !p.fullName || !p.nationalId || !p.phoneNumber);
    if (invalid) {
      if (showToast) {
        showToast('يرجى ملء جميع الحقول المطلوبة لسلامة وثائق المغادرة', 'error');
      } else {
        alert('يرجى ملء جميع الحقول المطلوبة لسلامة المسافرين');
      }
      return;
    }
    onConfirmTravelers(passengers);
  };

  return (
    <div className="pb-12 bg-rim-bg/30 font-sans" dir="rtl">
      {/* Header bar */}
      <header className="sticky top-0 bg-white border-b border-rim-gray shadow-xs flex items-center justify-between px-4 h-16 z-30">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-rim-bg rounded-full transition-colors">
            <ArrowRight className="w-5 h-5 text-rim-green" />
          </button>
          <div>
            <h1 className="text-sm md:text-base font-bold text-rim-green">بيانات المسافرين</h1>
            <p className="text-[10px] md:text-sm text-on-surface-variant font-medium">
              الرجاء إدخال البيانات ومطابقتها مع بطاقة التعريف الوطنية الرسمية
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 mt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {seats.map((seatId, idx) => (
            <div key={seatId} className="bg-white rounded-3xl p-6 border border-rim-gray shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-rim-gray/50">
                <h3 className="font-extrabold text-rim-green text-base font-sans">
                  بيانات المسافر {idx + 1}
                </h3>
                <span className="bg-rim-gold text-rim-gold-dark text-xs px-3.5 py-1 rounded-full font-black">
                  مقعد رقم {seatId}
                </span>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                  الاسم الكامل (ثلاثي/رباعي) *
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-3 text-rim-green">
                    <User className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={passengers[idx].fullName}
                    onChange={(e) => handleInputChange(idx, 'fullName', e.target.value)}
                    placeholder="محمد ولد بابكر"
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-xs"
                  />
                </div>
              </div>

              {/* National ID card */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                  رقم بطاقة التعريف الوطنية (NNI) *
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-3 text-rim-green">
                    <CreditCard className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={passengers[idx].nationalId}
                    onChange={(e) => handleInputChange(idx, 'nationalId', e.target.value)}
                    placeholder="رقم بطاقة الهوية الوطنية المكون من 10 أرقام"
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-xs text-left font-sans"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Mobile Phone number */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                  رقم الهاتف الموريتاني للاتصال والطوارئ *
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-3 text-rim-green">
                    <Smartphone className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="tel"
                    required
                    value={passengers[idx].phoneNumber}
                    onChange={(e) => handleInputChange(idx, 'phoneNumber', e.target.value)}
                    placeholder="36 12 34 56"
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-xs text-left font-sans"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Gender Radio selects */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                  الجنس *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleGenderChange(idx, 'male')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      passengers[idx].gender === 'male'
                        ? 'bg-rim-green text-white border-rim-green'
                        : 'bg-rim-bg text-on-surface-variant border-rim-gray hover:bg-rim-gray/20'
                    }`}
                  >
                    ذكر
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenderChange(idx, 'female')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      passengers[idx].gender === 'female'
                        ? 'bg-rim-green text-white border-rim-green'
                        : 'bg-rim-bg text-on-surface-variant border-rim-gray hover:bg-rim-gray/20'
                    }`}
                  >
                    أنثى
                  </button>
                </div>
              </div>

            </div>
          ))}

          {/* Security alert footnote */}
          <div className="text-center text-xs text-on-surface-variant/80 flex items-center justify-center gap-1">
            <ShieldCheck className="w-4 h-4 text-rim-gold-dark shrink-0" />
            <span>بياناتك الوطنية مشفرة بالكامل وتستخدم فقط لإصدار بوليصة فحص الركاب الرسمية</span>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-4 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-full text-base shadow-md transition-transform active:scale-95 cursor-pointer"
            >
              الذهاب لتأكيد الحجز والدفع
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}
