/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, getDocs, doc, setDoc, query, limit } from 'firebase/firestore';

export async function seedFirebaseDatabase() {
  try {
    // 1. Check if cities are empty
    const citiesCol = collection(db, 'cities');
    const citiesSnap = await getDocs(query(citiesCol, limit(1)));
    
    if (citiesSnap.empty) {
      console.log('Seeding cities collection...');
      const citiesList = [
        { id: 'NKC', code: 'NKC', name_ar: 'انواكشوط' },
        { id: 'NDB', code: 'NDB', name_ar: 'انواذيبو' },
        { id: 'ROS', code: 'ROS', name_ar: 'روصو' },
        { id: 'ATR', code: 'ATR', name_ar: 'أطار' },
        { id: 'KFA', code: 'KFA', name_ar: 'كيفة' },
        { id: 'KED', code: 'KED', name_ar: 'كيهيدي' },
        { id: 'ZRT', code: 'ZRT', name_ar: 'ازويرات' },
        { id: 'AIO', code: 'AIO', name_ar: 'عيون العتروس' },
        { id: 'NEM', code: 'NEM', name_ar: 'النعمة' },
        { id: 'TID', code: 'TID', name_ar: 'تجكجة' }
      ];

      for (const city of citiesList) {
        await setDoc(doc(db, 'cities', city.id), {
          code: city.code,
          name_ar: city.name_ar
        });
      }
    }

    // 2. Check if transport companies are empty
    const companiesCol = collection(db, 'transport_companies');
    const companiesSnap = await getDocs(query(companiesCol, limit(1)));

    if (companiesSnap.empty) {
      console.log('Seeding transport companies...');
      const companies = [
        { id: 'co_sahara', name: 'صحارى إكسبريس', phone: '36123456', license_number: 'LIC-RIM-102', rating: 4.9, active: true },
        { id: 'co_mauritania', name: 'موريتانيا لوجستيك', phone: '45233212', license_number: 'LIC-RIM-205', rating: 4.6, active: true },
        { id: 'co_royal', name: 'الساحل الملكي', phone: '22119933', license_number: 'LIC-RIM-301', rating: 4.8, active: true }
      ];

      for (const c of companies) {
        await setDoc(doc(db, 'transport_companies', c.id), {
          name: c.name,
          phone: c.phone,
          license_number: c.license_number,
          rating: c.rating,
          active: c.active
        });
      }
    }

    // 3. Check if trips are empty
    const tripsCol = collection(db, 'trips');
    const tripsSnap = await getDocs(query(tripsCol, limit(1)));

    if (tripsSnap.empty) {
      console.log('Seeding trips...');
      const tripList = [
        {
          id: 'trip_1',
          from_city: 'انواكشوط',
          to_city: 'انواذيبو',
          company_name: 'صحارى إكسبريس',
          company_id: 'co_sahara',
          bus_id: 'bus_sh_1',
          departure_time: '08:00',
          arrival_time: '13:30',
          duration: '5 ساعات 30 دقيقة',
          price: 1200,
          vip: true,
          amenities: ['wifi', 'ac', 'seats', 'usb'],
          available_seats: 14,
          status: 'active'
        },
        {
          id: 'trip_2',
          from_city: 'انواكشوط',
          to_city: 'انواذيبو',
          company_name: 'موريتانيا لوجستيك',
          company_id: 'co_mauritania',
          bus_id: 'bus_ml_1',
          departure_time: '10:15',
          arrival_time: '16:15',
          duration: '6 ساعات',
          price: 850,
          vip: false,
          amenities: ['ac', 'suitcase'],
          available_seats: 22,
          status: 'active'
        },
        {
          id: 'trip_3',
          from_city: 'انواكشوط',
          to_city: 'انواذيبو',
          company_name: 'الساحل الملكي',
          company_id: 'co_royal',
          bus_id: 'bus_rc_1',
          departure_time: '14:00',
          arrival_time: '19:00',
          duration: '5 ساعات',
          price: 1450,
          vip: true,
          amenities: ['snack', 'space', 'wifi', 'ac'],
          available_seats: 8,
          status: 'active'
        },
        {
          id: 'trip_4',
          from_city: 'انواكشوط',
          to_city: 'أطار',
          company_name: 'صحارى إكسبريس',
          company_id: 'co_sahara',
          bus_id: 'bus_sh_2',
          departure_time: '07:30',
          arrival_time: '13:30',
          duration: '6 ساعات',
          price: 1100,
          vip: true,
          amenities: ['wifi', 'ac', 'seats'],
          available_seats: 12,
          status: 'active'
        },
        {
          id: 'trip_5',
          from_city: 'انواكشوط',
          to_city: 'أطار',
          company_name: 'موريتانيا لوجستيك',
          company_id: 'co_mauritania',
          bus_id: 'bus_ml_2',
          departure_time: '09:00',
          arrival_time: '15:30',
          duration: '6 ساعات ونصف',
          price: 800,
          vip: false,
          amenities: ['ac', 'suitcase'],
          available_seats: 18,
          status: 'active'
        },
        {
          id: 'trip_6',
          from_city: 'انواكشوط',
          to_city: 'ازويرات',
          company_name: 'الساحل الملكي',
          company_id: 'co_royal',
          bus_id: 'bus_rc_2',
          departure_time: '06:00',
          arrival_time: '16:00',
          duration: '10 ساعات',
          price: 1800,
          vip: true,
          amenities: ['snack', 'space', 'wifi', 'ac'],
          available_seats: 10,
          status: 'active'
        },
        {
          id: 'trip_7',
          from_city: 'انواكشوط',
          to_city: 'روصو',
          company_name: 'صحارى إكسبريس',
          company_id: 'co_sahara',
          bus_id: 'bus_sh_3',
          departure_time: '08:30',
          arrival_time: '11:30',
          duration: '3 ساعات',
          price: 600,
          vip: false,
          amenities: ['ac', 'usb'],
          available_seats: 16,
          status: 'active'
        }
      ];

      for (const trip of tripList) {
        await setDoc(doc(db, 'trips', trip.id), trip);
      }
    }

    console.log('Firebase Seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  }
}
