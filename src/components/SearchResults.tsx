/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Filter, Star, Wifi, FlameKindling, Armchair, Usb, Briefcase, Cookie, Maximize2, ArrowRight, Clock, Bus, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import { Trip } from '../types';
import { AMENITIES_LIST } from '../data';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

interface SearchResultsProps {
  searchParams: { fromCity: string; toCity: string; date: string; passengers: number };
  onBack: () => void;
  onSelectTrip: (trip: Trip) => void;
  showToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export default function SearchResults({ searchParams, onBack, onSelectTrip, showToast }: SearchResultsProps) {
  const [onlyVip, setOnlyVip] = useState(false);
  const [sortBy, setSortBy] = useState<'price' | 'time' | 'best'>('best');
  const [expandedTripId, setExpandedTripId] = useState<string | null>(null);
  const [liveTrips, setLiveTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch alive trips from Firestore
  useEffect(() => {
    let active = true;
    const fetchTrips = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, 'trips'));
        const tripsList: Trip[] = [];
        
        querySnapshot.forEach((docSnap) => {
          const docData = docSnap.data();
          const amenitiesListMapped = (docData.amenities || []).map((key: string) => {
            return (AMENITIES_LIST as any)[key] || { id: key, name: key, icon: 'Bus' };
          });

          tripsList.push({
            id: docSnap.id,
            operator: docData.company_name || docData.operator || 'مراحل للنقل',
            operatorLogo: docData.operatorLogo || (docData.company_name ? docData.company_name.substring(0, 2) : 'MR'),
            departureTime: docData.departure_time || docData.departureTime || '08:00',
            arrivalTime: docData.arrival_time || docData.arrivalTime || '13:00',
            duration: docData.duration || '5 ساعات',
            fromCity: docData.from_city || docData.fromCity || 'انواكشوط',
            toCity: docData.to_city || docData.toCity || 'انواذيبو',
            price: Number(docData.price) || 800,
            vip: Boolean(docData.vip),
            amenities: amenitiesListMapped,
            type: docData.type || 'direct',
            baggageLimit: docData.baggageLimit || (docData.vip ? 'حقائب 35kg' : 'حقائب 20kg'),
            image: docData.image || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=60',
            availableSeatsCount: Number(docData.available_seats ?? docData.availableSeatsCount ?? 15)
          });
        });

        if (active) {
          setLiveTrips(tripsList);
        }
      } catch (err) {
        console.error('Failed to get trips from Firestore:', err);
        if (active) {
          setLiveTrips([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTrips();
    return () => {
      active = false;
    };
  }, []);

  // Filter & match Mauritanian intercity routes
  const filteredTrips = useMemo(() => {
    let list = liveTrips.filter(
      (trip) =>
        trip.fromCity.trim() === searchParams.fromCity.trim() &&
        trip.toCity.trim() === searchParams.toCity.trim()
    );

    // If no explicit city routes match, fallback to the matched city in any direction or all
    if (list.length === 0 && liveTrips.length > 0) {
      list = liveTrips.filter(
        (trip) =>
          trip.fromCity.trim() === searchParams.fromCity.trim() ||
          trip.toCity.trim() === searchParams.toCity.trim()
      );
    }

    if (list.length === 0) {
      list = liveTrips;
    }

    if (onlyVip) {
      list = list.filter((t) => t.vip);
    }

    if (sortBy === 'price') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'time') {
      list = [...list].sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    }

    return list;
  }, [liveTrips, searchParams.fromCity, searchParams.toCity, onlyVip, sortBy]);

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr);
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  };

