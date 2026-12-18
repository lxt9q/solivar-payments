import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  CopyCheck,
  Instagram,
  Moon,
  Send,
  ShieldCheck,
  Sun,
  Wallet,
} from 'lucide-react';
import {
  CurrencyCode,
  PAYMENT_METHODS,
  PaymentMethod,
  STORE_INFO,
} from './data/payments';
import { ToastPayload, copyAndOpenApp } from './utils/deepLink';
import { SolivarLogo } from './components/SolivarLogo';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import {
  BinancePayCard,
  KuraimiTransferCard,
} from './components/FeaturedCards';
import { WalletGrid } from './components/WalletGrid';
import { PaymentSheet } from './components/PaymentSheet';
import { Toast } from './components/Toast';

type ThemeMode = 'dark' | 'light';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem('solivar-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [kuraimiCurrency, setKuraimiCurrency] = useState<CurrencyCode>('YER');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(
    null
  );
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Apply theme class & persist to localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        theme === 'dark' ? '#0A1414' : '#F7FAFA'
      );
    }

    try {
      window.localStorage.setItem('solivar-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Cleanup toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((payload: ToastPayload) => {
    setToast(payload);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4800);
  }, []);

  const handleCopyAndOpen = useCallback(
    async (method: PaymentMethod, currency?: CurrencyCode) => {
      const effectiveCurrency =
        currency ?? (method.currencies ? kuraimiCurrency : undefined);
      const result = await copyAndOpenApp(method, {
        currency: effectiveCurrency,
      });
      showToast(result.toast);
    },
    [kuraimiCurrency, showToast]
  );

  const handleNumberCopied = useCallback(
    (number: string, method: PaymentMethod) => {
      showToast({
        title: `تم نسخ الرقم (${number})`,
        description: method.inAppSteps,
      });
    },
    [showToast]
  );

  const { kuraimiTransfer, gridMethods, binancePay } = useMemo(() => {
    const kuraimi = PAYMENT_METHODS.find((m) => m.id === 'kuraimi-transfer');
    const haseb = PAYMENT_METHODS.find((m) => m.id === 'kuraimi-haseb');
    const wallets = PAYMENT_METHODS.filter((m) => m.category === 'wallet');
    const binance = PAYMENT_METHODS.find((m) => m.id === 'binance-pay');
    return {
      kuraimiTransfer: kuraimi,
      gridMethods: haseb ? [haseb, ...wallets] : wallets,
      binancePay: binance,
    };
  }, []);

  return (
    <div className="min-h-screen solivar-grid-bg relative overflow-x-clip flex flex-col">
      {/* Sticky Matte Luxury Header */}
      <header className="relative z-20 border-b border-[#C6D9D9] dark:border-[#1E3333] bg-[#ECF3F3]/92 dark:bg-[#0A1414]/90 backdrop-blur-md sticky top-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SolivarLogo className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0E2424] dark:text-[#F3F8F8] leading-tight">
                <span className="font-brand tracking-wide uppercase">
                  {STORE_INFO.brandEnglish}
                </span>{' '}
                <span className="text-[#2D6E6E] dark:text-[#3B8F8F] font-normal">
                  |
                </span>{' '}
                {STORE_INFO.brandArabic}
              </h1>
              <p className="text-xs sm:text-sm text-[#4D6B6B] dark:text-[#8FA8A8] truncate mt-0.5">
                {STORE_INFO.tagline}
              </p>
            </div>
          </div>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={() =>
              setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
            }
            aria-label={
              theme === 'dark'
                ? 'التبديل إلى الوضع الفاتح'
                : 'التبديل إلى الوضع الداكن'
            }
            className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl solivar-btn-secondary text-xs font-semibold"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[#F3CA4D]" />
                <span className="hidden sm:inline">الوضع الفاتح</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#2D6E6E]" />
                <span className="hidden sm:inline">الوضع الداكن</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-10 sm:pb-14 space-y-4 sm:space-y-5">
        {/* 1) Compact Horizontal 3-Step Micro-Stepper + Security Strip */}
        <div className="space-y-2.5">
          <section
            aria-label="خطوات الدفع السريع"
            className="solivar-card rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3"
          >
            <ol className="flex flex-row items-start sm:items-center justify-between w-full">
              {/* Step 1: Choose Wallet */}
              <li className="flex-1 flex items-start sm:items-center min-w-0">
                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 shrink-0">
                  <span className="solivar-step-icon solivar-step-1 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF6F6] dark:bg-[#142626] border border-[#CFE0E0] dark:border-[#233E3E] text-[#2D6E6E] dark:text-[#66C2C2] flex items-center justify-center shrink-0">
                    <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#0E2424] dark:text-[#F3F8F8] whitespace-nowrap">
                    اختر المحفظة
                  </span>
                </div>
                {/* Sleek horizontal line + arrow connector aligned with icon center */}
                <div
                  className="flex-1 h-7 sm:h-8 flex items-center px-1.5 sm:px-3"
                  aria-hidden="true"
                >
                  <span className="solivar-step-line solivar-line-1 flex-1 h-[1.5px] bg-[#C9DDDD] dark:bg-[#253F3F] rounded-full" />
                  <ChevronLeft
                    className="solivar-step-arrow solivar-arrow-1 w-3.5 h-3.5 text-[#2D6E6E] dark:text-[#5EAFAF] -mx-0.5 shrink-0"
                    strokeWidth={2.4}
                  />
                  <span className="solivar-step-line solivar-line-1 flex-1 h-[1.5px] bg-[#C9DDDD] dark:bg-[#253F3F] rounded-full" />
                </div>
              </li>

              {/* Step 2: Copy & Open */}
              <li className="flex-1 flex items-start sm:items-center min-w-0">
                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 shrink-0">
                  <span className="solivar-step-icon solivar-step-2 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF6F6] dark:bg-[#142626] border border-[#CFE0E0] dark:border-[#233E3E] text-[#2D6E6E] dark:text-[#66C2C2] flex items-center justify-center shrink-0">
                    <CopyCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#0E2424] dark:text-[#F3F8F8] whitespace-nowrap">
                    انسخ وافتح
                  </span>
                </div>
                {/* Sleek horizontal line + arrow connector aligned with icon center */}
                <div
                  className="flex-1 h-7 sm:h-8 flex items-center px-1.5 sm:px-3"
                  aria-hidden="true"
                >
                  <span className="solivar-step-line solivar-line-2 flex-1 h-[1.5px] bg-[#C9DDDD] dark:bg-[#253F3F] rounded-full" />
                  <ChevronLeft
                    className="solivar-step-arrow solivar-arrow-2 w-3.5 h-3.5 text-[#2D6E6E] dark:text-[#5EAFAF] -mx-0.5 shrink-0"
                    strokeWidth={2.4}
                  />
                  <span className="solivar-step-line solivar-line-2 flex-1 h-[1.5px] bg-[#C9DDDD] dark:bg-[#253F3F] rounded-full" />
                </div>
              </li>

              {/* Step 3: Send Receipt */}
              <li className="shrink-0 flex items-start sm:items-center">
                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 shrink-0">
                  <span className="solivar-step-icon solivar-step-3 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#EFF6F6] dark:bg-[#142626] border border-[#CFE0E0] dark:border-[#233E3E] text-[#2D6E6E] dark:text-[#66C2C2] flex items-center justify-center shrink-0">
                    <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#0E2424] dark:text-[#F3F8F8] whitespace-nowrap">
                    أرسل الإيصال
                  </span>
                </div>
              </li>
            </ol>
          </section>

          {/* Warm-Gold Security & Beneficiary Verification Strip */}
          <div
            role="note"
            className="relative overflow-hidden rounded-xl bg-gradient-to-l from-[#FFF8E6] via-[#FFFBF2] to-[#F7FAFA] dark:from-[#221B0D] dark:via-[#151E1B] dark:to-[#101C1C] border border-[#E2B545]/50 dark:border-[#D9A73A]/40 px-3.5 py-2.5 flex items-center gap-2.5"
          >
            <span
              className="absolute inset-y-0 right-0 w-1 bg-[#D9A21B]"
              aria-hidden="true"
            />
            <span className="w-7 h-7 rounded-lg bg-[#F0B90B]/15 border border-[#D9A21B]/30 flex items-center justify-center shrink-0 text-[#A87200] dark:text-[#F3CA4D]">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <p className="text-xs sm:text-sm font-semibold text-[#4A360A] dark:text-[#F4E6C3] leading-snug">
              <span className="font-bold text-[#9A6700] dark:text-[#F6D365]">
                خطوة أمان سريعة:
              </span>{' '}
              تأكد من تطابق اسم المستفيد بدقة قبل تأكيد التحويل
            </p>
          </div>
        </div>

        {/* 2) Kuraimi Transfer — Full-Width Largest Featured Card */}
        {kuraimiTransfer && (
          <section aria-label="تحويل كريمي">
            <KuraimiTransferCard
              method={kuraimiTransfer}
              currency={kuraimiCurrency}
              onCurrencyChange={setKuraimiCurrency}
              onCopyAndOpen={handleCopyAndOpen}
              onOpenDetails={setSelectedMethod}
              onNumberCopied={handleNumberCopied}
            />
          </section>
        )}

        {/* 3) 9 Compact Square Cards (نقطة حاسب first + 8 Wallets, 2-col mobile / 3x3 desktop) */}
        <section aria-label="نقطة حاسب والمحافظ الإلكترونية">
          <WalletGrid
            wallets={gridMethods}
            onCopyAndOpen={handleCopyAndOpen}
            onSelect={setSelectedMethod}
          />
        </section>

        {/* 4) Binance Pay — Sleek Wide Card at Bottom */}
        {binancePay && (
          <section aria-label="الدفع الدولي Binance Pay">
            <BinancePayCard
              method={binancePay}
              onCopyAndOpen={handleCopyAndOpen}
              onOpenDetails={setSelectedMethod}
              onNumberCopied={handleNumberCopied}
            />
          </section>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 border-t border-[#C6D9D9] dark:border-[#1E3333] bg-[#EEF5F5]/95 dark:bg-[#0B1616]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">
            {/* Store Identity */}
            <div className="flex items-center gap-3">
              <SolivarLogo className="w-10 h-10 shrink-0" />
              <div>
                <p className="text-base font-bold text-[#0E2424] dark:text-[#F3F8F8] leading-tight font-brand tracking-wide">
                  {STORE_INFO.storeName}
                </p>
                <p className="text-xs text-[#547070] dark:text-[#8FA8A8] mt-0.5 font-brand">
                  © {STORE_INFO.copyrightYear} {STORE_INFO.storeName}
                </p>
              </div>
            </div>

            {/* Support & Social Channels (WhatsApp Technical Support + Instagram ONLY) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/20 border border-[#25D366]/35 text-xs sm:text-sm font-bold text-[#146534] dark:text-[#86EFAC] transition-all active:scale-[0.98]"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>واتساب الدعم الفني</span>
                <span dir="ltr" className="font-mono text-xs opacity-90">
                  {STORE_INFO.whatsappDisplay}
                </span>
              </a>

              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFF6F6] hover:bg-[#E2EFEF] dark:bg-[#122020] dark:hover:bg-[#182C2C] border border-[#CFE0E0] dark:border-[#1F3636] text-xs sm:text-sm font-bold text-[#164242] dark:text-[#D5E8E8] transition-all active:scale-[0.98]"
              >
                <Instagram className="w-4 h-4 text-[#E1306C] shrink-0" />
                <span>إنستغرام</span>
                <span dir="ltr" className="font-brand text-xs opacity-90">
                  {STORE_INFO.instagramHandle}
                </span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Bottom Sheet / Modal */}
      <PaymentSheet
        method={selectedMethod}
        currency={kuraimiCurrency}
        onCurrencyChange={setKuraimiCurrency}
        onClose={() => setSelectedMethod(null)}
        onCopyAndOpen={handleCopyAndOpen}
        onNumberCopied={handleNumberCopied}
      />

      {/* Floating Toast */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};

export default App;
