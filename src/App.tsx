/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Home as HomeIcon, Ticket, Bell, PersonStanding, Star, Globe, ShieldCheck, Moon, Sun, ArrowRight, User, CheckCircle } from 'lucide-react';
import { Trip, Traveler, Booking, AppNotification } from './types';
import { INITIAL_NOTIFICATIONS } from './data';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut, sendEmailVerification } from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, getDoc, runTransaction } from 'firebase/firestore';

// Screens
import Splash from './components/Splash';
import Onboarding from './components/Onboarding';
import LoginRegister from './components/LoginRegister';
import Home from './components/Home';
import SearchResults from './components/SearchResults';
import SeatSelection from './components/SeatSelection';
import PassengerInfo from './components/PassengerInfo';
import Payment from './components/Payment';
import Confirmation from './components/Confirmation';
import MyTickets from './components/MyTickets';
import Notifications from './components/Notifications';
import Profile from './components/Profile';
import VerifyEmailPage from './components/VerifyEmailPage';
import VerifyPhonePage from './components/VerifyPhonePage';

export default function App() {
  // Screen and session states
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'onboarding' | 'login' | 'dashboard'>('splash');
  const [activeTab, setActiveTab] = useState<'home' | 'tickets' | 'notifications' | 'profile'>('home');
  const [user, setUser] = useState<{ name: string; phone: string; email: string; uid?: string } | null>(null);
  const [isEmailUnverified, setIsEmailUnverified] = useState(false);
  const [isPhoneUnverified, setIsPhoneUnverified] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  // Dialog and premium Toast states
  const [dialog, setDialog] = useState<{
    title: string;
    message: string;
    type?: 'confirm' | 'alert';
    onConfirm: () => void;
    onCancel?: () => void;
  } | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'info' | 'error';
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Flow states
  const [searchParams, setSearchParams] = useState({
    fromCity: 'انواكشوط',
    toCity: 'انواذيبو',
    date: new Date().toISOString().split('T')[0],
    passengers: 1
  });
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');

  // Persistent States
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [lang, setLang] = useState<'ar' | 'fr'>('ar');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Restore states on load & Listen to live auth session
  useEffect(() => {
    // 1. Check local configs
    const savedLang = localStorage.getItem('rim_lang');
    if (savedLang === 'fr' || savedLang === 'ar') {
      setLang(savedLang);
    }

    const savedDark = localStorage.getItem('rim_dark') === 'true';
    setDarkMode(savedDark);

    // 2. Local Fallbacks
    const savedBookings = localStorage.getItem('rim_bookings');
    if (savedBookings) {
      setBookings(JSON.parse(savedBookings));
    }
    const savedNotifications = localStorage.getItem('rim_notifications');
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    } else {
      setNotifications(INITIAL_NOTIFICATIONS as AppNotification[]);
    }

    // 3. Register real-time Firebase auth state change listener
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setFirebaseError(null);
        
        // Force reload user metadata in background
        try {
          await firebaseUser.reload();
        } catch (reloadErr) {
          console.warn("Could not reload firebase user metadata:", reloadErr);
        }

        // Determine defaults based on authentication provider
        const isGoogleUser = firebaseUser.providerData.some((p) => p.providerId === 'google.com' || p.providerId === 'google');
        const isPhoneUser = firebaseUser.providerData.some((p) => p.providerId === 'phone');

        let emailVerified = isGoogleUser; // Auto-verified for trusted Google accounts
        let phoneVerified = isPhoneUser;  // Auto-verified if signed in direct via phone SMS
        let dbPhone = '';
        let dbName = firebaseUser.displayName || 'مسافر موريتاني';

        // Retrieve real-time verification flags directly from Firestore database
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            if (data.emailVerified === true) {
              emailVerified = true;
            }
            if (data.phoneVerified === true) {
              phoneVerified = true;
            }
            dbPhone = data.phone || data.phoneNumber || '';
            dbName = data.name || data.displayName || dbName;
          }
        } catch (dbErr: any) {
          console.error("Could not retrieve verification document status from Firestore database:", dbErr);
          setFirebaseError('تعذر الاتصال بقواعد بيانات Firebase السحابية لتأكيد حالة حساب المسافر الخاص بكم. يرجى مراجعة اتصال الإنترنت الخاص بك والمحاولة لاحقاً.');
          return;
        }

        // Apply strict verification gates based on Firestore records
        // Email is the primary, phone is fallback/optional. If either is verified, bypass.
        setIsEmailUnverified(!emailVerified && !phoneVerified);
        setIsPhoneUnverified(false);

        // Define user's phone, email and details for UI state sync
        let name = dbName || firebaseUser.displayName || 'مسافر موريتاني';
        let phone = firebaseUser.phoneNumber || dbPhone || '';
        let email = firebaseUser.email || '';

        // If both are fully verified, auto-initialize / update Firestore user model
        if (emailVerified && phoneVerified) {
          try {
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            await setDoc(userDocRef, {
              uid: firebaseUser.uid,
              email: email,
              phoneNumber: phone,
              displayName: name,
              emailVerified: true,
              phoneVerified: true,
              createdAt: new Date().toISOString()
            }, { merge: true });
          } catch (wrErr) {
            console.error("Failed to sync Firestore users collection profile:", wrErr);
          }
        }

        const localUserStr = localStorage.getItem('rim_user');
        if (localUserStr) {
          try {
            const parsed = JSON.parse(localUserStr);
            if (parsed && parsed.uid === firebaseUser.uid) {
              name = parsed.name || name;
              phone = parsed.phone || phone;
              email = parsed.email || email;
            }
          } catch (e) {}
        }

        const activeUser = { name, phone, email, uid: firebaseUser.uid };
        setUser(activeUser);
        localStorage.setItem('rim_user', JSON.stringify(activeUser));
        setCurrentScreen('dashboard');

        // Fetch bookings asynchronously
        try {
          const qBookings = query(collection(db, 'bookings'), where('user_id', '==', firebaseUser.uid));
          const snapBookings = await getDocs(qBookings);
          const listBookings: Booking[] = [];
          
          snapBookings.forEach((bDoc) => {
            const bData = bDoc.data();
            listBookings.push({
              id: bDoc.id,
              trip: bData.trip,
              travelDate: bData.travelDate || bData.travel_date,
              travelers: bData.travelers,
              selectedSeats: bData.seats || bData.selectedSeats || [],
              totalPrice: Number(bData.total_price || bData.totalPrice),
              status: bData.status || 'confirmed',
              paymentMethod: bData.paymentMethod || bData.payment_method || 'bankily',
              invoiceNumber: bData.invoiceNumber || bData.invoice_number || bDoc.id,
              qrcode: bData.qrcode || bData.qr_code || ''
            });
          });

          if (listBookings.length > 0) {
            setBookings(listBookings);
            localStorage.setItem('rim_bookings', JSON.stringify(listBookings));
          }
        } catch (err) {
          console.warn("Could not query bookings asynchronously (might be offline/timeout):", err);
        }

        // Fetch notifications asynchronously
        try {
          const qNots = query(collection(db, 'notifications'), where('user_id', '==', firebaseUser.uid));
          const snapNots = await getDocs(qNots);
          const listNots: AppNotification[] = [];

          snapNots.forEach((nDoc) => {
            const nData = nDoc.data();
            listNots.push({
              id: nDoc.id,
              title: nData.title,
              body: nData.message || nData.body || '',
              time: nData.time || 'الآن',
              read: Boolean(nData.read),
              type: nData.type || 'info'
            });
          });

          if (listNots.length > 0) {
            setNotifications(listNots);
            localStorage.setItem('rim_notifications', JSON.stringify(listNots));
          }
        } catch (err) {
          console.warn("Could not query notifications asynchronously (might be offline/timeout):", err);
        }

        // 4. Background seed initializer to support live query sandbox
        // Since user is now authenticated and signed in, seed writes have full permissions.
        import('./firebaseSeed').then(({ seedFirebaseDatabase }) => {
          seedFirebaseDatabase();
        }).catch(err => console.error("Failed to load seeding utility:", err));

      } else {
        // Logged out
        setUser(null);
        localStorage.removeItem('rim_user');
      }
    });

    return () => unsubscribe();
  }, []);

  // Save utility helpers
  const saveUser = (u: typeof user) => {
    setUser(u);
    if (u) {
      localStorage.setItem('rim_user', JSON.stringify(u));
    } else {
      localStorage.removeItem('rim_user');
    }
  };

  const saveBookings = (newBookings: Booking[]) => {
    setBookings(newBookings);
    localStorage.setItem('rim_bookings', JSON.stringify(newBookings));
  };

  const saveNotifications = (newNots: AppNotification[]) => {
    setNotifications(newNots);
    localStorage.setItem('rim_notifications', JSON.stringify(newNots));
  };

  // Nav actions
  const handleLoginSuccess = (usr: { name: string; phone: string; email: string; uid?: string }) => {
    saveUser(usr);
    setCurrentScreen('dashboard');
    setActiveTab('home');

    // Add safety welcome notification dynamically in state
    const welcomeNot: AppNotification = {
      id: `welcome-${Date.now()}`,
      title: 'أهلاً بك في تطبيق RIM Transit',
      body: `مرحباً ${usr.name}. تم تسجيل دخولك بنجاح للناقل الموريتاني الفاخر. نتمنى لك رحلات سعيدة مريحة.`,
      time: 'الآن',
      read: false,
      type: 'success'
    };
    saveNotifications([welcomeNot, ...notifications]);
  };

  const handleDestinationClick = (city: string) => {
    setSearchParams((prev) => ({
      ...prev,
      toCity: city
    }));
  };

  const handleTripSearch = (params: typeof searchParams) => {
    setSearchParams(params);
    setSelectedTrip(null);
    setSelectedSeats([]);
    // Direct slide transition to results panel within home tab!
    setSelectedTrip(null);
  };

  const handleCancelBooking = (bookingId: string) => {
    setDialog({
      title: 'إلغاء حجز التذكرة',
      message: 'هل أنت متأكد من إلغاء هذا الحجز؟ سوف يتم إرجاع المبلغ لـ رصيدك المالي تلقائياً على الفور.',
      type: 'confirm',
      onConfirm: async () => {
        const bookingToCancel = bookings.find((b) => b.id === bookingId);
        const updated = bookings.map((b) => {
          if (b.id === bookingId) {
            return { ...b, status: 'cancelled' as const };
          }
          return b;
        });
        saveBookings(updated);

        if (auth.currentUser) {
          try {
            await updateDoc(doc(db, 'bookings', bookingId), { status: 'cancelled' });

            if (bookingToCancel) {
              const tripId = bookingToCancel.trip.id;
              const releasedSeats = bookingToCancel.selectedSeats;

              // Release occupied seats on Firestore atomically
              await runTransaction(db, async (transaction) => {
                const seatsDocRef = doc(db, 'trip_seats', tripId);
                const seatsDoc = await transaction.get(seatsDocRef);
                if (seatsDoc.exists()) {
                  const currentOccupied = seatsDoc.data().occupied || [];
                  const updatedOccupied = currentOccupied.filter((s: string) => !releasedSeats.includes(s));
                  transaction.update(seatsDocRef, { occupied: updatedOccupied });
                }

                const tripDocRef = doc(db, 'trips', tripId);
                const tripDoc = await transaction.get(tripDocRef);
                if (tripDoc.exists()) {
                  const currentSeatsCount = Number(tripDoc.data().available_seats ?? tripDoc.data().availableSeatsCount ?? 15);
                  transaction.update(tripDocRef, {
                    available_seats: currentSeatsCount + releasedSeats.length
                  });
                }
              });
            }
          } catch (err) {
            console.error('Failed to cancel booking on Firestore:', err);
          }
        }

        // Notify
        const cancelNot: AppNotification = {
          id: `cancel-${Date.now()}`,
          title: 'تم إلغاء التذكرة بنجاح',
          body: 'تم إلغاء حجزك المتجه للولايات وإعادة رصيد التذاكر إلى محفظتك بنجاح.',
          time: 'الآن',
          read: false,
          type: 'alert'
        };
        
        const updatedNots = [cancelNot, ...notifications];
        saveNotifications(updatedNots);

        if (auth.currentUser) {
          try {
            await setDoc(doc(db, 'notifications', cancelNot.id), {
              user_id: auth.currentUser.uid,
              title: cancelNot.title,
              message: cancelNot.body,
              read: false,
              createdAt: new Date().toISOString()
            });
          } catch (err) {
            console.error('Failed to write cancellation alert on Firestore:', err);
          }
        }

        showToast('تم إلغاء الحجز وإعادة تعويض المبلغ بنجاح!', 'success');
      }
    });
  };

  // Flow State Transitions
  const handleConfirmSeats = (seats: string[]) => {
    setSelectedSeats(seats);
  };

  const handleConfirmTravelers = (travelersList: Traveler[]) => {
    setTravelers(travelersList);
  };

  const handleConfirmPayment = async (methodUsed: string) => {
    // Critical security guard: reload profile and block booking/payment if unverified
    if (auth.currentUser) {
      try {
        await auth.currentUser.reload();
      } catch (e) {}
      
      const isPasswordUser = auth.currentUser.providerData.some((p) => p.providerId === 'password') || 
        (!auth.currentUser.providerData.some((p) => p.providerId === 'google.com') && !auth.currentUser.providerData.some((p) => p.providerId === 'phone'));

      if (isPasswordUser && !auth.currentUser.emailVerified) {
        setIsEmailUnverified(true);
        throw new Error('حسابك غير مؤكد. يرجى تأكيد البريد الإلكتروني الحقيقي الخاص بك أولاً لتتمكن من إجراء الحجوزات وإتمام عمليات الدفع.');
      }
    }

    setPaymentMethod(methodUsed);
    const orderId = `RT-${Math.floor(1000 + Math.random() * 9000)}`;
    setInvoiceNumber(orderId);

    const bookingId = `book-${Date.now()}`;
    const paymentId = `pay-${Date.now()}`;
    const ticketId = `ticket-${Date.now()}`;
    const notificationId = `not-${Date.now()}`;

    const qrText = `حجز رقم: ${orderId}\nالشركة: ${selectedTrip!.operator}\nمن: ${selectedTrip!.fromCity} إلى: ${selectedTrip!.toCity}\nالمقاعد: ${selectedSeats.join(', ')}\nالتاريخ: ${searchParams.date}`;
    const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=' + encodeURIComponent(qrText);

    // 1. Create client-side local session booking
    const newBooking: Booking = {
      id: bookingId,
      trip: selectedTrip!,
      travelDate: searchParams.date,
      travelers: travelers,
      selectedSeats: selectedSeats,
      totalPrice: selectedTrip!.price * selectedSeats.length,
      status: 'confirmed',
      paymentMethod: methodUsed,
      invoiceNumber: orderId,
      qrcode: qrUrl
    };

    saveBookings([newBooking, ...bookings]);

    // 2. Commit transaction data models to Firestore
    if (auth.currentUser) {
      try {
        const uid = auth.currentUser.uid;

        await runTransaction(db, async (transaction) => {
          // A. Get current seats occupied for this trip
          const seatsDocRef = doc(db, 'trip_seats', selectedTrip!.id);
          const seatsDoc = await transaction.get(seatsDocRef);
          
          let occupiedList: string[] = [];
          if (seatsDoc.exists()) {
            occupiedList = seatsDoc.data().occupied || [];
          }
          
          // B. Check overlap
          const overlap = selectedSeats.some(s => occupiedList.includes(s));
          if (overlap) {
            throw new Error('CONCURRENCY_ERROR: One or more of your chosen seats are already booked. Please go back and choose different seats.');
          }
          
          // C. Prepare updated seats
          const updatedOccupied = [...occupiedList, ...selectedSeats];
          
          // D. Update trips document seats count
          const tripDocRef = doc(db, 'trips', selectedTrip!.id);
          const tripDoc = await transaction.get(tripDocRef);
          let currentSeatsCount = selectedTrip!.availableSeatsCount || 15;
          if (tripDoc.exists()) {
            currentSeatsCount = Number(tripDoc.data().available_seats ?? currentSeatsCount);
          }
          const nextSeatsCount = Math.max(0, currentSeatsCount - selectedSeats.length);
          
          // E. Set / Update documents
          transaction.set(seatsDocRef, {
            trip_id: selectedTrip!.id,
            occupied: updatedOccupied,
            updatedAt: new Date().toISOString()
          }, { merge: true });
          
          if (tripDoc.exists()) {
            transaction.update(tripDocRef, {
              available_seats: nextSeatsCount
            });
          }

          // Register booking doc
          const bookingDocRef = doc(db, 'bookings', bookingId);
          transaction.set(bookingDocRef, {
            user_id: uid,
            trip_id: selectedTrip!.id,
            trip: selectedTrip!,
            travelDate: searchParams.date,
            travelers: travelers,
            seats: selectedSeats,
            total_price: selectedTrip!.price * selectedSeats.length,
            status: 'confirmed',
            payment_method: methodUsed,
            invoice_number: orderId,
            qr_code: qrUrl,
            createdAt: new Date().toISOString()
          });

          // Register payment doc
          const paymentDocRef = doc(db, 'payments', paymentId);
          transaction.set(paymentDocRef, {
            booking_id: bookingId,
            user_id: uid,
            amount: selectedTrip!.price * selectedSeats.length,
            method: methodUsed,
            status: 'completed',
            createdAt: new Date().toISOString()
          });

          // Register ticket doc
          const ticketDocRef = doc(db, 'tickets', ticketId);
          transaction.set(ticketDocRef, {
            booking_id: bookingId,
            user_id: uid,
            qr_code: qrUrl,
            createdAt: new Date().toISOString()
          });

          // Register notification doc
          const notificationDocRef = doc(db, 'notifications', notificationId);
          transaction.set(notificationDocRef, {
            user_id: uid,
            title: 'حجز مؤكد جاهز!',
            message: `تم تأكيد حجزك رقم ${orderId} المتجه إلى ${selectedTrip!.toCity} بنجاح. تذاكرك محفوظة للتأشير.`,
            read: false,
            createdAt: new Date().toISOString()
          });
        });

      } catch (err: any) {
        console.error('Core Booking Transaction Failed:', err);
        alert(err.message || 'حدث خطأ أثناء إتمام الحجز وقفل المقاعد. يرجى المحاولة لاحقاً.');
        return; // stop execution
      }
    }

    // Push Notification to local state list
    const bookingNot: AppNotification = {
      id: notificationId,
      title: 'حجز مؤكد جاهز!',
      body: `تم تأكيد حجزك رقم ${orderId} المتجه إلى ${selectedTrip!.toCity} بنجاح. تذاكرك محفوظة للتأشير.`,
      time: 'الآن',
      read: false,
      type: 'success'
    };
    saveNotifications([bookingNot, ...notifications]);

    // Progress to Confirmation screen
    setSelectedSeats([]); // reset workflow buffers
  };

  // Profile switches
  const handleLangToggle = (newLang: 'ar' | 'fr') => {
    setLang(newLang);
    localStorage.setItem('rim_lang', newLang);
  };

  const handleDarkToggle = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('rim_dark', String(next));
  };

  const handleLogout = () => {
    setDialog({
      title: 'تسجيل الخروج من مراحل',
      message: 'هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك الآمن؟',
      type: 'confirm',
      onConfirm: async () => {
        try {
          await signOut(auth);
          saveUser(null);
          localStorage.removeItem('rim_user'); // fully clear user details
          setCurrentScreen('onboarding');
          showToast('تم تسجيل الخروج من حسابك بنجاح!', 'success');
        } catch (err) {
          console.error('Logout error:', err);
          showToast('حدث خطأ أثناء محاولة تسجيل الخروج.', 'error');
        }
      }
    });
  };

  // Render Inner Current Tab / Screen Content
  const renderDashboardContent = () => {
    if (activeTab === 'tickets') {
      return (
        <MyTickets bookings={bookings} onCancelBooking={handleCancelBooking} showToast={showToast} />
      );
    }

    if (activeTab === 'notifications') {
      return (
        <Notifications
          notifications={notifications}
          onMarkRead={(id) => {
            const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
            saveNotifications(updated);
          }}
          onClearAll={() => saveNotifications([])}
        />
      );
    }

    if (activeTab === 'profile') {
      return (
        <Profile
          user={user}
          onLogout={handleLogout}
          lang={lang}
          onLangChange={handleLangToggle}
          darkMode={darkMode}
          onToggleDarkMode={handleDarkToggle}
        />
      );
    }

    // Default Home Screen Tab -> includes booking journey steps
    if (invoiceNumber) {
      return (
        <Confirmation
          trip={selectedTrip!}
          seats={selectedSeats}
          travelers={travelers}
          paymentMethod={paymentMethod}
          invoiceNumber={invoiceNumber}
          onGoHome={() => {
            setInvoiceNumber('');
            setSelectedTrip(null);
            setTravelers([]);
            setActiveTab('home');
          }}
          onViewMyTickets={() => {
            setInvoiceNumber('');
            setSelectedTrip(null);
            setTravelers([]);
            setActiveTab('tickets');
          }}
          showToast={showToast}
        />
      );
    }

    if (paymentMethod) {
      // Buffers cleared -> Confirmation handles the persistence
      return null;
    }

    if (travelers.length > 0) {
      return (
        <Payment
          trip={selectedTrip!}
          seats={selectedSeats}
          travelers={travelers}
          onBack={() => setTravelers([])}
          onPaymentSuccess={handleConfirmPayment}
        />
      );
    }

    if (selectedSeats.length > 0) {
      return (
        <PassengerInfo
          seats={selectedSeats}
          onBack={() => setSelectedSeats([])}
          onConfirmTravelers={handleConfirmTravelers}
          showToast={showToast}
        />
      );
    }

    if (selectedTrip) {
      return (
        <SeatSelection
          trip={selectedTrip}
          passengersCount={searchParams.passengers}
          onBack={() => setSelectedTrip(null)}
          onConfirmSeats={handleConfirmSeats}
        />
      );
    }

    // Check if we are searching trips (display search results)
    // To represent searching, we can check if search params to & from are validated
    const hasSearched = selectedTrip === null && selectedSeats.length === 0;

    return (
      <div className="space-y-4">
        {/* If we have parameters searched, show Search Results panel, otherwise Home */}
        {selectedTrip === null && searchParams && (
          <div className="relative">
            {/* Quick search details banner if showing home */}
            <Home
              user={user}
              onSearch={handleTripSearch}
              onDestinationClick={handleDestinationClick}
            />

            {/* Quick link button to quickly trigger results overview */}
            <div className="mt-4 p-5 bg-white border border-rim-gray rounded-2xl">
              <h4 className="font-extrabold text-rim-green text-sm mb-2">رحلات المغادرة المباشرة اليوم</h4>
              <p className="text-xs text-on-surface-variant mb-4">انقر للاطلاع على فترات خط الحافلات المتاحة حالياً للانتقال بين المدن والولايات الموريتانية الكبرى.</p>
              <button
                onClick={() => {
                  setSelectedTrip(null); // stay on list
                  // Trigger results panel simulation
                  setSearchParams({
                    fromCity: 'انواكشوط',
                    toCity: 'انواذيبو',
                    date: new Date().toISOString().split('T')[0],
                    passengers: 1
                  });
                  // Temporarily scroll to top of search listing
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full py-2.5 bg-rim-gold text-on-surface-variant font-black rounded-xl text-xs hover:bg-rim-gold/80 transition-colors cursor-pointer"
              >
                تحديث خطوط السفر وحجز مقاعد مباشرة
              </button>
            </div>

            {/* Search list drawer panel */}
            <div className="mt-8 border-t border-rim-gray/50 pt-6">
              <SearchResults
                searchParams={searchParams}
                onSelectTrip={(trip) => setSelectedTrip(trip)}
                onBack={() => {
                  // back home
                  setSearchParams({
                    fromCity: 'انواكشوط',
                    toCity: 'انواذيبو',
                    date: new Date().toISOString().split('T')[0],
                    passengers: 1
                  });
                }}
                showToast={showToast}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  // Router view selector
  if (firebaseError) {
    return (
      <div className="min-h-screen bg-rim-bg flex items-center justify-center p-6 text-center" dir="rtl">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-md border border-rim-gray">
          <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-rim-green font-sans mb-3">خطأ في خدمات مراحل السحابية</h2>
          <p className="text-sm text-on-surface-variant font-medium leading-relaxed mb-6">
            {firebaseError}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <span>إعادة الاتصال والمحاولة مجدداً</span>
          </button>
        </div>
      </div>
    );
  }

  if (currentScreen === 'splash') {
    return <Splash onComplete={() => setCurrentScreen(user ? 'dashboard' : 'onboarding')} />;
  }

  if (currentScreen === 'onboarding') {
    return (
      <Onboarding
        onStart={() => setCurrentScreen('login')}
        onLoginClick={() => setCurrentScreen('login')}
      />
    );
  }

  if (currentScreen === 'login') {
    return (
      <LoginRegister
        onSuccess={handleLoginSuccess}
        onBack={() => setCurrentScreen('onboarding')}
      />
    );
  }

  // Real device production email verification gate blocker
  if (isEmailUnverified && auth.currentUser) {
    return (
      <VerifyEmailPage
        email={auth.currentUser.email || ''}
        onCheckStatus={async () => {
          if (auth.currentUser) {
            // Read status securely direct from the central database
            const userDocRef = doc(db, 'users', auth.currentUser.uid);
            const userDocSnap = await getDoc(userDocRef);
            
            if (userDocSnap.exists() && (userDocSnap.data().emailVerified === true || userDocSnap.data().phoneVerified === true)) {
              setIsEmailUnverified(false);
              setIsPhoneUnverified(false);
              setCurrentScreen('dashboard');
            } else {
              throw new Error('لم يتم تأكيد وتفعيل البريد الإلكتروني الخاص بك برمز الـ OTP عبر قاعدة البيانات السحابية بعد.');
            }
          }
        }}
        onLogout={async () => {
          await signOut(auth);
          setUser(null);
          setIsEmailUnverified(false);
          setIsPhoneUnverified(false);
          setCurrentScreen('onboarding');
        }}
      />
    );
  }

  // Real device SMS phone OTP verification gate blocker
  if (isPhoneUnverified && auth.currentUser) {
    return (
      <VerifyPhonePage
        onCheckStatus={async () => {
          if (auth.currentUser) {
            await auth.currentUser.reload();
            try {
              const userDocRef = doc(db, 'users', auth.currentUser.uid);
              const userDocSnap = await getDoc(userDocRef);
              if (userDocSnap.exists() && (userDocSnap.data().phoneVerified === true || userDocSnap.data().emailVerified === true)) {
                setIsPhoneUnverified(false);
                setIsEmailUnverified(false);
                setCurrentScreen('dashboard');
              } else {
                throw new Error('يرجى التحقق باستخدام رمز OTP حقيقي المكون من 6 أرقام عبر الجوال لإكمال عملية تفعيل حساب مراحل.');
              }
            } catch (err: any) {
              console.error("Bypass prevention check failed:", err);
              throw err;
            }
          }
        }}
        onBackToEmail={() => {
          setIsEmailUnverified(true);
          setIsPhoneUnverified(false);
        }}
        onLogout={async () => {
          await signOut(auth);
          setUser(null);
          setIsEmailUnverified(false);
          setIsPhoneUnverified(false);
          setCurrentScreen('onboarding');
        }}
      />
    );
  }

  // Dashboard Tab Shell Layout
  return (
    <div className={`min-h-screen pb-24 ${darkMode ? 'dark bg-zinc-950 text-white' : 'bg-rim-bg'}`} dir="rtl">
      {/* Platform Level Header */}
      <header className="w-full sticky top-0 bg-white dark:bg-zinc-900 border-b border-rim-gray dark:border-zinc-800 shadow-xs flex items-center justify-between px-4 md:px-12 h-16 z-40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-rim-green flex items-center justify-center text-rim-gold shadow-sm shrink-0">
            <Star className="w-5 h-5 fill-rim-gold text-rim-gold shrink-0" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-rim-green dark:text-rim-gold font-sans tracking-tight">
              RIM Transit • النقل الفاخر
            </h1>
            <p className="text-[9px] text-on-surface-variant/80 font-medium">الجمهورية الإسلامية الموريتانية</p>
          </div>
        </div>

        {/* Action Header menu widgets */}
        <div className="flex items-center gap-3.5">
          {/* Lang badge */}
          <button
            onClick={() => handleLangToggle(lang === 'ar' ? 'fr' : 'ar')}
            className="flex items-center gap-1.5 text-xs text-rim-green dark:text-zinc-300 font-bold bg-rim-bg dark:bg-zinc-850 px-3 py-1.5 rounded-full border border-rim-gray dark:border-zinc-700 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'العربية' : 'Français'}</span>
          </button>

          {/* Quick status badge */}
          <div className="hidden sm:flex items-center gap-1 bg-rim-green/10 text-rim-green text-xs px-3.5 py-1.5 rounded-full font-bold">
            <ShieldCheck className="w-4 h-4 text-rim-gold-dark" />
            <span>حماية وطنية</span>
          </div>
        </div>
      </header>

      {/* Main container */}
      <main className="max-w-[1240px] mx-auto px-4 md:px-12 mt-4">
        {renderDashboardContent()}
      </main>

      {/* Premium responsive bottom Navigation bar */}
      <nav className="fixed bottom-0 left-0 right-0 w-full bg-white dark:bg-zinc-900 border-t border-rim-gray dark:border-zinc-800 shadow-lg z-40 rounded-t-2xl py-2 flex justify-around items-center">
        {/* Tab: Home Dashboard */}
        <button
          onClick={() => {
            setActiveTab('home');
            // reset travel steps if nested
            setInvoiceNumber('');
            setPaymentMethod('');
            setTravelers([]);
            setSelectedSeats([]);
            setSelectedTrip(null);
          }}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all text-center rounded-2xl cursor-pointer ${
            activeTab === 'home'
              ? 'text-rim-green font-extrabold bg-rim-green/5'
              : 'text-on-surface-variant/70 hover:text-rim-green'
          }`}
        >
          <HomeIcon className="w-5 h-5 shrink-0" />
          <span className="text-[10px] mt-1 font-bold">الرئيسية</span>
        </button>

        {/* Tab: Bookings MyTickets */}
        <button
          onClick={() => {
            setActiveTab('tickets');
          }}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all text-center rounded-2xl cursor-pointer ${
            activeTab === 'tickets'
              ? 'text-rim-green font-extrabold bg-rim-green/5'
              : 'text-on-surface-variant/70 hover:text-rim-green'
          }`}
        >
          <Ticket className="w-5 h-5 shrink-0" />
          <span className="text-[10px] mt-1 font-bold">حجوزاتي</span>
        </button>

        {/* Tab: Alerts notifications */}
        <button
          onClick={() => {
            setActiveTab('notifications');
          }}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all text-center rounded-2xl relative cursor-pointer ${
            activeTab === 'notifications'
              ? 'text-rim-green font-extrabold bg-rim-green/5'
              : 'text-on-surface-variant/70 hover:text-rim-green'
          }`}
        >
          <Bell className="w-5 h-5 shrink-0" />
          {notifications.some(n => !n.read) && (
            <span className="absolute top-1.5 right-7.5 w-2 h-2 bg-red-600 rounded-full border border-white"></span>
          )}
          <span className="text-[10px] mt-1 font-bold">التنبيهات</span>
        </button>

        {/* Tab: My Account and profile */}
        <button
          onClick={() => {
            setActiveTab('profile');
          }}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all text-center rounded-2xl cursor-pointer ${
            activeTab === 'profile'
              ? 'text-rim-green font-extrabold bg-rim-green/5'
              : 'text-on-surface-variant/70 hover:text-rim-green'
          }`}
        >
          <User className="w-5 h-5 shrink-0" />
          <span className="text-[10px] mt-1 font-bold">حسابي</span>
        </button>
      </nav>

      {/* Premium custom Dialog Overlay modal */}
      {dialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 border border-rim-gray dark:border-zinc-800 rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl scale-in">
            <div className="w-12 h-12 rounded-full bg-rim-green/10 text-rim-green flex items-center justify-center mx-auto">
              <Star className="w-6 h-6 fill-rim-gold text-rim-gold" />
            </div>
            <h3 className="text-lg font-bold text-rim-green dark:text-rim-gold">{dialog.title}</h3>
            <p className="text-xs text-on-surface-variant dark:text-zinc-300 leading-relaxed font-semibold">{dialog.message}</p>
            <div className="flex gap-2 pt-2">
              {dialog.type === 'confirm' && (
                <button
                  onClick={() => {
                    dialog.onCancel?.();
                    setDialog(null);
                  }}
                  className="flex-1 py-2 rounded-xl text-xs font-bold border border-rim-gray dark:border-zinc-800 text-on-surface-variant dark:text-zinc-300 hover:bg-rim-bg/50 cursor-pointer"
                >
                  إلغاء
                </button>
              )}
              <button
                onClick={() => {
                  dialog.onConfirm();
                  setDialog(null);
                }}
                className="flex-1 py-2 bg-rim-green hover:bg-rim-green-light text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                {dialog.type === 'confirm' ? 'تأكيد' : 'حسناً'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Premium custom Toast notification */}
      {toast && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border border-zinc-800 dark:border-zinc-200 px-5 py-3 rounded-2xl shadow-xl z-50 text-xs font-bold font-sans flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-rim-gold" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

