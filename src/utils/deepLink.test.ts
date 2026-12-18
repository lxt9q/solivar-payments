import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  PAYMENT_METHODS,
  PaymentMethod,
  buildWhatsAppReceiptUrl,
  hasValidDirectPayUrl,
} from '../data/payments';
import {
  buildAndroidIntentUrl,
  buildAppStoreUrl,
  copyAndOpenApp,
  copyToClipboard,
  detectOS,
} from './deepLink';

const getMethod = (id: string): PaymentMethod => {
  const found = PAYMENT_METHODS.find((m) => m.id === id);
  if (!found) throw new Error(`Missing payment method: ${id}`);
  return found;
};

describe('detectOS', () => {
  it('detects Android user agents', () => {
    expect(
      detectOS(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36'
      )
    ).toBe('android');
  });

  it('detects iOS user agents', () => {
    expect(
      detectOS(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15'
      )
    ).toBe('ios');
    expect(
      detectOS(
        'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15'
      )
    ).toBe('ios');
  });

  it('detects desktop user agents and empty strings as desktop', () => {
    expect(
      detectOS(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0'
      )
    ).toBe('desktop');
    expect(detectOS('')).toBe('desktop');
  });
});

describe('buildAndroidIntentUrl', () => {
  it('builds scheme + package + Play Store fallback intent for Floosak', () => {
    const floosak = getMethod('floosak');
    const url = buildAndroidIntentUrl(floosak);
    expect(url).toContain('intent://open#Intent;scheme=floosak;');
    expect(url).toContain('package=co.ysys.floosak;');
    expect(url).toContain(
      'S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dco.ysys.floosak;end'
    );
  });

  it('builds package launcher intent with Play Store fallback when no scheme is defined', () => {
    const kuraimi = getMethod('kuraimi-transfer');
    const url = buildAndroidIntentUrl(kuraimi);
    expect(url).toContain('intent://#Intent;package=com.KuraimiBank;');
    expect(url).toContain('action=android.intent.action.MAIN;');
    expect(url).toContain(
      'S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.KuraimiBank;end'
    );
  });

  it('builds Binance Pay send-screen intent with bnc scheme, package, and Play Store fallback', () => {
    const binance: PaymentMethod = {
      ...getMethod('binance-pay'),
      directPayUrl: '',
    };
    const url = buildAndroidIntentUrl(binance);
    expect(url).toBe(
      'intent://app.binance.com/payment/send#Intent;scheme=bnc;package=com.binance.dev;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.binance.dev;end'
    );
  });

  it('produces valid Android intent and iOS App Store URLs for all 11 payment methods', () => {
    expect(PAYMENT_METHODS).toHaveLength(11);
    for (const method of PAYMENT_METHODS) {
      expect(method.androidPackage.trim().length).toBeGreaterThan(0);
      expect(method.iosAppId.trim()).toMatch(/^\d+$/);

      const intentUrl = buildAndroidIntentUrl(method);
      expect(intentUrl.startsWith('intent://')).toBe(true);
      expect(intentUrl).toContain(`package=${method.androidPackage};`);
      expect(intentUrl).toContain(
        `S.browser_fallback_url=${encodeURIComponent(
          `https://play.google.com/store/apps/details?id=${method.androidPackage}`
        )};end`
      );

      const appStoreUrl = buildAppStoreUrl(method.iosAppId);
      expect(appStoreUrl).toBe(`https://apps.apple.com/app/id${method.iosAppId}`);

      // Guard against demo/invalid custom iOS schemes (e.g. Branch.io sample scheme)
      if (method.iosScheme) {
        expect(method.iosScheme).not.toContain('branchsters');
        expect(method.iosScheme).toMatch(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//);
      }
    }
  });
});

describe('copyToClipboard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns false for empty strings', async () => {
    expect(await copyToClipboard('')).toBe(false);
  });

  it('uses navigator.clipboard.writeText when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const result = await copyToClipboard('779783647');
    expect(result).toBe(true);
    expect(writeText).toHaveBeenCalledWith('779783647');
  });

  it('falls back to document.execCommand when clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Not allowed'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const execSpy = vi.fn().mockReturnValue(true);
    document.execCommand = execSpy;

    const result = await copyToClipboard('2224617');
    expect(result).toBe(true);
    expect(execSpy).toHaveBeenCalledWith('copy');
  });
});

