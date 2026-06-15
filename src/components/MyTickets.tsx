/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Ticket, QrCode, Calendar, MapPin, CheckCircle, Download, Trash, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Booking } from '../types';

interface MyTicketsProps {
  bookings: Booking[];
  onCancelBooking: (id: string) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function MyTickets({ bookings, onCancelBooking, showToast }: MyTicketsProps) {
  return (
    <div className="pb-10 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 mt-4">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-full bg-rim-green/10 flex items-center justify-center text-rim-green">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-rim-green font-sans">تذاكري وحجوزاتي الإلكتـرونيـة</h2>
            <p className="text-xs text-on-surface-variant font-medium">قائمة الرحلات المحجوزة النشطة والسجلات السابقة</p>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white border border-rim-gray rounded-2xl p-10 text-center space-y-4">
            <Ticket className="w-12 h-12 text-on-surface-variant/40 mx-auto" />
            <h3 className="font-bold text-on-surface">لا توجد أي حجوزات مسجلة حالياً</h3>
            <p className="text-xs text-on-surface-variant">
              اختر خط السفر المناسب بين الولايات الموريتانية وابدأ حجز مقعدك الآن!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const trip = booking.trip;
              const isConfirmed = booking.status === 'confirmed';

              return (
                <div
                  key={booking.id}
                  className={`bg-white border rounded-2xl overflow-hidden shadow-xs relative transition-all duration-300 ${
                    isConfirmed ? 'border-rim-green/40' : 'border-rim-gray'
                  }`}
                >
                  {/* Status Indicator */}
                  <div className="absolute top-4 left-4 flex items-center gap-1">
                    {isConfirmed ? (
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-3 py-1 rounded-full border border-emerald-200">
                        مؤكدة ونشطة
                      </span>
                    ) : (
                      <span className="bg-red-50 text-red-700 text-[10px] font-bold px-3 py-1 rounded-full border border-red-200">
                        ملغية
                      </span>
                    )}
                  </div>

                  {/* Operator Header Block */}
                  <div className="p-5 border-b border-rim-gray/30">
                    <h3 className="font-black text-rim-green text-base font-sans">{trip.operator}</h3>
                    <p className="text-xs text-on-surface-variant">الناقل الوطني الموريتاني • {trip.vip ? 'درجة فاخرة VIP' : 'الدرجة العادية المريحة'}</p>
                  </div>

                  {/* Journey overview */}
                  <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    
                    <div className="flex justify-between items-center md:col-span-2">
                      <div>
                        <p className="text-xs text-on-surface-variant">من</p>
                        <p className="text-base font-extrabold text-on-surface">{trip.fromCity}</p>
                        <p className="text-xs font-bold text-rim-green font-sans">{trip.departureTime}</p>
                      </div>

                      <div className="flex-grow flex flex-col items-center px-6">
                        <span className="text-[10px] text-on-surface-variant">{trip.duration}</span>
                        <div className="relative w-full h-[1.5px] bg-rim-gray mt-1">
                          <div className="absolute top-[-3px] right-0 w-2 h-2 rounded-full bg-rim-green"></div>
                          <div className="absolute top-[-3px] left-0 w-2 h-2 rounded-full border border-rim-green bg-white"></div>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-on-surface-variant">إلى</p>
                        <p className="text-base font-extrabold text-on-surface">{trip.toCity}</p>
                        <p className="text-xs font-bold text-rim-green font-sans">{trip.arrivalTime}</p>
                      </div>
                    </div>

                    {/* QR and download controls */}
                    <div className="border-t md:border-t-0 md:border-r border-rim-gray/50 pt-4 md:pt-0 md:pr-4 flex items-center justify-between md:flex-col md:items-end md:justify-center">
                      <div className="flex items-center gap-3">
                        {booking.qrcode ? (
                          <img
                            src={booking.qrcode}
                            alt="QR Ticket Code"
                            className="w-16 h-16 border rounded-lg bg-white p-1 shrink-0 shadow-xs"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <QrCode className="w-12 h-12 text-rim-dark" />
                        )}
                        <div className="text-right">
                          <p className="text-[10px] text-on-surface-variant">الرمز الرقمي</p>
                          <p className="text-xs font-extrabold font-sans text-on-surface">{booking.invoiceNumber}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        {isConfirmed && (
                          <button
                            onClick={() => onCancelBooking(booking.id)}
                            className="p-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="إلغاء الحجز"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => showToast(`تنزيل بوليصة التذكرة رقم ${booking.invoiceNumber} بنجاح بصيغة PDF لجهازك!`)}
                          className="px-3.5 py-1.5 bg-rim-bg hover:bg-rim-gray border border-rim-gray text-on-surface-variant rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Seat listings */}
                  <div className="bg-rim-bg/30 px-5 py-2.5 border-t border-rim-gray/30 flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant">المقاعد المخصصة: <strong className="text-on-surface font-sans">{booking.selectedSeats.join(', ')}</strong></span>
                    <span className="text-on-surface-variant">تسمية الفاتورة: <strong className="text-rim-green">{booking.totalPrice} أوقية</strong> {booking.paymentMethod}</span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
