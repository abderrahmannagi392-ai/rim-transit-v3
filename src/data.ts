/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Trip } from './types';

export const CITIES = [
  'انواكشوط',
  'انواذيبو',
  'أطار',
  'روصو',
  'ازويرات',
  'كيفه',
  'كيهيدي',
  'تجكجة',
  'النعمة'
];

export const AMENITIES_LIST = {
  wifi: { id: 'wifi', name: 'واي فاي مجاني', icon: 'Wifi' },
  ac: { id: 'ac', name: 'تكييف ممتاز', icon: 'FlameKindling' }, // We'll map them to Lucide icons
  seats: { id: 'seats', name: 'مقاعد فاخرة', icon: 'Armchair' },
  usb: { id: 'usb', name: 'شحن USB', icon: 'Usb' },
  snack: { id: 'snack', name: 'وجبة خفيفة', icon: 'Cookie' },
  space: { id: 'space', name: 'مساحة إضافية للمقعد', icon: 'Maximize2' },
  suitcase: { id: 'suitcase', name: 'حقائب 20kg', icon: 'Briefcase' }
};

export const POPULAR_DESTINATIONS = [
  {
    id: 'dest_1',
    name: 'انواذيبو',
    price: 400,
    rating: 4.9,
    description: 'استمتع بشواطئ العاصمة الاقتصادية والجو المعتدل الهادئ.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXu1ljRnwQ7V2KUpbDRy7AbWkKL4INs2sd1cjuwobgKAFtbRAmSewIHYVKxU7614HOn3SzuA0OosYvz0yA3ocTmA0ySpNQVJbfYIjMtb1gggMIsMNYqSEfDQum_dhQZ0fUdIj6g7cNPtBn6rMkF-H9B20nPlZYbIz183u5QYeV9ZUSFKjRK1alKGlwML4_9EX2btqHAPrwSXQcX-4-s083WzGEvnjNFHfQM2QaHGTeUEKQ2bQhgpoUtj',
    duration: '5 ساعات',
    amenity: 'واي فاي مجاني'
  },
  {
    id: 'dest_2',
    name: 'ازويرات',
    price: 600,
    rating: 4.7,
    description: 'اكتشف قلب الصناعة الموريتانية وتجربة قطار الصحراء التاريخي الأطول عالمياً.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWtnUXv7waaqRV6enfP9qRHjT-IbGTXAhFa_M4_DN4izgJSXK6IQVy1Jstin77z551Z5ae1pqJUGzS_S0Hx1HrAOZpUfy-gd4auGwqG5h8SomZWI3aWL9RscB9I6iC4A8hPgwJ6eDwTArwMDJYsEhVsENzyTwiIJb2bCi-EqsInyQhmEYTDeote44A2k7nBcwwqDG4t7_roqdRiDxXJTDkNIyxbdhhWRoJVzzpLZa8O32_QI-k3bUr',
    duration: '10 ساعات',
    amenity: 'مقاعد مريحة'
  },
  {
    id: 'dest_3',
    name: 'أطار',
    price: 350,
    rating: 4.8,
    description: 'بوابة التاريخ والطبيعة الخلابة في هضاب آدرار، وواحات شنقيط الأثرية.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDxP1rUrFJS0zJOzi6dYh26MPSzzqdeBOfIifq6pxPzMYrxE16lxcRJ-UDKRhnDS8jPTM53ToJl8v9SXIL67MAGYc6tHhcwlxapAVsTz79akh3W-TRp7ptAxCXeVSwUMfa_4oxKQZkUi4u_Xn8KcPalC_FspzUjoAF9PxQQXypCco3lkLFynXM5rFbsWcLyWUsacXnuwa5tEmyS4vDw5JF2zfuKR8SC1BHMHdjMlsXDoJc2OaahMUX1',
    duration: '6 ساعات',
    amenity: 'تكييف ممتاز'
  }
];

