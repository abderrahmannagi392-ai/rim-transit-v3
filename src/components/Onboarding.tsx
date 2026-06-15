/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Armchair, Wifi, Clock, ArrowLeft, Star, Navigation } from 'lucide-react';

interface OnboardingProps {
  onStart: () => void;
  onLoginClick: () => void;
}

export default function Onboarding({ onStart, onLoginClick }: OnboardingProps) {
  return (
    <div className="min-h-screen flex flex-col items-center bg-rim-bg" dir="rtl">
      {/* Hero Section with Bus Window View */}
      <section className="relative w-full h-[380px] md:h-[460px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-10000 hover:scale-105"
          style={{
            backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA6OL8OGQDL6E9zwybLV93UkRi0N_ILNJgi2yT0IRgZ2tB_vzFCqXe2DunO9hUSyjtTN_ra6Oi-VEfD4dtQoWpJ5WhKkUL72s0pIHj8NfJvWhJa1m2kDRVInUfI7yIGJOGGufn0PPzjH7_PGYP7u2KbM-Poqt87Eas0xKB3MFRJGPSDn1ATdwjcwWOYXSwnNMjbhEObjG4vADwlTmx2_RBWDpfkuBq5Z7uQuMhUF2a2Ms-BeCklReba')",
          }}
        ></div>
        
        {/* Top Header logo Pill */}
        <div className="absolute top-6 right-6 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
          <Star className="text-rim-gold fill-rim-gold w-4 h-4" />
          <span className="text-white font-bold text-sm tracking-wide">RIM Transit</span>
        </div>

        {/* Gradient Blur Overlay to blend seamlessly with the bottom area */}
        <div className="absolute inset-0 bg-gradient-to-t from-rim-bg via-transparent to-black/30"></div>

        {/* Route Card Badge at bottom of window */}
        <div className="absolute bottom-6 right-6 left-6 md:right-12 md:left-12 z-10 flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/25 p-4 rounded-2xl max-w-sm">
          <div className="w-12 h-12 rounded-full bg-rim-gold flex items-center justify-center shadow-lg shrink-0">
            <Navigation className="text-rim-green w-6 h-6 rotate-45" />
          </div>
          <div>
            <p className="text-white/80 text-xs font-medium">الوجهة النشطة حالياً</p>
            <p className="text-white font-bold text-base">شنقيط ⇄ أطار</p>
          </div>
        </div>
      </section>

      {/* Content area: Bento layout */}
      <section className="relative -mt-6 w-full max-w-[1200px] flex-1 bg-rim-bg rounded-t-[32px] px-6 py-8 flex flex-col items-center text-center shadow-2xl">
        {/* Welcome Text */}
        <h1 className="text-3xl md:text-5xl font-extrabold text-rim-green mb-4 leading-tight max-w-2xl font-sans">
          سافر عبر موريتانيا بفخامة
        </h1>

        <p className="text-base md:text-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed">
          استمتع بتجربة سفر لا مثيل لها بين نواكشوط، ونواذيبو، وأطار وباقي الولايات. نضمن لك الراحة التامة وجودة الخدمة بأسعار ممتازة.
        </p>

        {/* Feature Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl mb-12">
          {/* Feature 1 */}
          <div className="p-5 bg-white rounded-2xl border border-rim-gray/50 flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:shadow-md hover:border-rim-green/30 group">
            <div className="w-12 h-12 rounded-full bg-rim-green/5 flex items-center justify-center text-rim-green group-hover:bg-rim-green group-hover:text-white transition-all duration-300">
              <Armchair className="w-6 h-6 shrink-0" />
            </div>
            <div>
              <h3 className="font-bold text-on-surface text-base mb-1">مقاعد درجة أولى</h3>
              <p className="text-xs text-on-surface-variant">مقاعد جلدية مريحة وواسعة قابلة للتعديل بالكامل</p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="p-5 bg-white rounded-2xl border border-rim-gray/50 flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:shadow-md hover:border-rim-green/30 group">
            <div className="w-12 h-12 rounded-full bg-rim-green/5 flex items-center justify-center text-rim-green group-hover:bg-rim-green group-hover:text-white transition-all duration-300">
              <Wifi className="w-6 h-6 shrink-0" />
            </div>
            <div>
              <h3 className="font-bold text-on-surface text-base mb-1">إنترنت فائق السرعة</h3>
              <p className="text-xs text-on-surface-variant">ابق على اتصال دائم مع شبكة واي-فاي مستقرة طوال الطريق</p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="p-5 bg-white rounded-2xl border border-rim-gray/50 flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:shadow-md hover:border-rim-green/30 group">
            <div className="w-12 h-12 rounded-full bg-rim-green/5 flex items-center justify-center text-rim-green group-hover:bg-rim-green group-hover:text-white transition-all duration-300">
              <Clock className="w-6 h-6 shrink-0" />
            </div>
            <div>
              <h3 className="font-bold text-on-surface text-base mb-1">مواعيد دقيقة</h3>
              <p className="text-xs text-on-surface-variant">نقل محدد بالوقت ومنضبط دون أي تأخير لراحتك</p>
            </div>
          </div>
        </div>

        {/* Call to Actions */}
        <div className="w-full max-w-sm mt-auto">
          <button
            onClick={onStart}
            className="w-full bg-rim-green hover:bg-rim-green-light text-white py-4 rounded-full font-bold text-base md:text-lg shadow-lg hover:shadow-xl active:scale-95 transition-all duration-150 flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>ابدأ سفري الآن</span>
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <p className="mt-4 text-sm text-on-surface-variant">
            هل لديك حساب بالفعل؟{' '}
            <button
              onClick={onLoginClick}
              className="text-rim-green font-bold underline hover:text-rim-green-light bg-transparent border-none p-0 cursor-pointer"
            >
              تسجيل الدخول
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
