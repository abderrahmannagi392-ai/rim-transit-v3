/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, Mail, Lock, User, Star, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  sendEmailVerification,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getApiBaseUrl, reliableFetch } from '../config';

interface LoginRegisterProps {
  onSuccess: (user: { name: string; phone: string; email: string; uid?: string }) => void;
  onBack: () => void;
}

export default function LoginRegister({ onSuccess, onBack }: LoginRegisterProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP-specific state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  // Google phone binding states
  const [requirePhoneForGoogle, setRequirePhoneForGoogle] = useState(false);
  const [googleUserObj, setGoogleUserObj] = useState<any>(null);
  const [googlePhone, setGooglePhone] = useState('');

  useEffect(() => {
    // Cleanup recaptcha wrapper on unmount
    return () => {
      if (recaptchaVerifier) {
        try {
          recaptchaVerifier.clear();
        } catch (e) {}
      }
    };
  }, [recaptchaVerifier]);

  // Helper to standardise email
  const getCleanEmail = () => {
    if (email) return email.trim();
    const cleanPh = phone.replace(/[^\d+]/g, '');
    return `${cleanPh || 'visitor'}@marahil.mr`;
  };

  // Helper to get raw local 8-digits of the phone
  const getLocalPhoneDigits = (ph: string) => {
    let digits = ph.replace(/[^\d]/g, '');
    if (digits.startsWith('00222')) {
      digits = digits.substring(5);
    } else if (digits.startsWith('222') && digits.length > 8) {
      digits = digits.substring(3);
    }
    return digits;
  };

  // Helper to format Mauritanian numbers to international format (+222...)
  const formatMauritanianPhone = (ph: string) => {
    const local = getLocalPhoneDigits(ph);
    return '+222' + local;
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
          // New Google Account: request Mauritanian phone number first!
          setGoogleUserObj(user);
          setRequirePhoneForGoogle(true);
          setLoading(false);
          return;
        } else {
          // Existing user: retrieve fields and update lastLoginAt
          const data = userDocSnap.data();
          const userName = data.fullName || data.name || user.displayName || 'مسافر موريتاني';
          const userPhone = data.phone || data.phoneNumber || '';
          const userEmail = data.email || user.email || '';

          const providersList = data.authProviders || [data.authProvider || 'google.com'];
          if (!providersList.includes('google.com')) {
            providersList.push('google.com');
          }

          await setDoc(userDocRef, {
            authProviders: providersList,
            lastLoginAt: new Date().toISOString()
          }, { merge: true });

          onSuccess({
            name: userName,
            phone: userPhone,
            email: userEmail,
            uid: user.uid
          });
        }
      }
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      setError(err.message || 'حدث خطأ أثناء تسجيل الدخول باستخدام Google');
    } finally {
      setLoading(false);
    }
  };

  const initRecaptcha = () => {
    try {
      if ((window as any).recaptchaVerifier) {
        return (window as any).recaptchaVerifier;
      }
      // Standard stable v9/v10 Firebase RecaptchaVerifier initialization
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA successfully solved');
        }
      });
      (window as any).recaptchaVerifier = verifier;
      setRecaptchaVerifier(verifier);
      return verifier;
    } catch (error: any) {
      console.error('Recaptcha Init Failed:', error);
      setError('فشل تهيئة أداة التحقق البشري الذكية (reCAPTCHA) الخاصة بـ Firebase.');
      return null;
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!phone) {
      setError('يرجى إدخال رقم الهاتف الموريتاني أولاً');
      setLoading(false);
      return;
    }

    const localDigits = getLocalPhoneDigits(phone);
    if (localDigits.length !== 8) {
      setError('رقم الهاتف الذي أدخلته غير صحيح. يرجى إدخال رقم هاتف موريتاني صحيح مكون من 8 أرقام (مثال: 36123456).');
      setLoading(false);
      return;
    }

    if (!isLogin && !name) {
      setError('يرجى كتابة الاسم الكامل كما في البطاقة الوطنية');
      setLoading(false);
      return;
    }

    try {
      const formattedPhone = formatMauritanianPhone(phone);
      
      const apiBase = getApiBaseUrl();
      const checkData = await reliableFetch(`${apiBase}/api/check-phone-registered`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone })
      });

      if (!checkData.registered) {
        setError('عذراً، رقم الهاتف هذا غير مسجل في تطبيق مراحل. يرجى إنشاء حساب جديد وثم إدخال الاسم والبريد أولاً.');
        setLoading(false);
        return;
      }

      const appVerifier = initRecaptcha();
      if (!appVerifier) {
        setLoading(false);
        return;
      }

      console.log('Sending secure SMS OTP using standard Firebase Phone Auth to:', formattedPhone);
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      setSuccessMsg(`تم إرسال رمز التحقق (OTP) بنجاح عبر خدمة Firebase SMS الحقيقية إلى الرقم الموريتاني ${formattedPhone}`);
    } catch (err: any) {
      console.error('Failed to send Phone SMS OTP via standard Firebase:', err);
      const errMsg = err.message || '';
      if (err.code === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed') || errMsg.includes('SMS unable to be sent')) {
        setError('تسجيل الدخول بالهاتف (Phone Auth) غير مفعّل حالياً في لوحة تحكم مشروع Firebase الخاص بك من طرف المطور. يرجى تفعيل خيار Phone Sign-in Provider من واجهة Firebase Auth للبلد المستهدف (+222).');
      } else if (err.code === 'auth/invalid-phone-number' || errMsg.includes('invalid-phone-number')) {
        setError('رقم الهاتف غير مسجل بصيغة مقبولة لدى خوادم التحقق. يرجى إدخال رقم هاتف موريتاني صحيح مكون من 8 أرقام.');
      } else if (err.code === 'auth/quota-exceeded' || errMsg.includes('quota-exceeded')) {
        setError('عذراً، تم تجاوز الحصة المجانية المتاحة لإرسال رسائل SMS لمشروعك الحالي في Firebase.');
      } else {
        setError(`فشل إرسال كود الـ OTP عبر Firebase: ${err.message || 'يرجى التحقق من لوحة قيادة Firebase.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!otpCode || otpCode.length < 6) {
      setError('يرجى إدخال رمز التحقق المكون من 6 أرقام بشكل صحيح');
      setLoading(false);
      return;
    }

    try {
      const formattedPhone = formatMauritanianPhone(phone);
      if (!confirmationResult) {
        throw new Error('لم يتم العثور على جلسة تفعيل نشطة لرمز التحقق. يرجى إعادة إرسال الكود مجدداً.');
      }

      console.log('Verifying SMS OTP using Firebase Auth ConfirmationResult...');
      const result = await confirmationResult.confirm(otpCode);
      const firebaseUser = result.user;

      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        let userName = name || 'مسافر موريتاني';
        let userPhone = formattedPhone;
        let userEmail = '';

        if (!userDocSnap.exists()) {
          try {
            const apiBase = getApiBaseUrl();
            const checkData = await reliableFetch(`${apiBase}/api/check-phone-registered`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ phone: formattedPhone })
            });

            if (checkData.registered) {
              userEmail = checkData.email || '';
              userName = checkData.fullName || userName;
            }
          } catch (e) {
            console.error("Failed to lookup phone info during phone verified login:", e);
          }

          const providersList = ['phone'];
          await setDoc(userDocRef, {
            uid: firebaseUser.uid,
            name: userName,
            fullName: userName,
            email: userEmail,
            phone: userPhone,
            phoneNumber: userPhone,
            authProviders: providersList,
            emailVerified: true,
            phoneVerified: true,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          });
        } else {
          const data = userDocSnap.data();
          userName = data.fullName || data.name || userName;
          userPhone = data.phone || data.phoneNumber || userPhone;
          userEmail = data.email || userEmail;

          const providersList = data.authProviders || [data.authProvider || 'phone'];
          if (!providersList.includes('phone')) {
            providersList.push('phone');
          }

          await setDoc(userDocRef, {
            authProviders: providersList,
            lastLoginAt: new Date().toISOString(),
            phoneVerified: true,
            emailVerified: true
          }, { merge: true });
        }

        setSuccessMsg('تم التحقق وتأكيد الدخول بنجاح عبر هويّة الهاتف!');
        onSuccess({
          name: userName,
          phone: userPhone,
          email: userEmail,
          uid: firebaseUser.uid
        });
      }
    } catch (err: any) {
      console.error('OTP confirmation exception:', err);
      if (err.code === 'auth/invalid-verification-code' || err.message?.includes('invalid-verification-code')) {
        setError('رمز التحقق الذي أدخلته غير صحيح. يرجى إدخال الرمز المكون من 6 أرقام المرسل لجهازك.');
      } else if (err.code === 'auth/code-expired' || err.message?.includes('code-expired')) {
        setError('انتهت صلاحية الرمز (بحد أقصى دقيقتين). يرجى طلب كود جديد.');
      } else {
        setError(err.message || 'رمز التحقق الذي أدخلته غير صحيح أو انتهت صلاحيته.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (authMethod === 'phone') {
      if (otpSent) {
        await handleVerifyOTP(e);
      } else {
        await handleSendOTP(e);
      }
      return;
    }

    if (!password) {
      setError('يرجى إدخال كلمة المرور');
      setLoading(false);
      return;
    }

    if (!isLogin && password.length < 6) {
      setError('كلمة المرور ضعيفة جداً. لحماية حسابك وتذاكرك الآمنة، يجب أن تتكون كلمة المرور من 6 خانات أو رموز على الأقل.');
      setLoading(false);
      return;
    }

    if (!email || !email.includes('@')) {
      setError('البريد الإلكتروني الحقيقي مطلوب لتفعيل حساب مراحل واستلام التذاكر.');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Authenticate with Firebase Auth
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        const firebaseUser = userCredential.user;

        // Fetch user metadata from Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        
        // Log the active connection login timestamp
        await setDoc(userDocRef, {
          lastLoginAt: new Date().toISOString()
        }, { merge: true });

        let loadedName = 'مسافر موريتاني';
        let loadedPhone = phone;

        if (userDocSnap.exists()) {
          const d = userDocSnap.data();
          loadedName = d.name || loadedName;
          loadedPhone = d.phone || loadedPhone;
        }

        onSuccess({
          name: loadedName,
          phone: loadedPhone,
          email: firebaseUser.email || '',
          uid: firebaseUser.uid
        });

      } else {
        if (!name) {
          setError('يرجى إدخال الاسم الكامل لبطاقة الهوية');
          setLoading(false);
          return;
        }
        if (!phone) {
          setError('يرجى إدخال رقم الهاتف الموريتاني');
          setLoading(false);
          return;
        }

        const localDigits = getLocalPhoneDigits(phone);
        if (localDigits.length !== 8) {
          setError('رقم الهاتف الذي أدخلته غير صحيح. يرجى إدخال رقم هاتف موريتاني صحيح مكون من 8 أرقام (مثال: 36123456).');
          setLoading(false);
          return;
        }

        const formattedPhone = formatMauritanianPhone(phone);

        // Create firebase auth user
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const firebaseUser = userCredential.user;

        // Create corresponding user document in Firestore users sub-collection
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        await setDoc(userDocRef, {
          uid: firebaseUser.uid,
          name: name,
          fullName: name,
          email: email.trim().toLowerCase(),
          phone: formattedPhone,
          phoneNumber: formattedPhone,
          authProviders: ['password'],
          role: 'user',
          emailVerified: false,
          phoneVerified: false,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        });

        setSuccessMsg('تم إنشاء الحساب بنجاح! جاري توجيهك لتأكيد حسابك عبر رمز OTP البريدي...');
        
        setTimeout(() => {
          onSuccess({
            name: name,
            phone: formattedPhone,
            email: email.trim(),
            uid: firebaseUser.uid
          });
        }, 1200);
      }
    } catch (err: any) {
      console.error('Auth error detail:', err);
      const errMsg = err.message || '';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential' || errMsg.includes('auth/invalid-credential') || errMsg.includes('wrong-password') || errMsg.includes('invalid-password')) {
        setError('بيانات الاعتماد خاطئة أو غير صالحة. يرجى مراجعة البريد وكلمة المرور.');
      } else if (err.code === 'auth/email-already-in-use' || errMsg.includes('auth/email-already-in-use') || errMsg.includes('email-already-in-use')) {
        setError('عذراً، هذا البريد الإلكتروني مسجل مسبقاً بالفعل في قاعدة بيانات مراحل. يرجى تسجيل الدخول أو استخدام بريد مختلف.');
      } else if (err.code === 'auth/weak-password' || errMsg.includes('auth/weak-password') || errMsg.includes('weak-password')) {
        setError('كلمة المرور ضعيفة جداً. يجب أن تتكون من 6 خانات أو رموز على الأقل لحماية تذاكرك وسفرك.');
      } else {
        setError(err.message || 'فشلت المزامنة الأمنية مع مخدمات الناقل.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (requirePhoneForGoogle && googleUserObj) {
    return (
      <div className="min-h-screen bg-rim-bg flex flex-col justify-between py-12 px-6" dir="rtl">
        <div className="max-w-md mx-auto w-full">
          <header className="flex items-center justify-center gap-1.5 mb-8">
            <Star className="text-rim-gold fill-rim-gold w-5 h-5 animate-spin" />
            <span className="font-bold text-rim-green text-lg font-sans">مراحل • Marahil</span>
          </header>

          <div className="bg-white rounded-3xl p-7 shadow-sm border border-rim-gray/50 mb-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-6">
              <Smartphone className="w-8 h-8 text-rim-green animate-pulse" />
            </div>

            <h2 className="text-2xl font-bold text-rim-green font-sans mb-3">ربط رقم الهاتف الموريتاني</h2>
            <p className="text-xs text-on-surface-variant leading-relaxed mb-6 font-semibold">
              مرحباً بك {googleUserObj.displayName}! لتشغيل حسابك وتوثيق تذاكر السفر باسمك، يرجى كتابة رقم هاتفك الموريتاني لتكملة التسجيل الآمن بحساب Google:
            </p>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold leading-relaxed mb-4 text-right">
                {error}
              </div>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              setError('');
              setLoading(true);

              if (!googlePhone) {
                setError('يرجى إدخال رقم الهاتف الموريتاني للربط.');
                setLoading(false);
                return;
              }

              const localDigits = getLocalPhoneDigits(googlePhone);
              if (localDigits.length !== 8) {
                setError('رقم الهاتف الذي أدخلته غير صحيح. يرجى إدخال رقم هاتف موريتاني مكون من 8 أرقام (مثال: 36123456).');
                setLoading(false);
                return;
              }

              const formattedPhone = formatMauritanianPhone(googlePhone);

              try {
                // Query server if this phone is registered
                const apiBase = getApiBaseUrl();
                const checkData = await reliableFetch(`${apiBase}/api/check-phone-registered`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ phone: formattedPhone })
                });
                
                if (checkData.registered) {
                  setError('عذراً، رقم الهاتف هذا مسجل وموثق بالفعل بحساب آخر في تطبيق مراحل. يرجى استخدام رقم هاتف آخر.');
                  setLoading(false);
                  return;
                }

                const userDocRef = doc(db, 'users', googleUserObj.uid);
                await setDoc(userDocRef, {
                  uid: googleUserObj.uid,
                  name: googleUserObj.displayName || 'مسافر موريتاني',
                  fullName: googleUserObj.displayName || 'مسافر موريتاني',
                  email: (googleUserObj.email || '').trim().toLowerCase(),
                  phone: formattedPhone,
                  phoneNumber: formattedPhone,
                  authProviders: ['google.com'],
                  role: 'user',
                  emailVerified: true,
                  phoneVerified: true,
                  createdAt: new Date().toISOString(),
                  lastLoginAt: new Date().toISOString()
                });

                onSuccess({
                  name: googleUserObj.displayName || 'مسافر موريتاني',
                  phone: formattedPhone,
                  email: googleUserObj.email || '',
                  uid: googleUserObj.uid
                });
              } catch (err: any) {
                console.error('Failed to link phone to Google Account:', err);
                setError(err.message || 'حدث خطأ غير متوقع أثناء تفعيل رقم الهاتف الخاص بكم.');
              } finally {
                setLoading(false);
              }
            }} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-2 text-right mr-1">
                  رقم الهاتف الموريتاني
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-3.5 text-rim-green">
                    <Smartphone className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="36123456"
                    value={googlePhone}
                    onChange={(e) => setGooglePhone(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-base text-center font-sans font-extrabold"
                    dir="ltr"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 font-sans"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <span>حفظ وإكمال تفعيل حسابي</span>
                )}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await auth.signOut();
                  setRequirePhoneForGoogle(false);
                  setGoogleUserObj(null);
                  setError('');
                }}
                className="w-full py-3 border border-rim-gray hover:bg-rim-bg/50 rounded-xl text-xs font-bold transition-all cursor-pointer font-sans"
              >
                إلغاء والعودة للرئيسية
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-rim-bg flex flex-col justify-between py-12 px-6" dir="rtl">
      {/* Upper header */}
      <div className="max-w-md mx-auto w-full">
        <header className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="p-2 w-10 h-10 rounded-full hover:bg-rim-gray/30 text-rim-green flex items-center justify-center transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5">
            <Star className="text-rim-gold fill-rim-gold w-4 h-4" />
            <span className="font-bold text-rim-green font-sans">مراحل • Marahil</span>
          </div>
          <div className="w-10"></div>
        </header>

        {/* Form area */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-rim-gray/50 mb-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-rim-green font-sans mb-2">
              {isLogin ? 'تسجيل الدخول الآمن' : 'إنشاء حساب جديد'}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {isLogin
                ? 'مرحباً بك مجدداً في الناقل الوطني الفاخر لموريتانيا'
                : 'انضم إلينا الآن لحجز رحلاتك بكل سهولة وراحة'}
            </p>
          </div>

          {/* Secure invisible recaptcha placeholder constraint */}
          <div id="recaptcha-container" className="invisible"></div>

          {/* Authentication tabs */}
          <div className="flex border-b border-rim-gray/40 mb-6 font-sans">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('email');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                authMethod === 'email'
                  ? 'border-rim-green text-rim-green'
                  : 'border-transparent text-on-surface-variant/70'
              }`}
            >
              عنوان البريد وكلمة المرور
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('phone');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                authMethod === 'phone'
                  ? 'border-rim-green text-rim-green'
                  : 'border-transparent text-on-surface-variant/70'
              }`}
            >
              رمز التحقق للهاتف (OTP)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold leading-relaxed">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 bg-rim-green/10 border border-rim-green/30 text-rim-green rounded-xl text-xs font-semibold leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-rim-green" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* REGISTER ONLY FIELDS */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                  الاسم الكامل (كما في بطاقة التعريف الوطنية)
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-3.5 text-rim-green">
                    <User className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="امحمد ولد محمد"
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-sm"
                  />
                </div>
              </div>
            )}

            {/* EMAIL METHOD FIELD FIELDS */}
            {authMethod === 'email' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                    البريد الإلكتروني الحقيقي
                  </label>
                  <div className="relative">
                    <span className="absolute right-3 top-3.5 text-rim-green">
                      <Mail className="w-4.5 h-4.5" />
                    </span>
                    <input
                      type="email"
                      placeholder="yourname@domain.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-sm text-left font-sans"
                      dir="ltr"
                    />
                  </div>
                </div>

                {!isLogin && (
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                      رقم الهاتف الموريتاني للاتصال
                    </label>
                    <div className="relative">
                      <span className="absolute right-3 top-3.5 text-rim-green">
                        <Smartphone className="w-4.5 h-4.5" />
                      </span>
                      <input
                        type="tel"
                        placeholder="36 12 34 56"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-sm text-left font-sans"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <span className="absolute right-3 top-3.5 text-rim-green">
                      <Lock className="w-4.5 h-4.5" />
                    </span>
                    <input
                      type="password"
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-sm text-left font-sans"
                      dir="ltr"
                    />
                  </div>
                </div>
              </>
            )}

            {/* PHONE OTP METHOD FIELDS */}
            {authMethod === 'phone' && (
              <>
                {!otpSent ? (
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                      رقم الهاتف الموريتاني المستلم لرمز OTP
                    </label>
                    <div className="relative">
                      <span className="absolute right-3 top-3.5 text-rim-green">
                        <Smartphone className="w-4.5 h-4.5" />
                      </span>
                      <input
                        type="tel"
                        placeholder="36123456"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-sm text-left font-sans"
                        dir="ltr"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 mr-1">
                      أدخل رمز التأكيد المرسل (6 أرقام)
                    </label>
                    <div className="relative">
                      <span className="absolute right-3 top-3.5 text-rim-green">
                        <Lock className="w-4.5 h-4.5" />
                      </span>
                      <input
                        type="text"
                        placeholder="123456"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-sm text-center font-sans tracking-widest font-extrabold"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 font-sans"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span>
                  {authMethod === 'phone'
                    ? otpSent
                      ? 'تأكيد الرمز والدخول'
                      : 'إرسال رمز SMS OTP'
                    : isLogin
                    ? 'دخول آمن'
                    : 'إنشاء حساب وتأكيد'}
                </span>
              )}
            </button>
          </form>

          {/* Google SSO Button */}
          <div className="relative my-6 text-center">
            <hr className="border-rim-gray" />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-[11px] text-on-surface-variant">أو سجل عبر القنوات الشريكة</span>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 border border-rim-gray hover:bg-rim-bg/50 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 font-sans"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.81-2.6-2.81-4.53-5.14-4.53z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>الدخول السريع بحساب Google</span>
          </button>

          {/* Switch link */}
          <div className="mt-5 text-center text-xs">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccessMsg('');
                setOtpSent(false);
              }}
              className="text-rim-green font-bold hover:underline bg-transparent border-none p-0 cursor-pointer font-sans"
            >
              {isLogin ? 'لا تملك حساباً؟ سجل الآن مجاناً' : 'لديك حساب بالفعل؟ سجل دخولك'}
            </button>
          </div>
        </div>

        {/* Security badge and payment links info */}
        <div className="text-center text-xs text-on-surface-variant/70 flex items-center justify-center gap-1 font-sans">
          <ShieldCheck className="w-4 h-4 text-rim-gold-dark" />
          <span>تطبيق رسمي معتمد لنقل المسافرين عبر الأراضي الموريتانية</span>
        </div>
      </div>
    </div>
  );
}