  const getAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case 'Wifi':
        return <Wifi className="w-4 h-4" />;
      case 'FlameKindling':
        return <FlameKindling className="w-4 h-4" />;
      case 'Armchair':
        return <Armchair className="w-4 h-4" />;
      case 'Usb':
        return <Usb className="w-4 h-4" />;
      case 'Briefcase':
        return <Briefcase className="w-4 h-4" />;
      case 'Cookie':
        return <Cookie className="w-4 h-4" />;
      case 'Maximize2':
        return <Maximize2 className="w-4 h-4" />;
      default:
        return <Bus className="w-4 h-4" />;
    }
  };

  return (
    <div className="pb-10 font-sans" dir="rtl">
      {/* Top sticky app-bar for travel results */}
      <header className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-rim-gray dark:border-zinc-800 shadow-xs flex items-center justify-between px-4 h-16 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-rim-bg dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
          >
            <ArrowRight className="w-5 h-5 text-rim-green dark:text-rim-gold" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-base md:text-lg font-bold text-rim-green dark:text-rim-gold">
              {searchParams.fromCity} ⇄ {searchParams.toCity}
            </h1>
            <p className="text-[10px] md:text-xs text-on-surface-variant dark:text-zinc-400 font-medium">
              {formatDateString(searchParams.date)} • {searchParams.passengers} مسافر
            </p>
          </div>
        </div>
      </header>

      {/* Filter Chips Bar */}
      <div className="bg-rim-bg dark:bg-zinc-950 px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar items-center border-b border-rim-gray/30 dark:border-zinc-800">
        {/* tune filter capsule */}
        <button
          onClick={() => {
            setOnlyVip(false);
            setSortBy('best');
          }}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full transition-all active:scale-95 cursor-pointer shrink-0 ${
            sortBy === 'best' && !onlyVip
              ? 'bg-rim-green text-white shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-on-surface dark:text-white border border-rim-gray dark:border-zinc-800 hover:bg-rim-gray/20'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          <span>تصفية</span>
        </button>

        <div className="h-5 w-[1px] bg-rim-gray/80 dark:bg-zinc-800 shrink-0"></div>

        {/* price filter capsule */}
        <button
          onClick={() => setSortBy('price')}
          className={`px-4 py-2 text-xs font-bold rounded-full transition-all border shrink-0 cursor-pointer ${
            sortBy === 'price'
              ? 'bg-rim-green text-white border-rim-green'
              : 'bg-white dark:bg-zinc-900 text-on-surface-variant dark:text-zinc-300 border-rim-gray dark:border-zinc-800 hover:bg-rim-gray/20'
          }`}
        >
          السعر
        </button>

        {/* time filter capsule */}
        <button
          onClick={() => setSortBy('time')}
          className={`px-4 py-2 text-xs font-bold rounded-full transition-all border shrink-0 cursor-pointer ${
            sortBy === 'time'
              ? 'bg-rim-green text-white border-rim-green'
              : 'bg-white dark:bg-zinc-900 text-on-surface-variant dark:text-zinc-300 border-rim-gray dark:border-zinc-800 hover:bg-rim-gray/20'
          }`}
        >
          الوقت
        </button>

        {/* VIP capsule premium styling */}
        <button
          onClick={() => setOnlyVip(!onlyVip)}
          className={`px-4 py-2 text-xs font-bold rounded-full transition-all border shrink-0 flex items-center gap-1 cursor-pointer ${
            onlyVip
              ? 'bg-rim-gold text-on-secondary-container border-rim-gold-dark font-extrabold shadow-sm'
              : 'bg-white dark:bg-zinc-900 text-on-surface-variant dark:text-zinc-300 border-rim-gray dark:border-zinc-800 hover:bg-rim-gray/20'
          }`}
        >
          <Star className="w-3.5 h-3.5 fill-rim-gold text-rim-gold-dark" />
          <span>VIP مميز</span>
        </button>
      </div>

      {/* Results Header */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-on-surface dark:text-white font-sans">
            {loading ? 'جاري الاتصال بقاعدة بيانات الناقل الموريتاني...' : `${filteredTrips.length} رحلات متاحة للطلب`}
          </h2>
          {!loading && <span className="text-xs text-on-surface-variant dark:text-zinc-400">الترتيب حسب: الأفضل</span>}
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-rim-green/30 border-t-rim-green rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-rim-green dark:text-rim-gold">مزامنة تذاكر المغادرة والرحلات بين المدن والمحطات...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredTrips.map((trip) => {
              const isVip = trip.vip;
              const isExpanded = expandedTripId === trip.id;
              
              return (
                <div
                  key={trip.id}
                  className={`group relative bg-white dark:bg-zinc-900 border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 ${
                    isVip ? 'border-rim-gold/60' : 'border-rim-gray/50 dark:border-zinc-800'
                  }`}
                >
                  {/* VIP Flag Banner */}
                  {isVip && (
                    <div className="absolute top-0 right-0 bg-rim-gold text-rim-gold-dark px-5 py-1 rounded-bl-2xl text-xs font-bold z-10 shadow-xs">
                      خـيـار VIP المميز
                    </div>
                  )}

                  {/* Primary Card body */}
                  <div className="p-5 flex flex-col md:flex-row gap-5 md:items-center">
                    
                    {/* Brand Visual Image */}
                    <div className="w-full md:w-48 h-32 md:h-36 rounded-xl overflow-hidden bg-rim-bg dark:bg-zinc-800 relative shrink-0">
                      <img
                        src={trip.image}
                        alt={trip.operator}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-rim-green/80 via-transparent to-transparent"></div>
                      <div className="absolute bottom-3 right-3 text-white">
                        <p className="text-[10px] opacity-75">الناقل الوطني</p>
                        <p className="text-sm font-bold">{trip.operator}</p>
                      </div>
                    </div>

                    {/* Journey Details Block */}
                    <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      
                      {/* From Time / To Time timeline */}
                      <div className="flex justify-between md:col-span-2 items-center px-2">
                        {/* From */}
                        <div className="text-center">
                          <p className="text-2xl font-black text-on-surface dark:text-white font-sans">{trip.departureTime}</p>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-400 font-bold">{trip.fromCity}</p>
                        </div>

                        {/* Line */}
                        <div className="flex-grow flex flex-col items-center px-4">
                          <p className="text-[10px] text-on-surface-variant/80 dark:text-zinc-400 mb-1 font-medium">{trip.duration}</p>
                          <div className="relative w-full h-[2px] bg-rim-gray dark:bg-zinc-800">
                            <div className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-rim-green"></div>
                            <div className="absolute -top-1 left-0 w-2 h-2 rounded-full border-2 border-rim-green bg-white dark:bg-zinc-900"></div>
                            <div className="absolute left-1/2 -translate-x-1/2 -top-3.5 bg-white dark:bg-zinc-900 px-1.5 text-rim-green/80 dark:text-rim-gold">
                              <Bus className="w-4 h-4" />
                            </div>
                          </div>
                          <p className="text-[10px] text-rim-green dark:text-rim-gold font-bold mt-1">مباشر</p>
                        </div>

                        {/* To */}
                        <div className="text-center">
                          <p className="text-2xl font-black text-on-surface dark:text-white font-sans">{trip.arrivalTime}</p>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-400 font-bold">{trip.toCity}</p>
                        </div>
                      </div>

                      {/* Price and Action Button */}
                      <div className="border-t md:border-t-0 md:border-r border-rim-gray/50 dark:border-zinc-800 pt-4 md:pt-0 md:pr-5 flex flex-col items-center md:items-end justify-center">
                        <div className="flex items-baseline gap-1 mb-2">
                          <span className="text-3xl font-black text-rim-green dark:text-rim-gold font-sans">{trip.price}</span>
                          <span className="text-xs text-on-surface-variant dark:text-zinc-400 font-bold">أوقية</span>
                        </div>
                        
                        <div className="w-full flex md:flex-col gap-2">
                          <button
                            onClick={() => onSelectTrip(trip)}
                            className="flex-1 w-full py-2.5 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl text-sm shadow-xs transition-transform active:scale-95 duration-75 cursor-pointer text-center"
                          >
                            حجز الآن
                          </button>
                          
                          <button
                            onClick={() => setExpandedTripId(isExpanded ? null : trip.id)}
                            className="px-3 border border-rim-gray dark:border-zinc-800 text-on-surface-variant dark:text-zinc-300 rounded-xl flex items-center justify-center hover:bg-rim-bg dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            title="تفاصيل إضافية"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Amenities Strip */}
                  <div className="bg-rim-bg/60 dark:bg-zinc-850 px-5 py-2 flex gap-x-4 gap-y-2 border-t border-rim-gray/30 dark:border-zinc-800 flex-wrap items-center shrink-0">
                    {trip.amenities.map((amenity) => (
                      <div key={amenity.id} className="flex items-center gap-1 text-on-surface-variant/80 dark:text-zinc-400 text-xs font-medium">
                        <span className="text-rim-green dark:text-rim-gold shrink-0">{getAmenityIcon(amenity.icon)}</span>
                        <span>{amenity.name}</span>
                      </div>
                    ))}
                    <div className="mr-auto text-[10px] text-on-surface-variant dark:text-zinc-400 bg-rim-gray/45 dark:bg-zinc-800 px-2 py-0.5 rounded-full font-medium">
                      {trip.baggageLimit}
                    </div>
                  </div>

                  {/* Expanded Travel details widget */}
                  {isExpanded && (
                    <div className="bg-rim-bg/30 dark:bg-zinc-950 p-5 border-t border-rim-gray/50 dark:border-zinc-800 space-y-3">
                      <h4 className="text-sm font-bold text-rim-green dark:text-rim-gold font-sans">معلومات إضافية عن الرحلة</h4>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-rim-gray/45 dark:border-zinc-800 space-y-1">
                          <p className="text-on-surface-variant/80 dark:text-zinc-400 font-bold">المحطة وساعة الانطلاق:</p>
                          <p className="font-semibold text-on-surface dark:text-white">مبنى النقل الجديد - نواكشوط وسط المدينة</p>
                        </div>
                        <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-rim-gray/45 dark:border-zinc-800 space-y-1">
                          <p className="text-on-surface-variant/80 dark:text-zinc-400 font-bold">موقع الوصول والمحطة:</p>
                          <p className="font-semibold text-on-surface dark:text-white">محطة النقل الدولية - نواذيبو الشارع الرئيسي</p>
                        </div>
                        <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-rim-gray/45 dark:border-zinc-800 space-y-1">
                          <p className="text-on-surface-variant/80 dark:text-zinc-400 font-bold">شروط تعديل وإلغاء الحجز:</p>
                          <p className="font-semibold text-rim-gold-dark">تعديل مجاني حتى 4 ساعات قبل موعد انطلاق الحافلة</p>
                        </div>
                        <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-rim-gray/45 dark:border-zinc-800 space-y-1">
                          <p className="text-on-surface-variant/80 dark:text-zinc-400 font-bold">الدرجة وموديل المركبة:</p>
                          <p className="font-semibold text-on-surface dark:text-white">بولمان VIP حديثة {isVip ? '(أحدث جيل فئة رجال الأعمال)' : '(فئة قياسية مكيفة)'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}

            {filteredTrips.length === 0 && (
              <div className="bg-white dark:bg-zinc-900 border border-rim-gray/50 dark:border-zinc-800 rounded-2xl p-10 text-center space-y-2">
                <Bus className="w-12 h-12 text-on-surface-variant/50 mx-auto" />
                <p className="font-bold text-on-surface dark:text-white">لا تتوفر حافلات مطابقة للبحث حالياً</p>
                <p className="text-xs text-on-surface-variant dark:text-zinc-400">يرجى تغيير فلاتر التصفية أو اختيار يوم آخر</p>
              </div>
            )}
          </div>
        )}

        {/* Load more button */}
        {!loading && (
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                if (showToast) {
                  showToast('لقد تم تحميل وعرض جميع الرحلات المتاحة لليوم بنجاح!', 'info');
                }
              }}
              className="px-6 py-2.5 bg-white dark:bg-zinc-900 border border-rim-gray dark:border-zinc-800 text-on-surface-variant dark:text-zinc-300 rounded-full text-xs font-bold hover:bg-rim-gray/25 transition-all active:scale-95 cursor-pointer"
            >
              عرض المزيد من الرحلات المتاحة
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
