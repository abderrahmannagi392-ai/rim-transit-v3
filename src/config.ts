/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Returns the resolved API base URL for server-side endpoints.
 * It intelligently falls back based on the current context:
 * 1. Checks VITE_API_BASE_URL (explicit config)
 * 2. Checks if running on a real web deployment domain (Cloud Run / AI Studio preview)
 * 3. Falls back to the standard development/preview URL for physical mobile tests (APK/AAB)
 */
export function getApiBaseUrl(): string {
  // Strictly enforce the production backend API URL
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.trim().replace(/\/$/, "");
  }
  return "https://marahil-backend.onrender.com";
}

export interface ReliableFetchOptions {
  maxRetries?: number;
  timeoutMs?: number;
}

/**
 * Perform a reliable fetch with automatic timeout, retry on network errors,
 * offline detection, and pristine Arabic error reporting (no generic Failed to fetch or HTML output crashes).
 */
export async function reliableFetch(
  url: string,
  options: RequestInit = {},
  config: ReliableFetchOptions = {}
): Promise<any> {
  const maxRetries = config.maxRetries ?? 3;
  const timeoutMs = config.timeoutMs ?? 15000;
  
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    // Check if browser/device is reported as offline
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error(
        "يرجى التحقق من اتصالك بالإنترنت. جهازك غير متصل حالياً بالشبكة."
      );
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(id);

      const contentType = response.headers.get('content-type') || '';
      
      if (!contentType.includes('application/json')) {
        const rawText = await response.text();
        // If it's an HTML error from a reverse proxy or Render spin-up pages, parse a readable message
        if (rawText.includes('<html') || rawText.includes('<!DOCTYPE') || rawText.includes('<!doctype')) {
          const titleMatch = rawText.match(/<title>([\s\S]*?)<\/title>/i);
          const bodyText = titleMatch ? titleMatch[1].trim() : "خادم غير متاح مؤقتاً (استجابة HTML غير صالحة)";
          throw new Error(
            `استجابة غير متوقعة من خوادم مراحل (HTML). خطأ خادم: ${bodyText}. (كود الحالة: ${response.status})`
          );
        }
        throw new Error(
          `استجابة غير صالحة من الخادم (ليست JSON). التفاصيل: ${rawText.substring(0, 150)}`
        );
      }

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `خطأ استجابة HTTP (الحالة: ${response.status})`);
      }

      return data;
    } catch (err: any) {
      clearTimeout(id);
      lastError = err;

      // Determine if the error is retryable (timeout, network error, or transient Server 502/503/504)
      const isAbortError = err.name === 'AbortError' || err.message?.includes('abort');
      const isNetworkError = err.message?.includes('fetch') || err.message?.includes('NetworkError') || err.message?.includes('Failed to fetch');
      const isTransientServerError = err.message?.includes('502') || err.message?.includes('503') || err.message?.includes('504');

      const isRetryable = isAbortError || isNetworkError || isTransientServerError;

      if (!isRetryable || attempt === maxRetries) {
        break;
      }

      // Wait before retrying (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
      console.warn(`[Network Retry] Attempt ${attempt} failed. Retrying in ${delay}ms... Error: ${err.message}`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }

  // Handle final error reporting with robust localized descriptions
  if (lastError && lastError.name === 'AbortError') {
    throw new Error(
      "انتهت مهلة الاتصال بالخادم. يرجى المحاولة مرة أخرى حيث قد يستغرق خادم Render بعض الوقت للبدء من جديد إذا كان خاملاً."
    );
  }
  
  if (lastError && (lastError.message?.includes('Failed to fetch') || lastError.message?.includes('NetworkError'))) {
    throw new Error(
      "فشل الاتصال بخادم مراحل. يرجى التحقق من اتصال الإنترنت وتفعيل شبكة الجيل الثالث/الرابع (3G/4G) والمحاولة مرة أخرى."
    );
  }

  throw lastError || new Error("حدث خطأ غير معروف في الاتصال بالشبكة.");
}
