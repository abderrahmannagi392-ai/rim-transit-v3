/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Smartphone, Globe, Moon, Sun, HelpCircle, LogOut, MessageSquare, ArrowLeft, Send, ShieldCheck, Landmark } from 'lucide-react';
import { SupportMessage } from '../types';

interface ProfileProps {
  user: { name: string; phone: string; email: string } | null;
  onLogout: () => void;
  lang: 'ar' | 'fr';
  onLangChange: (lang: 'ar' | 'fr') => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Profile({
  user,
  onLogout,
  lang,
  onLangChange,
  darkMode,
  onToggleDarkMode
}: ProfileProps) {
  const [supportText, setSupportText] = useState('');
  const [messages, setMessages] = useState<SupportMessage[]>([
    {
      id: 'm1',
      sender: 'support',
      text: 'مرحباً بك في الخدمة الوطنية المساندة لـ RIM Transit. كيف يمكننا مساعدتك اليوم بخصوص رحلات الولايات الموريتانية؟',
      timestamp: 'الآن'
    }
  ]);

  const faqs = [
    {
      q: 'هل يمكنني تعديل حجز تذكرتي قبل الرحلة؟',
      a: 'نعم، يمكنك تعديل الحجز مجانًا وبكل سهولة حتى 4 ساعات قبل موعد انطلاق الحافلة من خلال الاتصال أو الدعم في شباك التذاكر.'
    },
    {
      q: 'ما هي طرق الدفع المتاحة داخل التطبيق؟',
      a: 'نحن ندعم الخدمات المالية الموريتانية الرسمية كاملة مثل تطبيق "بنكيلي (Bankily)" وتطبيق "مصرفي" والبطاقات البنكية الدولية Visa/Mastercard بالإضافة للدفع نقداً في المحطة.'
    },
    {
      q: 'ما هو حجم الأمتعة المسموح به للمسافرين؟',
      a: 'يختلف الحد المسموح به للأمتعة حسب تذكرتك والناقل المختار وموضح في بنود الحجز (ابتداءً من 20kg في الدرجة الاقتصادية وحتى 35kg للدرجة الفاخرة VIP).'
    }
  ];

  const handleSupportSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportText.trim()) return;