export const TRIPS_DATA: Trip[] = [
  {
    id: 'trip_1',
    operator: 'صحارى إكسبريس',
    operatorLogo: 'SE',
    departureTime: '08:00',
    arrivalTime: '13:30',
    duration: '5 ساعات 30 دقيقة',
    fromCity: 'انواكشوط',
    toCity: 'انواذيبو',
    price: 1200,
    vip: true,
    amenities: [
      AMENITIES_LIST.wifi,
      AMENITIES_LIST.ac,
      AMENITIES_LIST.seats,
      AMENITIES_LIST.usb
    ],
    type: 'direct',
    baggageLimit: 'حقائب 30kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVthUj55rF3JLUidaA9av2Uc4Hbjsd--3cB3AqLXUCMKbcaCbwkbmRUlVGquWOVeRdVfTokO046lhZnj5UwkVV6UmJxjqQLA6KlP70LUdk5N0Wx6BzRAumP77bFO4Ziy90Q4aDaDD_rruMGhJYsWNO34R0WaX-y90n3fsp40_7M8ADqoXIlQZ3DU1oYhCol1saB1J-HaolivEBUm5IH2BWqXp-usT3lwoLwlMp1kNa5hlkAtHr2B6n',
    availableSeatsCount: 14
  },
  {
    id: 'trip_2',
    operator: 'موريتانيا لوجستيك',
    operatorLogo: 'ML',
    departureTime: '10:15',
    arrivalTime: '16:15',
    duration: '6 ساعات',
    fromCity: 'انواكشوط',
    toCity: 'انواذيبو',
    price: 850,
    vip: false,
    amenities: [
      AMENITIES_LIST.ac,
      AMENITIES_LIST.suitcase
    ],
    type: 'direct',
    baggageLimit: 'حقائب 20kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuboQ3JpEXT81adcFm-cSZv2DCV9qeD0GJtGb5402K53jFQIxVIaJC4p12okQsk-9x_V5vnZtm75CKDdiZFkOuEy_hDoOCkWRGaNUglvsUAki4-G1PkTX7aofwb8-B2sVWfK0Lx-oAwr9WC_72oK9IDMOsNNjC5X8DJsGpdXNteTdyuHaDnZ-PIY2MY-3xagGGvkaX4vo41TWBYcfLSh26LnU_KWmKpZ3TI4oBL6l4eNmu8lBeKy7F',
    availableSeatsCount: 22
  },
  {
    id: 'trip_3',
    operator: 'الساحل الملكي',
    operatorLogo: 'RC',
    departureTime: '14:00',
    arrivalTime: '19:00',
    duration: '5 ساعات',
    fromCity: 'انواكشوط',
    toCity: 'انواذيبو',
    price: 1450,
    vip: true,
    amenities: [
      AMENITIES_LIST.snack,
      AMENITIES_LIST.space,
      AMENITIES_LIST.wifi,
      AMENITIES_LIST.ac
    ],
    type: 'fast',
    baggageLimit: 'حقائب 35kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCrrP_L6etdPvJB6dKVBpiv3N3qtPe4ThFSB3GNYeNXjyyK7DAqbAeCHF9lracU71xCqkvYk_XHKf6YC1e3F2lOduNHUU3KzvmDgRuWKFiIasuO_4s42FdCy4bVpC-5ec9H5PmWl5j8gHtkAjicDVApojO41IOK_-TZUEifexPBLMPhFu7moGA_Vt08zTJjJGKKYa8v8ftEEXEdFcoUZaSj4BDNo25a96gzvrSyJ355YIqdabmcoJh8',
    availableSeatsCount: 8
  },
  // Extra trips to populate other Mauritanian city routes realistically!
  {
    id: 'trip_4',
    operator: 'صحارى إكسبريس',
    operatorLogo: 'SE',
    departureTime: '07:30',
    arrivalTime: '13:30',
    duration: '6 ساعات',
    fromCity: 'انواكشوط',
    toCity: 'أطار',
    price: 1100,
    vip: true,
    amenities: [
      AMENITIES_LIST.wifi,
      AMENITIES_LIST.ac,
      AMENITIES_LIST.seats
    ],
    type: 'direct',
    baggageLimit: 'حقائب 30kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDxP1rUrFJS0zJOzi6dYh26MPSzzqdeBOfIifq6pxPzMYrxE16lxcRJ-UDKRhnDS8jPTM53ToJl8v9SXIL67MAGYc6tHhcwlxapAVsTz79akh3W-TRp7ptAxCXeVSwUMfa_4oxKQZkUi4u_Xn8KcPalC_FspzUjoAF9PxQQXypCco3lkLFynXM5rFbsWcLyWUsacXnuwa5tEmyS4vDw5JF2zfuKR8SC1BHMHdjMlsXDoJc2OaahMUX1',
    availableSeatsCount: 12
  },
  {
    id: 'trip_5',
    operator: 'موريتانيا لوجستيك',
    operatorLogo: 'ML',
    departureTime: '09:00',
    arrivalTime: '15:30',
    duration: '6 ساعات ونصف',
    fromCity: 'انواكشوط',
    toCity: 'أطار',
    price: 800,
    vip: false,
    amenities: [
      AMENITIES_LIST.ac,
      AMENITIES_LIST.suitcase
    ],
    type: 'direct',
    baggageLimit: 'حقائب 20kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuboQ3JpEXT81adcFm-cSZv2DCV9qeD0GJtGb5402K53jFQIxVIaJC4p12okQsk-9x_V5vnZtm75CKDdiZFkOuEy_hDoOCkWRGaNUglvsUAki4-G1PkTX7aofwb8-B2sVWfK0Lx-oAwr9WC_72oK9IDMOsNNjC5X8DJsGpdXNteTdyuHaDnZ-PIY2MY-3xagGGvkaX4vo41TWBYcfLSh26LnU_KWmKpZ3TI4oBL6l4eNmu8lBeKy7F',
    availableSeatsCount: 18
  },
  {
    id: 'trip_6',
    operator: 'الساحل الملكي',
    operatorLogo: 'RC',
    departureTime: '06:00',
    arrivalTime: '16:00',
    duration: '10 ساعات',
    fromCity: 'انواكشوط',
    toCity: 'ازويرات',
    price: 1800,
    vip: true,
    amenities: [
      AMENITIES_LIST.snack,
      AMENITIES_LIST.space,
      AMENITIES_LIST.wifi,
      AMENITIES_LIST.ac
    ],
    type: 'direct',
    baggageLimit: 'حقائب 35kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWtnUXv7waaqRV6enfP9qRHjT-IbGTXAhFa_M4_DN4izgJSXK6IQVy1Jstin77z551Z5ae1pqJUGzS_S0Hx1HrAOZpUfy-gd4auGwqG5h8SomZWI3aWL9RscB9I6iC4A8hPgwJ6eDwTArwMDJYsEhVsENzyTwiIJb2bCi-EqsInyQhmEYTDeote44A2k7nBcwwqDG4t7_roqdRiDxXJTDkNIyxbdhhWRoJVzzpLZa8O32_QI-k3bUr',
    availableSeatsCount: 10
  },
  {
    id: 'trip_7',
    operator: 'صحارى إكسبريس',
    operatorLogo: 'SE',
    departureTime: '08:30',
    arrivalTime: '11:30',
    duration: '3 ساعات',
    fromCity: 'انواكشوط',
    toCity: 'روصو',
    price: 600,
    vip: false,
    amenities: [
      AMENITIES_LIST.ac,
      AMENITIES_LIST.usb
    ],
    type: 'direct',
    baggageLimit: 'حقائب 25kg',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVthUj55rF3JLUidaA9av2Uc4Hbjsd--3cB3AqLXUCMKbcaCbwkbmRUlVGquWOVeRdVfTokO046lhZnj5UwkVV6UmJxjqQLA6KlP70LUdk5N0Wx6BzRAumP77bFO4Ziy90Q4aDaDD_rruMGhJYsWNO34R0WaX-y90n3fsp40_7M8ADqoXIlQZ3DU1oYhCol1saB1J-HaolivEBUm5IH2BWqXp-usT3lwoLwlMp1kNa5hlkAtHr2B6n',
    availableSeatsCount: 16
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'not_1',
    title: 'تأكيد الحجز بنجاح',
    body: 'تم تأكيد حجز رحلتك رقم RT-3029 بنجاح. تذكرتك جاهزة الآن في قسم "حجوزاتي".',
    time: 'منذ ساعتين',
    read: false,
    type: 'success'
  },
  {
    id: 'not_2',
    title: 'تحديث منصة الحافلات',
    body: 'يرجى العلم أن قطار/حافلة صحارى إكسبريس المتجهة إلى نواذيبو اليوم ستنطلق من الرصيف رقم 2 الأساسي.',
    time: 'منذ 5 ساعات',
    read: true,
    type: 'info'
  },
  {
    id: 'not_3',
    title: 'خصومات الصيف على تذاكر VIP',
    body: 'احصل على خصم 10% عند الحجز لثلاث تذاكر أو أكثر في درجات فخمة.',
    time: 'منذ يوم',
    read: true,
    type: 'info'
  }
];