describe('copyAndOpenApp', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('copies number only on desktop without navigating and includes inAppSteps', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const navigate = vi.fn();

    const kuraimi = getMethod('kuraimi-transfer');
    const res = await copyAndOpenApp(kuraimi, {
      currency: 'USD',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      navigate,
    });

    expect(res.os).toBe('desktop');
    expect(res.number).toBe('3088876497');
    expect(writeText).toHaveBeenCalledWith('3088876497');
    expect(navigate).not.toHaveBeenCalled();
    expect(res.toast.title).toContain('3088876497');
    expect(res.toast.description).toBe(kuraimi.inAppSteps);
  });

  it('opens Android intent on Android devices', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const navigate = vi.fn();

    const onecash = getMethod('onecash');
    const res = await copyAndOpenApp(onecash, {
      userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-S918B)',
      navigate,
    });

    expect(res.os).toBe('android');
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0][0]).toContain(
      'intent://feature#Intent;scheme=onecash;package=com.one.onecustomer;'
    );
  });

  it('builds universal HTTPS App Store URL for iOS compatibility across Safari and in-app browsers', () => {
    const jaib = getMethod('jaib');
    expect(buildAppStoreUrl(jaib.iosAppId)).toBe(
      'https://apps.apple.com/app/id6472856710'
    );
  });

  it('opens Floosak directly via universal App Store link on iOS without invalid custom scheme', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const navigate = vi.fn();

    const floosak = getMethod('floosak');
    const res = await copyAndOpenApp(floosak, {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      navigate,
    });

    expect(floosak.iosScheme).toBeUndefined();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(buildAppStoreUrl(floosak.iosAppId));
    expect(res.launchedUrl).toBe('https://apps.apple.com/app/id1382486018');
  });

  it('launches Binance Pay send-screen deep link on iOS with 2500ms App Store fallback when directPayUrl is empty', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const navigate = vi.fn();

    const binance: PaymentMethod = {
      ...getMethod('binance-pay'),
      directPayUrl: '',
    };
    const res = await copyAndOpenApp(binance, {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)',
      navigate,
    });

    expect(writeText).toHaveBeenCalledWith('1006024449');
    expect(res.launchedUrl).toBe('bnc://app.binance.com/payment/send');
    expect(navigate).toHaveBeenNthCalledWith(
      1,
      'bnc://app.binance.com/payment/send'
    );

    vi.advanceTimersByTime(2499);
    expect(navigate).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenNthCalledWith(
      2,
      'https://apps.apple.com/app/id1436799971'
    );
  });

  it('opens Binance directPayUrl when configured with a valid URL', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const navigate = vi.fn();

    const binanceWithDirect: PaymentMethod = {
      ...getMethod('binance-pay'),
      directPayUrl: 'https://app.binance.com/uni-qr/solivar-test',
    };

    const binanceWithoutDirect: PaymentMethod = {
      ...getMethod('binance-pay'),
      directPayUrl: '',
    };

    expect(hasValidDirectPayUrl(binanceWithoutDirect)).toBe(false);
    expect(hasValidDirectPayUrl(getMethod('binance-pay'))).toBe(true);
    expect(hasValidDirectPayUrl(binanceWithDirect)).toBe(true);

    const res = await copyAndOpenApp(binanceWithDirect, {
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
      navigate,
    });

    expect(writeText).toHaveBeenCalledWith('1006024449');
    expect(navigate).toHaveBeenCalledWith(
      'https://app.binance.com/uni-qr/solivar-test'
    );
    expect(res.launchedUrl).toBe('https://app.binance.com/uni-qr/solivar-test');
  });

  it('builds WhatsApp receipt URL with payment method name and currency', () => {
    const kuraimi = getMethod('kuraimi-transfer');
    const url = buildWhatsAppReceiptUrl(kuraimi, 'SAR');
    expect(url).toContain('https://wa.me/967777443318?text=');
    expect(decodeURIComponent(url)).toContain('تحويل كريمي (ريال سعودي)');
  });

  it('reports honest fallback toast when clipboard copy fails', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
      configurable: true,
    });
    document.execCommand = vi.fn().mockReturnValue(false);

    const haseb = getMethod('kuraimi-haseb');
    const res = await copyAndOpenApp(haseb, {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      navigate: vi.fn(),
    });

    expect(res.copied).toBe(false);
    expect(res.toast.title).toContain('تعذر النسخ التلقائي');
    expect(res.toast.title).toContain('2224617');
  });

  it('cleans up visibilitychange listener after iOS fallback fires, cancels fallback when page hides, and deduplicates rapid double-taps', async () => {
    vi.useFakeTimers();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    const removeDocSpy = vi.spyOn(document, 'removeEventListener');
    const navigate = vi.fn();

    const binance: PaymentMethod = {
      ...getMethod('binance-pay'),
      directPayUrl: '',
    };
    await copyAndOpenApp(binance, {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      navigate,
      fallbackDelayMs: 1800,
    });

    vi.advanceTimersByTime(1800);
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(removeDocSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function)
    );

    // Rapid double-tap should cancel the first timer so App Store fallback fires only once
    navigate.mockClear();
    await copyAndOpenApp(binance, {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      navigate,
      fallbackDelayMs: 1800,
    });
    vi.advanceTimersByTime(500);
    await copyAndOpenApp(binance, {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      navigate,
      fallbackDelayMs: 1800,
    });
    vi.advanceTimersByTime(1800);
    // 2 scheme launches + 1 single App Store fallback (not 2)
    expect(navigate).toHaveBeenCalledTimes(3);
    expect(navigate).toHaveBeenNthCalledWith(
      3,
      buildAppStoreUrl(binance.iosAppId)
    );

    // Now test cancellation when page becomes hidden
    navigate.mockClear();
    await copyAndOpenApp(binance, {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      navigate,
      fallbackDelayMs: 1800,
    });
    Object.defineProperty(document, 'hidden', {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(2000);
    expect(navigate).toHaveBeenCalledTimes(1);

    // Restore document.hidden
    Object.defineProperty(document, 'hidden', {
      value: false,
      configurable: true,
    });
  });
});
