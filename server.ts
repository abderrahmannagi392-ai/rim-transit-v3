import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { readFileSync } from 'fs';
import nodemailer from 'nodemailer';
import { initializeApp, getApps } from 'firebase-admin/app';

// Load environment variables
dotenv.config();

const app = reportExpressErrors(express());
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Load Firebase configuration details to initialize server-side Admin SDK
let firebaseConfig: any = {};
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  firebaseConfig = JSON.parse(readFileSync(configPath, 'utf8'));
} catch (e) {
  console.error('[Transit App Server] Could not load firebase configuration file:', e);
}

import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

// Initialize Admin SDK with automatic ADC / container auth fallback
if (getApps().length === 0) {
  initializeApp({
    projectId: firebaseConfig.projectId || 'marahil-957ca'
  });
}

// Instantiate target admin DB safely with multi-database fallback
let adminDb: any;
const appInstance = getApps().length > 0 ? getApps()[0] : undefined;
if (firebaseConfig.firestoreDatabaseId) {
  try {
    adminDb = getAdminFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  } catch (dbErr) {
    console.warn('[Transit App Server] Could not select admin database with databaseId string, fallback to default:', dbErr);
    adminDb = getAdminFirestore(appInstance);
  }
} else {
  adminDb = getAdminFirestore(appInstance);
}

// In-memory highly reliable OTP storage system
interface EmailOTP {
  uid: string;
  email: string;
  code: string;
  expiresAt: number;
}
const emailOtps = new Map<string, EmailOTP>();

function reportExpressErrors(expressApp: express.Express) {
  return expressApp;
}

