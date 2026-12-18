import {
  CurrencyCode,
  PaymentMethod,
  getActiveNumber,
  hasValidDirectPayUrl,
} from '../data/payments';

export type DeviceOS = 'android' | 'ios' | 'desktop';

export interface ToastPayload {
  title: string;
  description?: string;
}

export function detectOS(userAgent?: string): DeviceOS {
  const ua =
    userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (/android/i.test(ua)) return 'android';
  if (/iPad|iPhone|iPod/i.test(ua)) return 'ios';
  // iPadOS 13+ reports Macintosh in UA with touch support
  if (
    userAgent === undefined &&
    typeof navigator !== 'undefined' &&
    /Macintosh/i.test(ua) &&
    navigator.maxTouchPoints > 1
  ) {
    return 'ios';
  }
  return 'desktop';
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('aria-hidden', 'true');
    textarea.setAttribute('inputmode', 'none');
    // iOS Safari requires editable non-readonly textarea inside viewport (1x1 transparent)
    // to avoid horizontal scroll jumps and virtual keyboard flashes
    textarea.contentEditable = 'true';
    textarea.readOnly = false;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.padding = '0';
    textarea.style.border = '0';
    textarea.style.fontSize = '16px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);

    textarea.focus({ preventScroll: true });
    const selection = window.getSelection?.();
    if (selection && document.createRange) {
      const range = document.createRange();
      range.selectNodeContents(textarea);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    textarea.setSelectionRange(0, text.length);

    const ok = document.execCommand('copy');
    selection?.removeAllRanges();
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function buildPlayStoreUrl(androidPackage: string): string {
  return `https://play.google.com/store/apps/details?id=${encodeURIComponent(
    androidPackage
  )}`;
}

export function buildAppStoreUrl(iosAppId: string): string {
  // Universal HTTPS link works reliably across iOS Safari, Chrome iOS, and in-app browsers
  // (Instagram/WhatsApp), opening App Store cleanly with an "Open" button when installed.
  return `https://apps.apple.com/app/id${encodeURIComponent(iosAppId)}`;
}

export function buildAndroidIntentUrl(method: PaymentMethod): string {
  const fallbackUrl = encodeURIComponent(
    buildPlayStoreUrl(method.androidPackage)
  );

  if (method.androidScheme) {
    const match = method.androidScheme.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/(.*)$/);
    if (match) {
      const scheme = match[1];
      const hostAndPath = match[2] || '';
      return `intent://${hostAndPath}#Intent;scheme=${scheme};package=${method.androidPackage};S.browser_fallback_url=${fallbackUrl};end`;
    }
  }

  // Try launching the installed Android app directly by package via Intent,
  // with automatic fallback to Google Play if not installed.
  return `intent://#Intent;package=${method.androidPackage};action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;S.browser_fallback_url=${fallbackUrl};end`;
}

export interface CopyAndOpenResult {
  copied: boolean;
  os: DeviceOS;
  number: string;
  toast: ToastPayload;
  launchedUrl?: string;
}

let activeIosFallbackCleanup: (() => void) | null = null;

export async function copyAndOpenApp(
  method: PaymentMethod,
  options?: {
    currency?: CurrencyCode;
    userAgent?: string;
    navigate?: (url: string) => void;
    fallbackDelayMs?: number;
  }
): Promise<CopyAndOpenResult> {
  const activeNumber = getActiveNumber(method, options?.currency);
  const copied = await copyToClipboard(activeNumber);
  const os = detectOS(options?.userAgent);
  const navigate =
    options?.navigate ??
    ((url: string) => {
      if (typeof window !== 'undefined') {
        window.location.href = url;
      }
    });

  // Special case: Binance Pay directPayUrl opens Binance app directly to Solivar Store pay screen
  if (hasValidDirectPayUrl(method) && method.directPayUrl) {
    const directUrl = method.directPayUrl.trim();
    const toast: ToastPayload = copied
      ? {
          title: `تم نسخ المعرّف (${activeNumber}) — جارٍ فتح رابط الدفع المباشر`,
          description: method.inAppSteps,
        }
      : {
          title: `جارٍ فتح رابط الدفع المباشر — انسخ المعرّف يدوياً (${activeNumber})`,
          description: method.inAppSteps,
        };

    if (os !== 'desktop' || options?.navigate) {
      navigate(directUrl);
    } else if (typeof window !== 'undefined') {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
    }

    return {
      copied,
      os,
      number: activeNumber,
      toast,
      launchedUrl: directUrl,
    };
  }

  if (os === 'desktop') {
    return {
      copied,
      os,
      number: activeNumber,
      toast: copied
        ? {
            title: `تم نسخ الرقم (${activeNumber})`,
            description: method.inAppSteps,
          }
        : {
            title: `تعذر النسخ التلقائي — انسخ الرقم يدوياً (${activeNumber})`,
            description: method.inAppSteps,
          },
    };
  }

  if (os === 'android') {
    const intentUrl = buildAndroidIntentUrl(method);
    const toast: ToastPayload = !copied
      ? {
          title: `تعذر النسخ التلقائي (${activeNumber}) — جارٍ فتح ${method.name}`,
          description: method.inAppSteps,
        }
      : method.androidScheme
        ? {
            title: `تم نسخ الرقم (${activeNumber}) — جارٍ فتح ${method.name}`,
            description: method.inAppSteps,
          }
        : {
            title: `تم نسخ الرقم (${activeNumber}) — اضغط "فتح" في Google Play ثم ألصق الرقم`,
            description: method.inAppSteps,
          };

    navigate(intentUrl);

    return {
      copied,
      os,
      number: activeNumber,
      toast,
      launchedUrl: intentUrl,
    };
  }

  // iOS
  const appStoreUrl = buildAppStoreUrl(method.iosAppId);
  if (method.iosScheme) {
    const delay = options?.fallbackDelayMs ?? 2500;
    navigate(method.iosScheme);

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      // Cancel any previously pending iOS fallback timer from a rapid double-tap
      if (activeIosFallbackCleanup) {
        activeIosFallbackCleanup();
        activeIosFallbackCleanup = null;
      }

      const startedAt = Date.now();
      let timer: number | null = null;
      const cleanup = () => {
        if (timer !== null) {
          window.clearTimeout(timer);
          timer = null;
        }
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', onPageHide);
        if (activeIosFallbackCleanup === cleanup) {
          activeIosFallbackCleanup = null;
        }
      };

      const onVisibilityChange = () => {
        if (document.hidden) {
          cleanup();
        }
      };

      const onPageHide = () => {
        cleanup();
      };

      timer = window.setTimeout(() => {
        timer = null;
        cleanup();
        if (!document.hidden && Date.now() - startedAt < delay + 800) {
          navigate(appStoreUrl);
        }
      }, delay);

      activeIosFallbackCleanup = cleanup;
      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('pagehide', onPageHide);
    }

    return {
      copied,
      os,
      number: activeNumber,
      toast: copied
        ? {
            title: `تم نسخ الرقم (${activeNumber}) — جارٍ فتح ${method.name}`,
            description: method.inAppSteps,
          }
        : {
            title: `تعذر النسخ التلقائي (${activeNumber}) — جارٍ فتح ${method.name}`,
            description: method.inAppSteps,
          },
      launchedUrl: method.iosScheme,
    };
  }

  navigate(appStoreUrl);
  return {
    copied,
    os,
    number: activeNumber,
    toast: copied
      ? {
          title: `تم نسخ الرقم (${activeNumber}) — اضغط "فتح" لتشغيل ${method.name} ثم ألصق الرقم`,
          description: method.inAppSteps,
        }
      : {
          title: `تعذر النسخ التلقائي (${activeNumber}) — افتح ${method.name}`,
          description: method.inAppSteps,
        },
    launchedUrl: appStoreUrl,
  };
}
