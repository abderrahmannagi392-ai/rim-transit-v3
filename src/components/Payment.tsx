/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Smartphone, Landmark, CreditCard, ArrowRight, Wallet, CheckCircle, Clock } from 'lucide-react';
import { Trip, Traveler } from '../types';

interface PaymentProps {
  trip: Trip;
  seats: string[];
  travelers: Traveler[];
  onBack: () => void;
  onPaymentSuccess: (method: string) => void;
}

export default function Payment({ trip, seats, travelers, onBack, onPaymentSuccess }: PaymentProps) {
  const [method, setMethod] = useState<'bankily' | 'masrivi' | 'card' | 'station'>('bankily');
  const [phoneForWallet, setPhoneForWallet] = useState(travelers[0]?.phoneNumber || '36123456');
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');

  const totalPrice = trip.price * seats.length;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    
    // Simulate premium payment processing with loader
    setTimeout(() => {
      setProcessing(false);
      let selectedMethodLabel = 'Bankily بنكيلي';
      if (method === 'masrivi') selectedMethodLabel = 'Masrivi مصرفي';
      if (method === 'card') selectedMethodLabel = 'بطاقة بنكية';
      if (method === 'station') selectedMethodLabel = 'الدفع عند المحطة';
      
      onPaymentSuccess(selectedMethodLabel);
    }, 2200);
  };

  return (
    <div className="pb-12 bg-rim-bg/30 font-sans" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-rim-gray shadow-xs flex items-center justify-between px-4 h-16 z-30">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-rim-bg rounded-full transition-colors">
            <ArrowRight className="w-5 h-5 text-rim-green" />
          </button>
          <div>
            <h1 className="text-sm md:text-base font-bold text-rim-green">بوابة الدفع الإلكتروني الأمن</h1>
            <p className="text-[10px] md:text-sm text-on-surface-variant font-medium">
              تصفية الفاتورة الإجمالية وإصدار تذاكر السفر الرقمية
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 mt-6">
        <div className="space-y-6">
          
          {/* Invoice Summary Card */}
          <div className="bg-rim-green text-white rounded-3xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-rim-gold mb-3">تفاصيل خلاصة الفاتورة</h3>
            <div className="space-y-2 border-b border-white/10 pb-4 mb-4">
              <div className="flex justify-between text-sm">
                <span>اسم المشغل الناقل:</span>
                <span className="font-bold text-rim-gold">{trip.operator}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>خط الرحلة والولايات:</span>
                <span className="font-bold">{trip.fromCity} ⇄ {trip.toCity}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>عدد التذاكر والمقاعد المحجوزة:</span>
                <span className="font-bold">{seats.length} مقاعد ({seats.join(', ')})</span>
              </div>
              <div className="flex justify-between text-xs opacity-85">
                <span>سعر المقعد المفرد:</span>
                <span>{trip.price} أوقية</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-semibold">المبلغ الإجمالي المستحق:</span>
              <div className="text-right">
                <span className="text-3xl font-black text-rim-gold font-sans">{totalPrice}</span>
                <span className="text-xs font-bold mr-1">أوقية موريتانية (جديدة)</span>
              </div>
            </div>
          </div>

          {/* Payment gateway options checklist */}
          <div className="bg-white rounded-3xl p-6 border border-rim-gray shadow-sm space-y-4">
            <h4 className="font-bold text-on-surface text-sm mb-2 mr-1">اختر طريقة دفع موريتانية معتمدة</h4>
            
            <div className="grid grid-cols-2 gap-3">
              
              {/* Bankily */}
              <button
                type="button"
                onClick={() => setMethod('bankily')}
                className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  method === 'bankily'
                    ? 'border-rim-green bg-rim-green/5 text-rim-green scale-102 shadow-xs'
                    : 'border-rim-gray text-on-surface-variant hover:bg-rim-bg/50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-rim-green flex items-center justify-center text-white font-black text-sm">
                  B
                </div>
                <div className="text-center">
                  <p className="font-bold text-xs">Bankily بنكيلي</p>
                  <p className="text-[9px] opacity-70">البنك الشعبي الموريتاني</p>
                </div>
              </button>

              {/* Masrivi */}
              <button
                type="button"
                onClick={() => setMethod('masrivi')}
                className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  method === 'masrivi'
                    ? 'border-rim-green bg-rim-green/5 text-rim-green scale-102 shadow-xs'
                    : 'border-rim-gray text-on-surface-variant hover:bg-rim-bg/50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-rim-gold-dark flex items-center justify-center text-white font-black text-sm">
                  M
                </div>
                <div className="text-center">
                  <p className="font-bold text-xs">Masrivi مصرفي</p>
                  <p className="text-[9px] opacity-70">بنك موريتانيا الوطني</p>
                </div>
              </button>

              {/* Visa/Mastercard */}
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  method === 'card'
                    ? 'border-rim-green bg-rim-green/5 text-rim-green scale-102 shadow-xs'
                    : 'border-rim-gray text-on-surface-variant hover:bg-rim-bg/50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-sky-600 flex items-center justify-center text-white">
                  <CreditCard className="w-5 h-5 shrink-0" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-xs">بطاقة بنكية</p>
                  <p className="text-[9px] opacity-70">فيزا / ماستركارد</p>
                </div>
              </button>

              {/* Station Payment */}
              <button
                type="button"
                onClick={() => setMethod('station')}
                className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  method === 'station'
                    ? 'border-rim-green bg-rim-green/5 text-rim-green scale-102 shadow-xs'
                    : 'border-rim-gray text-on-surface-variant hover:bg-rim-bg/50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-rim-gray flex items-center justify-center text-on-surface-variant">
                  <Landmark className="w-5 h-5 shrink-0" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-xs">من المحطة</p>
                  <p className="text-[9px] opacity-70">الدفع عند شباك الحجز</p>
                </div>
              </button>

            </div>

            {/* Dynamic payment inputs based on selected method */}
            <form onSubmit={handlePay} className="pt-3 border-t border-rim-gray/50 space-y-3">
              {(method === 'bankily' || method === 'masrivi') && (
                <div className="bg-rim-bg/40 p-4 rounded-xl border border-rim-gray/50 space-y-2">
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">
                    أدخل رقم الهاتف المرتبط بحسابك المالي:
                  </label>
                  <div className="relative">
                    <span className="absolute right-3 top-3 text-rim-green">
                      <Smartphone className="w-5 h-5" />
                    </span>
                    <input
                      type="tel"
                      required
                      value={phoneForWallet}
                      onChange={(e) => setPhoneForWallet(e.target.value)}
                      placeholder="36 12 34 56"
                      className="w-full pr-10 pl-4 py-2.5 bg-white border border-rim-gray rounded-xl focus:border-rim-green focus:outline-none text-sm text-left font-sans font-bold"
                      dir="ltr"
                      disabled={processing}
                    />
                  </div>
                  <p className="text-[10px] text-on-surface-variant/70 leading-relaxed">
                    * سوف نرسل طلباً للدفع التلقائي بقيمة <strong className="text-rim-green font-bold">{totalPrice} أوقية</strong> إلى تطبيقك المالي. يرجى المتابعة وتأكيد العملية في هاتفك.
                  </p>
                </div>
              )}

              {method === 'card' && (
                <div className="bg-rim-bg/40 p-4 rounded-xl border border-rim-gray/50 space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant mb-1">اسم صاحب البطاقة:</label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="ABDERRAHMANE NAGI"
                      className="w-full px-3 py-2 bg-white border border-rim-gray rounded-xl focus:border-rim-green focus:outline-none text-xs uppercase font-sans"
                      disabled={processing}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant mb-1">رقم بطاقة الائتمان:</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4000 1234 5678 9010"
                      className="w-full px-3 py-2 bg-white border border-rim-gray rounded-xl focus:border-rim-green focus:outline-none text-xs font-sans text-left"
                      dir="ltr"
                      disabled={processing}
                    />
                  </div>
                </div>
              )}

              {method === 'station' && (
                <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-xl space-y-1.5 flex items-start gap-2.5">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    يمكنك المتابعة وتأكيد المقاعد الآن. يرجى الحضور إلى شباك محطة انطلاق الحافلة ودفع مبلغ <strong className="font-extrabold">{totalPrice} أوقية</strong> نقداً كحد أقصى قبل ساعة ونصف من المغادرة، وإلا سيُعتبر حجزك ملغياً تلقائياً.
                  </p>
                </div>
              )}

              {/* Confirm Pay Button */}
              <button
                type="submit"
                disabled={processing}
                className={`w-full py-4 mt-4 text-white font-bold rounded-full text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                  processing
                    ? 'bg-rim-gray text-on-surface-variant cursor-not-allowed'
                    : 'bg-rim-green hover:bg-rim-green-light'
                }`}
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-rim-green border-t-white rounded-full animate-spin"></div>
                    <span>جـارِ مـعـالـجـة الـمـدفـوعـات...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-rim-gold shrink-0" />
                    <span>تأكيد ودفع {totalPrice} أوقية</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center text-xs text-on-surface-variant flex items-center justify-center gap-1.5 pt-2">
            <ShieldCheck className="w-4 h-4 text-rim-green" />
            <span>نظام تشفير معتمد وحماية متكاملة للبنوك الموريتانية</span>
          </div>

        </div>
      </main>
    </div>
  );
}