// Basic health check API endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Secure API endpoint: Generate and deliver a 6-digit email OTP
app.post('/api/send-email-otp', async (req, res) => {
  const { email, uid } = req.body;
  if (!email || !uid) {
    return res.status(400).json({ error: 'البريد الإلكتروني ومعرف المسافر مطلوبان لإتمام الإرسال.' });
  }

  try {
    // 1. Strict Environment Check for ALL SMTP variables (Requirement 5)
    const missingVars: string[] = [];
    if (!process.env.SMTP_HOST) missingVars.push('SMTP_HOST');
    if (!process.env.SMTP_PORT) missingVars.push('SMTP_PORT');
    if (!process.env.SMTP_USER) missingVars.push('SMTP_USER');
    if (!process.env.SMTP_PASS) missingVars.push('SMTP_PASS');

    if (missingVars.length > 0) {
      const errorMsg = `تعذر إرسال رمز التحقق: المتغيرات المطلوبة في إعدادات الخادم مفقودة: [${missingVars.join(', ')}]. يرجى تكوينها بالكامل في لوحة إعدادات التطبيق لتمكين إرسال OTP حقيقي.`;
      
      // Save failed audit log (Requirement 6)
      try {
        await adminDb.collection('otp_audit_logs').add({
          uid: uid,
          email: email.trim().toLowerCase(),
          otpCreatedAt: new Date().toISOString(),
          otpSentAt: new Date().toISOString(),
          status: 'failed',
          failureReason: `Missing SMTP environment variables: ${missingVars.join(', ')}`
        });
      } catch (logErr) {
        console.error('[Audit Log Save Error] Failed to write missing SMTP audit log:', logErr);
      }

      return res.status(400).json({ error: errorMsg });
    }

    const smtpUser = process.env.SMTP_USER!.trim();
    const smtpHost = process.env.SMTP_HOST!.trim();
    const smtpPort = parseInt(process.env.SMTP_PORT!.trim(), 10);
    const smtpPass = process.env.SMTP_PASS!.trim();

    // Generate a secure 6-digit numeric verification OTP (Requirement 2)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Save strictly inside the secure system in-memory store as backup
    emailOtps.set(uid, {
      uid,
      email: email.trim().toLowerCase(),
      code: otpCode,
      expiresAt
    });

    // Save strictly inside the persistent central Firestore database (under collection 'otp_codes')
    // This overwrites any previous verification attempt document, satisfying the auto-invalidation requirement.
    try {
      // Void previous active OTP codes by setting a clean new transaction/document state on doc(uid)
      await adminDb.collection('otp_codes').doc(uid).set({
        otp: otpCode,
        uid: uid,
        email: email.trim().toLowerCase(),
        expiresAt: expiresAt,
        createdAt: new Date().toISOString(),
        used: false
      });
      console.log(`[Firestore OTP Saved] Invalidation accomplished on rewrite. Securely saved OTP code for UID: ${uid} in otp_codes`);
    } catch (fsErr: any) {
      console.error('[Firestore Save Error] Failed to persist OTP inside otp_codes collection:', fsErr);
      return res.status(500).json({ error: `فشل نظام قواعد بيانات مراحل على خوادم Google Cloud أثناء حفظ الرمز: ${fsErr?.message || fsErr}` });
    }

    // Initialize SMTP transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // True for port 465, false for other ports (like 587 with STARTTLS)
      auth: {
        user: smtpUser,
        pass: smtpPass
      },
      tls: {
        rejectUnauthorized: false // Avoid potential certificate handshaking issues in container runtimes
      }
    });

    // Verify SMTP connection immediately (Requirement 4)
    try {
      await transporter.verify();
      console.log(`[SMTP Connected Successfully] Verified login for user ${smtpUser}`);
    } catch (verifyErr: any) {
      const smtpErrorMsg = `فشل الاتصال والمصادقة مع خادم SMTP الخاص بك (${smtpUser}) على الهوست ${smtpHost}:${smtpPort}. خطأ Nodemailer: ${verifyErr.message || verifyErr}`;
      console.error(`[SMTP Major Failure]`, verifyErr);
      
      // Save failed audit log (Requirement 6)
      try {
        await adminDb.collection('otp_audit_logs').add({
          uid: uid,
          email: email.trim().toLowerCase(),
          otpCreatedAt: new Date(expiresAt - 10 * 60 * 1000).toISOString(),
          otpSentAt: new Date().toISOString(),
          status: 'failed',
          failureReason: smtpErrorMsg
        });
      } catch (logErr) {
        console.error('[Audit Log Save Error] Failed to write failed SMTP verify log:', logErr);
      }

      return res.status(500).json({ error: smtpErrorMsg });
    }

    // Premium custom localized structural HTML email
    const emailHtml = `
      <div dir="rtl" style="font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 32px 24px; border: 1px solid #e2e8f0; border-radius: 24px; background-color: #ffffff; text-align: right;">
        <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
          <h2 style="color: #0d5c3a; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">مراحل • Marahil</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0; font-weight: 500;">تطبيق حجز تذاكر الحافلات الرسمي الأول في موريتانيا</p>
        </div>
        <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 18px; padding: 24px 20px; margin-bottom: 20px;">
          <h3 style="color: #1e293b; margin: 0 0 12px 0; font-size: 18px; font-weight: 700; text-align: center;">رمز تأكيد البريد الإلكتروني (OTP)</h3>
          <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0; text-align: center;">
            مرحباً بك في مراحل! لإكمال تفعيل حسابك وحماية تذاكر حجز مقاعد السفر الخاصة بك، يرجى ملء الرمز المكون من 6 أرقام التالي في صفحة التحقق الفورية:
          </p>
          <div style="text-align: center; font-size: 38px; font-weight: 800; color: #0d5c3a; letter-spacing: 10px; margin: 24px 0; font-family: 'Courier New', Courier, monospace; background-color: #ffffff; border: 1px dashed #cbd5e1; padding: 12px; border-radius: 12px; display: inline-block; min-width: 200px;">
            ${otpCode}
          </div>
          <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; margin: 16px 0 0 0; text-align: center; font-weight: 500;">
            * هذا الرمز صالح للاستخدام البريدي الفردي لمدة 10 دقائق فقط. لا تشارك هذا الرمز مطلقاً مع أي طرف آخر لضمان سرية حسابك.
          </p>
        </div>
        <div style="text-align: center; color: #94a3b8; font-size: 11px; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px; font-weight: 400;">
          © ${new Date().getFullYear()} Marahil Passenger Transports. كافة الحقوق محفوظة لشركة مراحل ووزارة النقل الموريتانية.
        </div>
      </div>
    `;

    // 3. Send the real email and save success logs
    await transporter.sendMail({
      from: `"مراحل • Marahil" <${smtpUser}>`,
      to: email.trim().toLowerCase(),
      subject: `رمز التفعيل الخاص بك: ${otpCode} • تطبيق حجز حافلات مراحل`,
      html: emailHtml
    });

    console.log(`[Email OTP sent to ${email} successfully] Auth code generated: ${otpCode}`);

    // Save successful audit log (Requirement 6)
    try {
      await adminDb.collection('otp_audit_logs').add({
        uid: uid,
        email: email.trim().toLowerCase(),
        otpCreatedAt: new Date(expiresAt - 10 * 60 * 1000).toISOString(),
        otpSentAt: new Date().toISOString(),
        status: 'success',
        failureReason: null
      });
      console.log(`[Audit Log] Saved successful SMTP dispatch log for UID: ${uid}`);
    } catch (logErr) {
      console.error('[Audit Log Save Error] Failed to write successful SMTP dispatch log:', logErr);
    }

    return res.json({ success: true, message: 'تم إرسال الرمز بنجاح إلى بريدك الإلكتروني.' });

  } catch (err: any) {
    console.error('[Email OTP Delivery Failure] Details:', err);
    const deliveryErrorMsg = `فشل إرسال كود تفعيل البريد الإلكتروني الفعلي عبر خادم SMTP: ${err.message || err}`;
    
    // Save failed audit log inside general error catch (Requirement 6)
    try {
      await adminDb.collection('otp_audit_logs').add({
        uid: uid,
        email: email.trim().toLowerCase(),
        otpCreatedAt: new Date().toISOString(),
        otpSentAt: new Date().toISOString(),
        status: 'failed',
        failureReason: deliveryErrorMsg
      });
    } catch (logErr) {
      console.error('[Audit Log Save Error] Failed to write failed SMTP delivery log:', logErr);
    }

    return res.status(500).json({ error: deliveryErrorMsg });
  }
});

