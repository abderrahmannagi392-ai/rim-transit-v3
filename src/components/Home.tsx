/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MapPin, Calendar, Users, Search, Star, Clock, Wifi, Armchair, ChevronLeft, ShieldCheck, HelpCircle, Navigation } from 'lucide-react';
import { CITIES, POPULAR_DESTINATIONS } from '../data';

interface HomeProps {
  onSearch: (searchParams: { fromCity: string; toCity: string; date: string; passengers: number }) => void;
  user: { name: string } | null;
  onDestinationClick: (city: string) => void;
}

export default function Home({ onSearch, user, onDestinationClick }: HomeProps) {
  const [fromCity, setFromCity] = useState('انواكشوط');
  const [toCity, setToCity] = useState('انواذيبو');
  const [date, setDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [passengers, setPassengers] = useState(1);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ fromCity, toCity, date, passengers });
  };

  const handlePopularClick = (cityName: string) => {
    const targetCity = cityName === 'انواكشوط' ? 'انواذيبو' : cityName;
    setFromCity('انواكشوط');
    setToCity(targetCity);
    onDestinationClick(targetCity);

    // Dynamic scroll helper to search panel
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  return (
    <div className="pb-10 font-sans" dir="rtl">
      {/* Hero & Search Header */}
      <section className="relative mb-8">
        <div className="rounded-2xl overflow-hidden h-[240px] md:h-[320px] relative">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBvKmwoLTafj0k5vN7OWacTNUmTMdoZ66tuwDovXURTXApvzB7DQ8yV3S9GA3etMegn8r0GFMumtFFafy23qZUHkKJyTWyKO6vgql4Il7pLyNYID5P9AACQCAtlqjMGeeW0NCLjEGxoQ0VNVDvXzmV7rTMvLN10tAPDo9chKOtuBO_VKkOyWG7z5UrHNRsSE7VV1FRMMiJrVRTo8_qfVoYcUqtH7fjfNv9WcdghtASpqJ56vv5vEzHV"
            alt="Mauritania Desert sunset Dunes Landscape with RIM transit"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-rim-green/90 via-rim-green/45 to-transparent"></div>
          <div className="absolute bottom-6 right-6 left-6 md:right-12 md:left-12">
            <h2 className="text-xl md:text-3xl font-extrabold text-white mb-2 leading-tight">
              اكتشف موريتانيا براحة تامة
            </h2>
            <p className="text-white/85 text-xs md:text-sm font-medium">
              رحلات يومية فاخرة بين الولايات الكبرى بأسطول حافلات حديث ومتميز
            </p>
          </div>
        </div>

        {/* Floating Search Panel Card */}
        <div className="mt-[-40px] md:mt-[-50px] relative z-20 bg-white rounded-3xl p-5 md:p-6 shadow-xl border border-rim-gray/40 max-w-[1000px] mx-auto">
          <form onSubmit={handleSearchSubmit} className="space-y-4 md:space-y-0 md:grid md:grid-cols-4 md:gap-4 items-end">
            
            {/* From City */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant mr-1">من أين؟</label>
              <div className="relative">
                <span className="absolute right-3 top-3.5 text-rim-green">
                  <MapPin className="w-5 h-5" />
                </span>
                <select
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 bg-rim-bg/40 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none appearance-none font-bold text-sm text-on-surface"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <span className="absolute left-3 top-4 pointer-events-none text-rim-gray/80 text-xs">▼</span>
              </div>
            </div>

            {/* To City */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant mr-1">إلى أين؟</label>
              <div className="relative">
                <span className="absolute right-3 top-3.5 text-rim-gold-dark">
                  <Navigation className="w-5 h-5 rotate-45" />
                </span>
                <select
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 bg-rim-bg/40 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none appearance-none font-bold text-sm text-on-surface"
                >
                  {CITIES.filter(c => c !== fromCity).map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <span className="absolute left-3 top-4 pointer-events-none text-rim-gray/80 text-xs">▼</span>
              </div>
            </div>

            {/* Travel Date */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant mr-1">تاريخ الرحلة</label>
              <div className="relative">
                <span className="absolute right-3 top-3.5 text-rim-green">
                  <Calendar className="w-5 h-5" />
                </span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full pr-10 pl-4 py-3 bg-rim-bg/40 border border-rim-gray rounded-xl focus:border-rim-green focus:focus:ring-1 focus:ring-rim-green focus:outline-none font-sans font-bold text-sm text-on-surface text-right"
                />
              </div>
            </div>

            {/* Passenger search button action */}
            <div className="pt-2 md:pt-0">
              <button
                type="submit"
                className="w-full h-[48px] bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 duration-100 cursor-pointer"
              >
                <Search className="w-5 h-5" />
                <span>البحث عن رحلة</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Popular journeys slider / Grid */}
      <section className="mb-10 px-1 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-rim-green font-sans">أشهر الوجهات الوطنية</h3>
          <span className="text-xs font-semibold text-rim-green flex items-center gap-1">
            موريتانيا فقط
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {POPULAR_DESTINATIONS.map((dest) => (
            <div
              key={dest.id}
              onClick={() => handlePopularClick(dest.name)}
              className="group rounded-2xl overflow-hidden bg-white border border-rim-gray/40 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-rim-green font-bold text-xs shadow-sm">
                  ابتداءً من {dest.price} أوقية
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-1.5">
                  <h4 className="font-bold text-lg text-on-surface font-sans">{dest.name}</h4>
                  <span className="flex items-center gap-0.5 text-rim-gold-dark font-bold text-xs">
                    <Star className="w-4 h-4 fill-rim-gold text-rim-gold shrink-0SB" />
                    <span>{dest.rating}</span>
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant line-clamp-2 mb-4">
                  {dest.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-on-surface-variant border-t border-rim-gray/30 pt-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-rim-green" />
                    <span>{dest.duration}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3.5 h-3.5 text-rim-green" />
                    <span>{dest.amenity}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits bento Grid */}
      <section className="mb-10 px-1">
        <h3 className="text-xl font-bold text-rim-green mb-4 font-sans">لماذا تختار RIM Transit؟</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Main big block */}
          <div className="md:col-span-2 bg-rim-green p-6 rounded-2xl relative overflow-hidden flex flex-col justify-end min-h-[180px] md:min-h-[220px]">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
            <div className="relative z-10 space-y-2 text-right">
              <ShieldCheck className="text-rim-gold w-10 h-10 mb-2 stroke-[1.5]" />
              <h4 className="text-lg md:text-xl font-bold text-white font-sans">أعلى معايير السلامة والتأمين</h4>
              <p className="text-white/80 text-xs md:text-sm max-w-lg leading-relaxed">
                نلتزم بأقصى درجات الأمان من خلال تدريب السائقين المحترفين على مدونات السير الصحراوية وصيانة أسطولنا الدورية وتوفير حافلات مكيفة بالكامل تناسب مناخ موريتانيا.
              </p>
            </div>
          </div>

          {/* Right side item 1 */}
          <div className="bg-rim-gold/15 p-5 rounded-2xl border border-rim-gold/30 flex flex-col justify-between group cursor-pointer hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-rim-gold flex items-center justify-center text-rim-gold-dark shadow-sm">
                <Clock className="w-5 h-5 text-rim-green shrink-0" />
            </div>
            <div className="mt-4">
              <h5 className="font-bold text-rim-green-light text-base mb-1 font-sans">انضباط بالدقائق</h5>
              <p className="text-xs text-on-surface-variant">انطلق في الموعد المحدد واصل بأمان تام عبر الطرق الصحراوية والسريعة.</p>
            </div>
          </div>

          {/* Right side item 2 */}
          <div className="bg-white p-5 rounded-2xl border border-rim-gray/50 flex flex-col justify-between group cursor-pointer hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-full bg-rim-green/10 flex items-center justify-center text-rim-green">
              <Star className="w-5 h-5 fill-rim-gold text-rim-gold" />
            </div>
            <div className="mt-4">
              <h5 className="font-bold text-on-surface text-base mb-1 font-sans">عضوية الرفاهية VIP</h5>
              <p className="text-xs text-on-surface-variant">تذاكر خاصة تتضمن تكييف فائق، شحن هواتف، مساحات إضافية ومقاعد وثيرية.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