    const userMsg: SupportMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: supportText,
      timestamp: 'الآن'
    };

    setMessages((prev) => [...prev, userMsg]);
    const input = supportText;
    setSupportText('');

    // Trigger instant mock support answers based on Mauritanian keyword matches!
    setTimeout(() => {
      let responseText = 'شكراً لك، يرجى الانتظار، وسوف يقوم أحد ممثلي الدعم الفني لدينا بمراجعة طلبك في محطة المغادرة على الفور.';
      if (input.includes('بنكيلي') || input.includes('دفع') || input.includes('Bankily')) {
        responseText = 'بخصوص الدفع عبر بنكيلي، يرجى تأكيد استلام النواقص ودفع الفواتير من داخل تطبيق بنكيلي في قسم "دفع الفواتير ← تذاكر" وتأكيد الكود المرسل.';
      } else if (input.includes('إلغاء') || input.includes('تعديل')) {
        responseText = 'يمكنك طلب تعديل أو إلغاء الحجز من شباك المغادرة أو من خلال رقم دعم المشغل المباشر على الهاتف مجاناً.';
      } else if (input.includes('تتبع') || input.includes('موقع')) {
        responseText = 'تتبع الحافلة المباشر عبر الخريطة سيتم تفعيله قريباً بالتعاون مع وزارة النقل والبريد الرقمي الموريتاني.';
      }

      const botMsg: SupportMessage = {
        id: `bot-${Date.now()}`,
        sender: 'support',
        text: responseText,
        timestamp: 'الآن'
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 1000);
  };

  const displayName = user?.name || 'عبد الرحمن ناجي';
  const displayPhone = user?.phone || '+222 36123456';
  const displayEmail = user?.email || 'abderrahmannagi392@gmail.com';

  return (
    <div className="pb-10 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 mt-4 space-y-6">
        
        {/* Profile Card Header */}
        <div className="bg-white rounded-3xl p-6 border border-rim-gray/50 shadow-sm flex flex-col md:flex-row gap-5 items-center">
          <div className="w-20 h-20 bg-rim-green rounded-full flex items-center justify-center text-white text-3xl font-bold shrink-0 shadow-md">
            {displayName.split(' ').map(w => w[0]).join('')}
          </div>
          <div className="text-center md:text-right flex-grow">
            <h2 className="text-xl font-extrabold text-rim-green font-sans">{displayName}</h2>
            <div className="flex flex-col gap-1.5 justify-center md:justify-start items-center md:items-start pt-2 text-xs text-on-surface-variant">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-rim-green-light" />
                <span className="font-sans font-bold">{displayPhone}</span>
              </span>
              <span>{displayEmail}</span>
            </div>
          </div>
          <div className="shrink-0 flex flex-col gap-2 bg-rim-bg/60 p-4 rounded-xl border border-rim-gray/40 text-center font-sans">
            <p className="text-[10px] text-on-surface-variant font-bold">رصيد حساب الحجز</p>
            <p className="text-lg font-black text-rim-green">1,400 <span className="text-[10px] font-bold">أوقية</span></p>
          </div>
        </div>

        {/* Global toggles list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Settings Column */}
          <div className="bg-white rounded-3xl p-5 border border-rim-gray/50 shadow-sm space-y-4">
            <h3 className="font-bold text-rim-green text-sm pb-1.5 border-b border-rim-gray/40">الإعدادات العامة لموريتانيا</h3>
            
            {/* Language switch */}
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-on-surface-variant flex items-center gap-1.5">
                <Globe className="w-4.5 h-4.5 text-rim-green" />
                لغة واجهة التطبيق
              </span>
              <div className="flex bg-rim-bg p-0.5 rounded-full border border-rim-gray font-sans">
                <button
                  onClick={() => onLangChange('ar')}
                  className={`px-3 py-1 text-[10px] rounded-full font-bold ${
                    lang === 'ar' ? 'bg-rim-green text-white shadow-xs' : 'text-on-surface-variant'
                  }`}
                >
                  العربية
                </button>
                <button
                  onClick={() => onLangChange('fr')}
                  className={`px-3 py-1 text-[10px] rounded-full font-bold ${
                    lang === 'fr' ? 'bg-rim-green text-white shadow-xs' : 'text-on-surface-variant'
                  }`}
                >
                  Français
                </button>
              </div>
            </div>

            {/* Dark mode simulation */}
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-on-surface-variant flex items-center gap-1.5">
                {darkMode ? <Sun className="w-4.5 h-4.5 text-rim-gold" /> : <Moon className="w-4.5 h-4.5 text-on-surface-variant" />}
                الوضع الداكن الموريتاني
              </span>
              <button
                onClick={onToggleDarkMode}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors duration-250 border flex items-center cursor-pointer ${
                  darkMode ? 'bg-rim-green border-rim-green-light justify-end' : 'bg-rim-gray border-rim-gray justify-start'
                }`}
              >
                <div className="w-5.5 h-5.5 rounded-full bg-white shadow-md"></div>
              </button>
            </div>

            {/* Logout actions */}
            <div className="pt-2 border-t border-rim-gray/30">
              <button
                onClick={onLogout}
                className="w-full py-2.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>تسجيل الخروج من الحساب</span>
              </button>
            </div>
          </div>

          {/* FAQs Accordion */}
          <div className="bg-white rounded-3xl p-5 border border-rim-gray/50 shadow-sm space-y-4">
            <h3 className="font-bold text-rim-green text-sm pb-1.5 border-b border-rim-gray/40">الأسئلة الشائعة FAQ</h3>
            
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="text-xs space-y-1 bg-rim-bg/30 p-2.5 rounded-xl border border-rim-gray/20">
                  <p className="font-extrabold text-rim-green-light font-sans">{faq.q}</p>
                  <p className="text-xs text-on-surface-variant leading-relaxed font-medium">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Live Support interactive chat widget */}
        <div className="bg-white rounded-3xl p-5 border border-rim-gray/50 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-rim-gray/30">
            <MessageSquare className="w-5 h-5 text-rim-green" />
            <div>
              <h3 className="font-bold text-rim-green text-sm font-sans">الدردشة الحية مع الدعم والمساعدة الفورية</h3>
              <p className="text-[10px] text-on-surface-variant">اطرح تساؤلاً حول حجزك والناقل للحصول على رد تلقائي فوري</p>
            </div>
          </div>

          {/* Chat Messages container */}
          <div className="h-48 overflow-y-auto p-4 rounded-xl bg-rim-bg/50 border border-rim-gray/50 space-y-3 custom-scrollbar">
            {messages.map((msg) => {
              const isSupport = msg.sender === 'support';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isSupport ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed max-w-[80%] ${
                      isSupport
                        ? 'bg-white text-on-surface-variant rounded-tr-none border border-rim-gray/60'
                        : 'bg-rim-green text-white rounded-tl-none font-bold'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p className="text-[8px] opacity-60 text-left mt-1">{msg.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chat entry form */}
          <form onSubmit={handleSupportSend} className="flex gap-2">
            <input
              type="text"
              value={supportText}
              onChange={(e) => setSupportText(e.target.value)}
              placeholder="اكتب تساؤلاً أو مشكلة (مثال: بنكيلي، إلغاء، تتبع)..."
              className="flex-1 px-4 py-2 bg-rim-bg/40 border border-rim-gray rounded-xl focus:border-rim-green focus:outline-none text-xs"
            />
            <button
              type="submit"
              className="p-3 bg-rim-green hover:bg-rim-green-light text-white rounded-xl transition-all active:scale-95 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
