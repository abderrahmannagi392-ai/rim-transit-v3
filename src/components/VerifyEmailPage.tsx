/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle2, RefreshCw, LogOut, Loader2, Star, KeyRound } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { getApiBaseUrl, reliableFetch } from '../config';

interface VerifyEmailPageProps {
  email: string;
  onCheckStatus: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export default function VerifyEmailPage({ email, onCheckStatus, onLogout }: VerifyEmailPageProps) {
  // Email OTP states
  const [otpCode, setOtpCode] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorText, setErrorText] = useState('');

  // Automatically trigger the real server-side SMTP email OTP on mount
  useEffect(() => {
    let active = true;
    const sendInitialOTP = async () => {
      if (!auth.currentUser) return;
      setSending(true);
      setErrorText('');
      setFeedback('');
      try {
        const apiBase = getApiBaseUrl();
        const data = await reliableFetch(`${apiBase}/api/send-email-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, uid: auth.currentUser.uid })
        });
        
        if (active) {
          if (data.success) {
            setFeedback('تم إرسال رمز التفعيل المكون من 6 أرقام بنجاح إلى بريدكم الإلكتروني. يرجى مراجعته وتأكيد حسابك.');
          } else {
            setErrorText(data.error || 'فشل إرسال كود الـ OTP للبريد الإلكتروني.');
          }
        }
      } catch (err: any) {
        console.error('Failed to dispatch initial email OTP:', err);
        if (active) {
          setErrorText(err?.message ? `خطأ في محاولة الإرسال: ${err.message}` : 'تعذر الاتصال بخادم إرسال الرسائل. يرجى التحقق من اتصال الإنترنت الخاص بك وإعادة المحاولة.');
        }
      } finally {
        if (active) setSending(false);
      }
    };

    sendInitialOTP();

    return () => {
      active = false;
    };
  }, [email]);

  const handleVerifyEmailOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      setErrorText('جلسة تفعيل الحساب منتهية. يرجى تسجيل الدخول مجدداً.');
      return;
    }

    if (!otpCode || otpCode.trim().length !== 6) {
      setErrorText('يرجى كتابة رمز التفعيل الكامل المكون من 6 أرقام بشكل صحيح.');
      return;
    }

    setVerifying(true);
    setFeedback('');
    setErrorText('');

    try {
      const apiBase = getApiBaseUrl();
      const data = await reliableFetch(`${apiBase}/api/verify-email-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          uid: auth.currentUser.uid,
          code: otpCode.trim()
        })
      });

      if (data.success) {
        // Retrieve and merge any existing user document fields safely on the client (non-blocking)
        try {
          const userDocRef = doc(db, 'users', auth.currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          const existingData = userDocSnap.exists() ? userDocSnap.data() : null;

          await setDoc(userDocRef, {
            uid: auth.currentUser.uid,
            email: email.trim().toLowerCase(),
            emailVerified: true,
            createdAt: existingData?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }, { merge: true });
        } catch (dbErr) {
          console.warn("Non-blocking warning: Failed to run client-side Firestore document sync, proceeding anyway since server has successfully authorized verification state:", dbErr);
        }

        setFeedback('تهانينا، تم تأكيد بريدك الإلكتروني بنجاح تام! جاري تفعيل حسابك وحجزك...');
        setTimeout(async () => {
          await onCheckStatus();
        }, 1500);
      } else {
        setErrorText(data.error || 'رمز OTP غير صحيح أو قد انتهت صلاحيته للتحقق.');
      }
    } catch (err: any) {
      console.error('OTP confirmation request failure:', err);
      setErrorText(err?.message ? `فشل طلب التحقق من الرمز: ${err.message}` : 'حدث خطأ أثناء إتمام عملية التحقق مع خوادم مراحل. يرجى المحاولة لاحقاً.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendEmailOTP = async () => {
    if (!auth.currentUser) return;
    setSending(true);
    setFeedback('');
    setErrorText('');
    setOtpCode('');

    try {
      const apiBase = getApiBaseUrl();
      const data = await reliableFetch(`${apiBase}/api/send-email-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, uid: auth.currentUser.uid })
      });

      if (data.success) {
        setFeedback('تم إرسال كود تفعيل بريدي (OTP) جديد بنجاح! تفقد بريدك الوارد.');
      } else {
        setErrorText(data.error || 'عذراً، فشل إرسال كود OTP جديد بريدياً.');
      }
    } catch (err: any) {
      console.error('Failed to trigger OTP resend:', err);
      setErrorText(err?.message ? `فشل طلب إرسال الرمز: ${err.message}` : 'تعذر الاتصال بخوادم إرسال التفعيل المعتمدة لمراحل. يرجى التحقق من اتصال الإنترنت.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-rim-bg flex flex-col justify-between py-12 px-6" dir="rtl">
      <div className="max-w-md mx-auto w-full">
        <header className="flex items-center justify-center gap-1.5 mb-10">
          <Star className="text-rim-gold fill-rim-gold w-5 h-5 shrink-0" />
          <span className="font-extrabold text-rim-green text-lg font-sans">مراحل • Marahil Transit</span>
        </header>

        {/* EMAIL OTP PRIMARY INTERFACE */}
        <div className="bg-white rounded-3xl p-7 shadow-sm border border-rim-gray/50 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-6">
            <KeyRound className="w-8 h-8 text-rim-green animate-pulse" />
          </div>

          <h2 className="text-2xl font-bold text-rim-green font-sans mb-3">
            تأكيد حساب البريد (رمز OTP)
          </h2>
          
          <p className="text-sm text-on-surface-variant leading-relaxed mb-6 font-semibold">
            أرسلنا رمز تفعيل بريدي آمن مكون من 6 أرقام حصرية لتنشيط تذاكر الرحلات وباقات السفر الخاصة بكم إلى:
          </p>

          <div className="bg-rim-bg/40 border border-rim-gray rounded-2xl p-4 mb-6">
            <div className="flex gap-2.5 items-center justify-center font-mono text-sm text-rim-green font-bold">
              <Mail className="w-4.5 h-4.5 text-rim-green" />
              <span>{email || 'بريدك الإلكتروني'}</span>
            </div>
            <p className="text-[10px] text-on-surface-variant/80 mt-1.5 leading-relaxed">
              يرجى فتح بريدك الإلكتروني (الوارد أو الرسائل غير المرغوب فيها) وكتابة الرمز لتفعيل محفظتك ومقاعدك فوراً.
            </p>
          </div>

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

          <form onSubmit={handleVerifyEmailOTP} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="0 0 0 0 0 0"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                disabled={verifying}
                className="w-full py-3.5 bg-rim-bg/30 border border-rim-gray rounded-xl focus:border-rim-green focus:outline-none text-2xl font-extrabold text-center tracking-widest font-sans max-w-[200px]"
                dir="ltr"
              />
            </div>

            <div className="space-y-3 font-sans pt-2">
              <button
                type="submit"
                disabled={verifying || sending}
                className="w-full py-3.5 bg-rim-green hover:bg-rim-green-light text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {verifying ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4.5 h-4.5" />
                )}
                <span>تفعيل بريدي وتأكيد الحساب</span>
              </button>

              <button
                type="button"
                onClick={handleResendEmailOTP}
                disabled={verifying || sending}
                className="w-full py-3 border border-rim-gray hover:bg-rim-bg/50 text-on-surface font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {sending ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin text-rim-green" />
                ) : (
                  <RefreshCw className="w-4.5 h-4.5 text-rim-green" />
                )}
                <span>إعادة إرسال رمز الـ OTP</span>
              </button>

              <div className="relative my-4 text-center">
                <hr className="border-rim-gray" />
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="w-full py-3 hover:bg-red-50 border border-red-200 text-red-600 font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 font-sans"
              >
                <LogOut className="w-4.5 h-4.5" />
                <span>تسجيل الخروج والعودة</span>
              </button>
            </div>
          </form>
        </div>

        <div className="text-center text-xs text-on-surface-variant/70 mt-8 flex items-center justify-center gap-1 font-sans">
          <span>RIM Transit • نظام الناقل الإلكتروني المرخص</span>
        </div>
      </div>
    </div>
  );
}
