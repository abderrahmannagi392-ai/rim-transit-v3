/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle, QrCode, Download, ArrowLeft, Home, Ticket } from 'lucide-react';
import { Trip, Traveler } from '../types';

interface ConfirmationProps {
  trip: Trip;
  seats: string[];
  travelers: Traveler[];
  paymentMethod: string;
  invoiceNumber: string;
  onGoHome: () => void;
  onViewMyTickets: () => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function Confirmation({
  trip,
  seats,
  travelers,
  paymentMethod,
  invoiceNumber,
  onGoHome,
  onViewMyTickets,
  showToast
}: ConfirmationProps) {
  const totalPrice = trip.price * seats.length;

  return (
    <div className="pb-12 bg-rim-bg/30 font-sans" dir="rtl">
      {/* Header bar */}
      <header className="bg-white border-b border-rim-gray shadow-xs flex items-center justify-between px-4 h-16">
        <h1 className="text-base font-black text-rim-green font-sans mx-auto">تم تأكيد حجز الرحلة بنجاح</h1>
      </header>

      <main className="max-w-md mx-auto px-4 mt-6">
        <div className="space-y-6">
          
          {/* Confirmed Animation Banner */}
          <div className="text-center space-y-2 p-6 bg-white rounded-3xl border border-rim-gray shadow-xs">
            <div className="w-16 h-16 bg-rim-green/10 rounded-full flex items-center justify-center mx-auto text-rim-green">
              <CheckCircle className="w-10 h-10 stroke-[2]" />
            </div>
            <h2 className="text-xl font-bold text-rim-green font-sans">شكراً لثقتك بـ RIM Transit</h2>
            <p className="text-xs text-on-surface-variant font-medium">
              تم حجز التذاكر بنجاح وإرسال مستندات الرحلة إلى هاتفك
            </p>
          </div>

          {/* Electronic Virtual Ticket */}
          <div className="bg-white rounded-3xl border border-rim-gray overflow-hidden shadow-md relative">
            {/* Top design section */}
            <div className="bg-rim-green p-6 text-white relative">
              <div className="absolute top-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-bold text-rim-gold uppercase tracking-wider">تذكرة سفر إلكترونية</span>
                <span className="bg-white/20 text-white backdrop-blur-md px-3.5 py-1 rounded-full text-[10px] font-sans font-bold">
                  {invoiceNumber}
                </span>
              </div>
              <h3 className="text-lg font-black font-sans text-rim-gold">{trip.operator}</h3>
              <p className="text-xs opacity-85">{trip.vip ? 'درجة فاخرة كبار الشخصيات' : 'الدرجة السياحية المريحة'}</p>
            </div>

            {/* Ticket Cutout border visual */}
            <div className="relative flex items-center justify-between h-4 bg-rim-bg">
              <div className="w-4 h-4 rounded-full bg-rim-bg/50 -mr-2 border-r border-rim-gray"></div>
              <div className="border-t border-dashed border-rim-gray/80 w-[90%]"></div>
              <div className="w-4 h-4 rounded-full bg-rim-bg/50 -ml-2 border-l border-rim-gray"></div>
            </div>

            {/* Middle trip breakdown */}
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center text-center">
                <div>
                  <p className="text-xs text-on-surface-variant">محطة المغادرة</p>
                  <p className="text-base font-extrabold text-on-surface font-sans">{trip.fromCity}</p>
                  <p className="text-xs font-bold text-rim-green-light mt-1 font-sans">{trip.departureTime}</p>
                </div>

                <div className="flex-grow flex flex-col items-center">
                  <span className="text-[9px] text-on-surface-variant/70 font-semibold">{trip.duration}</span>
                  <div className="w-16 h-[1.5px] bg-rim-gray relative">
                    <div className="absolute w-1.5 h-1.5 bg-rim-green rounded-full -top-0.5 right-0"></div>
                    <div className="absolute w-1.5 h-1.5 bg-rim-green rounded-full border border-white -top-0.5 left-0"></div>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-on-surface-variant">محطة الوصول</p>
                  <p className="text-base font-extrabold text-on-surface font-sans">{trip.toCity}</p>
                  <p className="text-xs font-bold text-rim-green-light mt-1 font-sans">{trip.arrivalTime}</p>
                </div>
              </div>

              {/* Travelers lists */}
              <div className="border-t border-rim-gray/50 pt-4 space-y-2">
                <p className="text-xs font-bold text-on-surface-variant">أسماء المسافرين والمقاعد:</p>
                <div className="space-y-1.5">
                  {travelers.map((traveler, i) => (
                    <div key={i} className="flex justify-between items-center text-xs bg-rim-bg/40 px-3 py-2 rounded-xl">
                      <span className="font-bold text-on-surface text-right">{traveler.fullName}</span>
                      <span className="font-sans font-bold bg-rim-green text-white px-2 py-0.5 rounded-md">
                        مقعد {seats[i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Details */}
              <div className="border-t border-rim-gray/50 pt-4 space-y-1 text-xs">
                <div className="flex justify-between text-on-surface-variant">
                  <span>طريقة الدفع:</span>
                  <span className="font-bold text-on-surface">{paymentMethod}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>تاريخ الفاتورة:</span>
                  <span className="font-bold text-on-surface">اليوم</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>المبلغ الإجمالي المدفوع:</span>
                  <span className="font-black text-rim-green">{totalPrice} أوقية</span>
                </div>
              </div>

              {/* QR and download action */}
              <div className="border-t border-rim-gray/50 pt-4 flex flex-col items-center space-y-3">
                <div className="p-2 bg-rim-bg rounded-xl border border-rim-gray/60">
                  <QrCode className="w-24 h-24 text-rim-dark" />
                </div>
                <p className="text-[10px] text-on-surface-variant text-center leading-relaxed">
                  * امسح رمز الاستجابة السريعة (QR Code) عند الصعود للحافلة للتحقق الفوري من التذكرة الإرشادية.
                </p>

                <button
                  onClick={() => showToast('تم تنزيل بوليصة التذكرة بنجاح في ملفات جهازك بصيغة PDF!', 'success')}
                  className="w-full py-2.5 bg-rim-bg hover:bg-rim-gray border border-rim-gray text-on-surface-variant rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-rim-green shrink-0" />
                  <span>تنزيل التذكرة الإلكترونية (PDF)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action redirects */}
          <div className="grid grid-cols-2 gap-3 pt-4">
            <button
              onClick={onViewMyTickets}
              className="py-3 bg-white border border-rim-green text-rim-green font-bold text-xs rounded-full shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <Ticket className="w-4 h-4 shrink-0" />
              <span>أوراق الحجز الخاصة بي</span>
            </button>

            <button
              onClick={onGoHome}
              className="py-3 bg-rim-green hover:bg-rim-green-light text-white font-bold text-xs rounded-full shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <Home className="w-4 h-4 shrink-0 text-rim-gold" />
              <span>العودة للرئيسية</span>
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}
