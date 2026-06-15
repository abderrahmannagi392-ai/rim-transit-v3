/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, ShieldCheck, RefreshCw, LogOut, Loader2, Star, ShieldAlert, KeyRound, ArrowRight, Mail } from 'lucide-react';
import { auth, db } from '../firebase';
import { RecaptchaVerifier, linkWithPhoneNumber } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface VerifyPhonePageProps {
  onCheckStatus: () => Promise<void>;
  onLogout: () => Promise<void>;
  onBackToEmail?: () => void;
}

export default function VerifyPhonePage({ onCheckStatus, onLogout, onBackToEmail }: VerifyPhonePageProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorText, setErrorText] = useState('');
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  useEffect(() => {
    let active = true;
    const checkExistingVerificationAndLoadPhone = async () => {
      try {
        if (auth.currentUser) {
          const userDocRef = doc(db, 'users', auth.currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            if (active) {
              setPhoneNumber(data.phoneNumber || data.phone || '');
            }
            if (data.phoneVerified === true) {
              if (active) {
                setFeedback('تم التحقق من رقم الهاتف مسبقاً بنجاح! جاري التوجيه...');
                setTimeout(async () => {
                  await onCheckStatus();
                }, 1200);
              }
            }
          }
        }
      } catch (err) {
        console.warn("Error checking existing phone verification or fetching profile:", err);
      }
    };
    
    checkExistingVerificationAndLoadPhone();

    return () => {
      active = false;
      if (recaptchaVerifier) {
        try {
          recaptchaVerifier.clear();
        } catch (e) {}
      }
    };
  }, [recaptchaVerifier]);

  const initRecaptcha = () => {
    try {
      if ((window as any).phoneRecaptchaVerifier) {
        return (window as any).phoneRecaptchaVerifier;
      }
      const verifier = new RecaptchaVerifier(auth, 'phone-recaptcha-container', {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA successfully solved');
        }
      });
      (window as any).phoneRecaptchaVerifier = verifier;
      setRecaptchaVerifier(verifier);
      return verifier;
    } catch (err: any) {
      console.error('Recaptcha Init Failed:', err);
      setErrorText('فشل تهيئة أداة التحقق البشري الذكية (reCAPTCHA) الخاصة بـ Firebase.');
      return null;
    }
  };

  const getCleanDigits = (val: string) => {
    let digits = val.replace(/[^\d]/g, '');
    if (digits.startsWith('00222')) {
      digits = digits.substring(5);
    } else if (digits.startsWith('222') && digits.length > 8) {
      digits = digits.substring(3);
    }
    return digits;
  };

  const formatMauritanianPhone = (val: string) => {
    const rawDigits = getCleanDigits(val);
    return '+222' + rawDigits;
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setFeedback('');
    setLoading(true);

    if (!phoneNumber) {
      setErrorText('يرجى إدخال رقم الهاتف الموريتاني أولاً.');
      setLoading(false);
      return;
    }

    const rawDigits = getCleanDigits(phoneNumber);
    if (rawDigits.length !== 8) {
      setErrorText('رقم الهاتف غير صحيح. يرجى إدخال رقم هاتف موريتاني صحيح مكون من 8 أرقام (مثال: 36123456).');
      setLoading(false);
      return;
    }

    const formatted = formatMauritanianPhone(phoneNumber);

    try {
      const appVerifier = initRecaptcha();
      if (!appVerifier) {
        setLoading(false);
        return;
      }

      if (!auth.currentUser) {
        throw new Error('جلسة الدخول غير صالحة. يرجى تسجيل الدخول مجدداً.');
      }

      console.log('Sending secure SMS OTP using Firebase linkWithPhoneNumber to:', formatted);
      const confirmation = await linkWithPhoneNumber(auth.currentUser, formatted, appVerifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      setFeedback(`تم إرسال رمز التحقق الـ OTP الحقيقي (6 أرقام) بنجاح عبر خدمة SMS من Firebase إلى الرقم الموريتاني ${formatted}`);
    } catch (err: any) {
      console.error('Failed to send Phone SMS OTP:', err);
      const errCode = err.code || '';
      const errMsg = err.message || '';
      
      if (errCode === 'auth/credential-already-in-use' || errMsg.includes('credential-already-in-use')) {
        setErrorText('عذراً، هذا الرقم مسجل ومربوط بالفعل بحساب مسافر آخر في تطبيق مراحل.');
      } else if (errCode === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed')) {
        setErrorText('عذراً، تقع عقبات تقنية أو حدود سحابية تفوق طاقة الإرسال تحول دون إرسال رسائل SMS في الوقت الحالي لموريتانيا. يرجى التواصل مع فريق الدعم الفني لمراحل لتفعيل حسابكم يدوياً.');
      } else if (errCode === 'auth/quota-exceeded' || errMsg.includes('quota-exceeded')) {
        setErrorText('عذراً، تم تجاوز الحصة اليومية المتاحة لإرسال رسائل SMS لهذا المشرع. يرجى المحاولة غداً أو التواصل مع الدعم الفني لمراحل.');
      } else {
        setErrorText(`عذراً، حدث خطأ تقني أثناء الاتصال ببوابة إرسال الرسائل: ${err.message || 'يرجى مراجعة الاتصال الخاص بك.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setFeedback('');
    setLoading(true);

    if (!otpCode || otpCode.length !== 6) {
      setErrorText('يرجى إدخال رمز التحقق المكون من 6 أرقام بشكل صحيح.');
      setLoading(false);
      return;
    }

    try {
      if (!confirmationResult) {
        throw new Error('لم يتم العثور على جلسة تفعيل نشطة لرمز التحقق. يرجى إعادة طلب الرمز.');
      }

      console.log('Verifying SMS OTP...');
      const userCredential = await confirmationResult.confirm(otpCode);
      const firebaseUser = userCredential.user;

      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const actualPhone = firebaseUser.phoneNumber || formatMauritanianPhone(phoneNumber);
        await setDoc(userDocRef, {
          uid: firebaseUser.uid,
          phone: actualPhone,
          phoneNumber: actualPhone,
          phoneVerified: true,
          emailVerified: true, // Safeguard email verified state
          updatedAt: new Date().toISOString()
        }, { merge: true });

        setFeedback('تم ربط وتوثيق هاتفكم بنجاح ومزامنته مع قواعد بيانات مراحل!');
        setTimeout(async () => {
          await onCheckStatus();
        }, 1500);
      }
    } catch (err: any) {
      console.error('OTP confirmation exception:', err);
      if (err.code === 'auth/invalid-verification-code') {
        setErrorText('كود الـ OTP الذي أدخلته غير مطابق للكود المرسل لجهازكم.');
      } else if (err.code === 'auth/code-expired') {
        setErrorText('انتهت صلاحية الرمز. يرجى طلب رمز تحقق جديد.');
      } else {
        setErrorText(err.message || 'رمز التحقق الذي أدخلته غير صحيح أو انتهت صلاحيته.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-rim-bg flex flex-col justify-between py-12 px-6" dir="rtl">
      <div className="max-w-md mx-auto w-full">
        <header className="flex items-center justify-center gap-1.5 mb-10">
          <Star className="text-rim-gold fill-rim-gold w-5 h-5 shrink-0" />
          <span className="font-extrabold text-rim-green text-lg font-sans">مراحل • Marahil Transit</span>
        </header>

        <div className="bg-white rounded-3xl p-7 shadow-sm border border-rim-gray/50 text-center">
          <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-6">
            <Smartphone className="w-8 h-8 text-amber-600 animate-pulse" />
          </div>

          <h2 className="text-2xl font-bold text-rim-green font-sans mb-3">
            تأكيد هاتف الجوال (SMS OTP)
          </h2>
          
          <p className="text-sm text-on-surface-variant leading-relaxed mb-6 font-semibold">
            لحماية حسابكم وحجوزاتكم، يتطلب تطبيق "مراحل" تأكيد رقم الهاتف الموريتاني لتسجيل التذاكر باسمكم الحقيقي واستلام الرسائل النصية المباشرة:
          </p>

          {feedback && (
            <div className="p-3.5 bg-rim-green/10 border border-rim-green/30 text-rim-green rounded-xl text-xs font-semibold leading-relaxed mb-6 text-right">
              {feedback}
            </div>
          )}

          {errorText && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold leading-relaxed mb-6 text-right">
              {errorText}
            </div>
          )}

          <div id="phone-recaptcha-container" className="invisible"></div>

          {!otpSent ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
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
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:ring-1 focus:ring-rim-green focus:outline-none text-base text-center font-sans font-extrabold"
                    dir="ltr"
                  />
                </div>
                <p className="text-[10px] text-on-surface-variant/80 mt-1.5 text-right mr-1">
                  مثال: 8 أرقام تبدأ بـ 20 أو 30 أو 40.
                </p>
              </div>

              <div className="flex flex-col gap-3.5 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  ) : (
                    <Smartphone className="w-4.5 h-4.5" />
                  )}
                  <span>أرسل كود التحقق للجوالي (SMS)</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-2 text-right mr-1">
                  كود التحقق المكون من 6 أرقام
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-3.5 text-rim-green">
                    <KeyRound className="w-4.5 h-4.5" />
                  </span>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full pr-10 pl-4 py-3 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:outline-none text-base text-center font-sans tracking-widest font-extrabold"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="flex-1 py-3 border border-rim-gray hover:bg-rim-bg/50 text-on-surface font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <ArrowRight className="w-4.5 h-4.5 text-rim-green" />
                  <span>تعديل الرقم</span>
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-2 py-3 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4.5 h-4.5" />
                  )}
                  <span>تحقق من الرمز وتفعيل</span>
                </button>
              </div>
            </form>
          )}

          <div className="relative my-4 text-center">
            <hr className="border-rim-gray" />
          </div>

          {onBackToEmail && (
            <button
              onClick={onBackToEmail}
              className="w-full mb-3 py-3 border border-rim-green hover:bg-rim-green/5 text-rim-green font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <Mail className="w-4.5 h-4.5" />
              <span>التحقق بالبريد الإلكتروني بدلاً من ذلك</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="w-full py-3 hover:bg-red-50 border border-red-200 text-red-600 font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 font-sans"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>تسجيل الخروج والعودة</span>
          </button>
        </div>

        <div className="text-center text-xs text-on-surface-variant/70 mt-8 flex items-center justify-center gap-1 font-sans">
          <span>RIM Transit • نظام الناقل الإلكتروني المرخص</span>
        </div>
      </div>
    </div>
  );
}