// Secure API endpoint: Verify a 6-digit email OTP and update Firestore state
app.post('/api/verify-email-otp', async (req, res) => {
  const { email, uid, code } = req.body;
  if (!email || !uid || !code) {
    return res.status(400).json({ error: 'المعلومات الكاملة لرمز الـ OTP مطلوبة للتفعيل.' });
  }

  try {
    // 1. Fetch OTP registration status directly from Firestore for solid central verification
    let otpData: any = null;
    let fromFirestore = false;

    try {
      const otpDocSnap = await adminDb.collection('otp_codes').doc(uid).get();
      if (otpDocSnap.exists) {
        otpData = otpDocSnap.data();
        fromFirestore = true;
      }
    } catch (fsReadErr: any) {
      console.warn('[Firestore OTP Read Failure] Falling back to in-memory system buffer:', fsReadErr);
    }

    // 2. Fallback to in-memory registration buffer if firestore lookup succeeded empty or failed
    if (!otpData) {
      otpData = emailOtps.get(uid);
    }

    if (!otpData) {
      return res.status(400).json({ error: 'لم يتم العثور على طلب تفعيل نشط لهذا الحساب. يرجى إعادة إرسال الرمز وتجربة ذلك.' });
    }

    // 3. Compare security verify values
    const originalCode = fromFirestore ? otpData.otp : otpData.code;
    if (String(originalCode).trim() !== code.trim()) {
      return res.status(400).json({ error: 'رمز الـ OTP الذي أدخلته غير مطابق للكود المرسل لبريدك الإلكتروني.' });
    }

    if (otpData.used === true) {
      return res.status(400).json({ error: 'عذراً، هذا الكود تم استخدامه مسبقاً في تفعيل الحساب ولا يدعم التكرار.' });
    }

    if (otpData.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'عذراً، انتهت صلاحية هذا الرمز (10 دقائق كحد أقصى). يرجى طلب رمز تأكيد جديد.' });
    }

    // 4. Update the user record DIRECTLY in the Firestore DB using Admin SDK bypass
    try {
      await adminDb.collection('users').doc(uid).set({
        emailVerified: true,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      console.log(`[Admin DB Match Saved] Marked users/${uid} as emailVerified = true in central database.`);
    } catch (userSaveErr: any) {
      console.error('[Admin DB Save Error] Failed to update user verification state:', userSaveErr);
      return res.status(500).json({ error: `فشل تحديث ملف المستخدم في قاعدة البيانات: ${userSaveErr?.message || userSaveErr}` });
    }

    // 5. Clean up/delete OTP to prevent replay attacks entirely as explicitly requested
    try {
      await adminDb.collection('otp_codes').doc(uid).delete();
      console.log(`[Firestore Cleanup] Deleted OTP database document from otp_codes for UID: ${uid} successfully.`);
    } catch (cleanErr: any) {
      console.warn('[Firestore Cleanup Warning] Could not remove OTP document from ' + 'otp_codes:', cleanErr);
    }
    emailOtps.delete(uid);

    console.log(`[Email OTP Verification Accomplished] UID: ${uid} - OTP verified successfully.`);
    return res.json({ success: true, message: 'تهانينا، تم التحقق من حسابك بنجاح.' });

  } catch (err: any) {
    console.error('[Email OTP Verification Exception]:', err);
    return res.status(500).json({ error: `فشلت مزامنة تفعيل الحساب: ${err.message || err}` });
  }
});

