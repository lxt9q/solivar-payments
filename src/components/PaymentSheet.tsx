import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Fingerprint,
  Info,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CurrencyCode,
  PaymentMethod,
  buildWhatsAppReceiptUrl,
  getActiveNumber,
  hasValidDirectPayUrl,
} from '../data/payments';
import { copyToClipboard } from '../utils/deepLink';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PaymentSheetProps {
  method: PaymentMethod | null;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onClose: () => void;
  onCopyAndOpen: (method: PaymentMethod, currency?: CurrencyCode) => void;
  onNumberCopied: (number: string, method: PaymentMethod) => void;
}

export const PaymentSheet: React.FC<PaymentSheetProps> = ({
  method,
  currency,
  onCurrencyChange,
  onClose,
  onCopyAndOpen,
  onNumberCopied,
}) => {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Reset QR & copied state when switching payment method
  useEffect(() => {
    setCopied(false);
    setShowQr(false);
  }, [method?.id]);

  // Reset only copied badge when switching currency (keep QR visible if open)
  useEffect(() => {
    setCopied(false);
  }, [currency]);

  // Cleanup copy timer on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Close on Escape, lock body scroll, and move focus into the dialog
  useEffect(() => {
    if (!method) return;

    panelRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [method, onClose]);

  if (!method) return null;

  const activeNumber = getActiveNumber(method, currency);
  const isDirectPay = hasValidDirectPayUrl(method);
  const qrValue =
    isDirectPay && method.directPayUrl
      ? method.directPayUrl.trim()
      : activeNumber;
  const whatsappUrl = buildWhatsAppReceiptUrl(
    method,
    method.currencies ? currency : undefined
  );

  const handleCopyOnly = async () => {
    const ok = await copyToClipboard(activeNumber);
    if (ok) {
      setCopied(true);
      onNumberCopied(activeNumber, method);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-sheet-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet / Modal Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full sm:max-w-lg solivar-sheet-max-h overflow-y-auto overscroll-contain solivar-scrollbar rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0F1C1C] border-t sm:border border-[#D8E6E6] dark:border-[#1F3636] shadow-2xl animate-fade-slide-up focus:outline-none"
      >
        {/* Mobile drag handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-11 h-1.5 rounded-full bg-[#C8DADA] dark:bg-[#233D3D]" />
        </div>

        {/* Header */}
        <div className="px-5 pt-4 pb-4 border-b border-[#E5F0F0] dark:border-[#1F3636] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0 w-12 h-12 rounded-2xl bg-[#F4F9F9] dark:bg-[#122222] border border-[#D8E6E6] dark:border-[#1F3636] p-1.5 flex items-center justify-center overflow-hidden">
              <img
                src={method.logo}
                alt={method.name}
                className="w-full h-full object-contain rounded-xl"
              />
              <span
                className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-[#122222]"
                style={{ backgroundColor: method.accentColor }}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <h2
                id="payment-sheet-title"
                className={`text-lg font-bold text-[#0E2424] dark:text-[#F3F8F8] truncate ${
                  method.id === 'binance-pay' ? 'font-brand tracking-wide' : ''
                }`}
              >
                {method.name}
              </h2>
              <p className="text-xs text-[#547070] dark:text-[#8FA8A8] truncate">
                {method.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="shrink-0 w-9 h-9 rounded-xl bg-[#EDF5F5] hover:bg-[#DFEEEE] dark:bg-[#122222] dark:hover:bg-[#182E2E] border border-[#D4E4E4] dark:border-[#1F3636] flex items-center justify-center text-[#3D5959] dark:text-[#9AB4B4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4">
          {/* Currency Switcher inside sheet if multi-currency */}
          {method.currencies && method.currencies.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[#4E6B6B] dark:text-[#8FA8A8] mb-2">
                اختر عملة التحويل:
              </p>
              <div
                className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[#EDF5F5] dark:bg-[#0A1414] border border-[#D4E4E4] dark:border-[#1F3636]"
                role="tablist"
                aria-label="اختيار العملة"
              >
                {method.currencies.map((c) => {
                  const isActive = c.code === currency;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onCurrencyChange(c.code)}
                      style={
                        isActive
                          ? {
                              backgroundColor: method.accentColor,
                              color: method.buttonTextColor,
                            }
                          : undefined
                      }
                      className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'shadow-sm'
                          : 'text-[#426060] dark:text-[#8FA8A8] hover:text-[#0E2424] dark:hover:text-[#F3F8F8]'
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Verified Beneficiary Card (Version 1 subtle teal aesthetic) */}
          <div className="rounded-xl bg-[#2D6E6E]/10 dark:bg-[#122222] border border-[#2D6E6E]/25 dark:border-[#244040] p-3.5 flex items-start gap-3">
            <div className="shrink-0 w-9 h-9 rounded-lg bg-[#2D6E6E]/15 dark:bg-[#2D6E6E]/25 border border-[#2D6E6E]/30 flex items-center justify-center text-[#2D6E6E] dark:text-[#57BABA] mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-[#245E5E] dark:text-[#8FA8A8]">
                {method.beneficiaryLabel} (تأكد من مطابقة الاسم قبل التحويل)
              </p>
              <p className="text-sm sm:text-base font-bold text-[#0E2424] dark:text-[#F3F8F8] break-words mt-0.5">
                {method.beneficiaryName}
              </p>
            </div>
          </div>

          {/* Account Number + Independent Copy Button */}
          <div className="rounded-2xl bg-[#F6FAFA] dark:bg-[#0A1414]/90 border border-[#D4E4E4] dark:border-[#1F3636] p-4">
            <p className="text-xs font-medium text-[#547070] dark:text-[#8FA8A8] mb-2">
              {method.numberLabel}
            </p>
            <div className="flex items-center justify-between gap-3">
              <span
                key={`${method.id}-${activeNumber}`}
                dir="ltr"
                className="font-mono text-xl sm:text-2xl font-semibold tracking-wider text-[#0E2424] dark:text-[#F3F8F8] select-all animate-number-pop"
              >
                {activeNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyOnly}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                  copied
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-white hover:bg-[#EAF3F3] text-[#1A4D4D] border-[#C6DCDC] dark:bg-[#122222] dark:hover:bg-[#193030] dark:text-[#D9ECEC] dark:border-[#244040]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>تم النسخ ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* In-App Steps Micro Guide */}
          <div className="rounded-2xl bg-[#F4F9F9] dark:bg-[#122020] border border-[#DCEAEA] dark:border-[#1F3636] p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2D6E6E] dark:text-[#4DB6B6]" />
            <div className="text-xs leading-relaxed text-[#3B5959] dark:text-[#9CB6B6]">
              <span className="font-semibold text-[#164242] dark:text-[#D5E8E8]">
                خطوات التحويل داخل التطبيق:{' '}
              </span>
              {method.inAppSteps}
            </div>
          </div>

          {/* Primary Action Button: Copy & Open App */}
          <button
            type="button"
            onClick={() => onCopyAndOpen(method, currency)}
            style={
              {
                '--brand-bg': method.accentColor,
                '--brand-text': method.buttonTextColor,
              } as React.CSSProperties
            }
            className="w-full py-3.5 px-4 rounded-2xl solivar-brand-btn font-bold flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            <Fingerprint className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isDirectPay
                ? 'فتح شاشة الدفع المباشر في Binance'
                : 'نسخ الرقم وفتح التطبيق'}
            </span>
          </button>

          {/* QR Code Toggle & Display */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              aria-expanded={showQr}
              className="w-full py-2.5 px-4 rounded-2xl solivar-btn-secondary flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <QrCode className="w-4 h-4 text-[#2D6E6E] dark:text-[#4DB6B6]" />
              <span>{showQr ? 'إخفاء رمز QR' : 'عرض رمز QR للمسح من جهاز آخر'}</span>
            </button>

            {showQr && (
              <div className="rounded-2xl bg-[#F6FAFA] dark:bg-[#0A1414]/90 border border-[#D4E4E4] dark:border-[#1F3636] p-4 flex flex-col items-center gap-3 animate-fade-slide-up">
                <div className="p-3 bg-white rounded-2xl shadow-sm border border-[#E2EEEE]">
                  <QRCodeSVG
                    value={qrValue}
                    size={168}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0A1414"
                  />
                </div>
                <p className="text-xs text-center text-[#547070] dark:text-[#8FA8A8]">
                  {isDirectPay
                    ? 'امسح الرمز لفتح رابط الدفع المباشر لـ Solivar Store'
                    : `امسح الرمز لنسخ ${method.numberLabel}: `}
                  {!isDirectPay && (
                    <span dir="ltr" className="font-mono font-semibold text-[#0E2424] dark:text-[#F3F8F8]">
                      {activeNumber}
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>

          {/* WhatsApp Receipt CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/20 dark:bg-[#25D366]/15 dark:hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#0F6A35] dark:text-[#6EE7B7] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.985]"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0 text-[#25D366]" />
            <span>أتممت التحويل؟ أرسل الإيصال عبر واتساب</span>
          </a>
        </div>
      </div>
    </div>
  );
};