function getCleanDigits(val: string) {
  let digits = val.replace(/[^\d]/g, '');
  if (digits.startsWith('00222')) {
    digits = digits.substring(5);
  } else if (digits.startsWith('222') && digits.length > 8) {
    digits = digits.substring(3);
  }
  return digits;
}

function formatMauritanianPhone(val: string) {
  const digits = getCleanDigits(val);
  return '+222' + digits;
}

// Secure API endpoint: Check if a Mauritanian Phone number is already registered in Firestore users collection
app.post('/api/check-phone-registered', async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'رقم الهاتف الموريتاني مطلوب للتحقق.' });
  }

  try {
    const formattedPhone = formatMauritanianPhone(phone);
    console.log(`[Phone Check] Checking if phone ${formattedPhone} is registered...`);

    const usersColl = adminDb.collection('users');

    // First query
    const q1 = await usersColl.where('phone', '==', formattedPhone).limit(1).get();
    if (!q1.empty) {
      const userData = q1.docs[0].data();
      return res.json({ registered: true, email: userData.email, fullName: userData.fullName || userData.name });
    }

    // Second query fallback
    const q2 = await usersColl.where('phoneNumber', '==', formattedPhone).limit(1).get();
    if (!q2.empty) {
      const userData = q2.docs[0].data();
      return res.json({ registered: true, email: userData.email, fullName: userData.fullName || userData.name });
    }

    return res.json({ registered: false });
  } catch (err: any) {
    console.error('[Phone Registration Check Failure] Details:', err);
    return res.status(500).json({ error: `فشل نظام التحقق من حساب الهاتف على الخادم: ${err.message || err}` });
  }
});

// Web Client Integration (Development & Production modes)
async function setupWebServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Mount Vite dev server middleware so browser and UI hot-reload work natively
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend assets built in /dist in production mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Transit App Server] Online and routing traffic on: http://0.0.0.0:${PORT}`);
  });
}

setupWebServer();

