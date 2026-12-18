import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Fingerprint,
  Globe,
  QrCode,
} from 'lucide-react';
import {
  CurrencyCode,
  PaymentMethod,
  getActiveNumber,
  hasValidDirectPayUrl,
} from '../data/payments';
import { copyToClipboard } from '../utils/deepLink';

interface KuraimiTransferCardProps {
  method: PaymentMethod;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onCopyAndOpen: (method: PaymentMethod, currency: CurrencyCode) => void;
  onOpenDetails: (method: PaymentMethod) => void;
  onNumberCopied: (number: string, method: PaymentMethod) => void;
}

export const KuraimiTransferCard: React.FC<KuraimiTransferCardProps> = ({
  method,
  currency,
  onCurrencyChange,
  onCopyAndOpen,
  onOpenDetails,
  onNumberCopied,
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const activeNumber = getActiveNumber(method, currency);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleQuickCopy = async () => {
    const ok = await copyToClipboard(activeNumber);
    if (ok) {
      setCopied(true);
      onNumberCopied(activeNumber, method);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    }
  };

  const brandStyle = {
    '--brand-bg': method.accentColor,
    '--brand-text': method.buttonTextColor,
  } as React.CSSProperties;

  return (
    <article className="solivar-card-3d w-full rounded-2xl p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle matte Kuraimi top accent bar */}
      <div
        className="absolute top-0 inset-x-0 h-[3px]"
        style={{ backgroundColor: method.accentColor }}
        aria-hidden="true"
      />

      {/* Top row: Logo + Title + Beneficiary */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#F6FAFA] dark:bg-[#142525] border border-[#DCE8E8] dark:border-[#213838] p-1.5 flex items-center justify-center">
            <img
              src={method.logo}
              alt={method.name}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-xl font-bold text-[#0E2424] dark:text-[#F3F8F8] leading-tight">
                {method.name}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#6D28D9]/10 text-[#5B21B6] dark:bg-[#6D28D9]/20 dark:text-[#DDD6FE] border border-[#6D28D9]/20">
                3 عملات
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#547070] dark:text-[#8FA8A8] mt-0.5 truncate">
              {method.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Embedded Currency Switcher */}
      {method.currencies && (
        <div className="mb-3.5">
          <div
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1F6F6] dark:bg-[#0B1616] border border-[#DCE7E7] dark:border-[#1E3333]"
            role="tablist"
            aria-label="عملات تحويل كريمي"
          >
            {method.currencies.map((item) => {
              const isSelected = item.code === currency;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onCurrencyChange(item.code)}
                  style={
                    isSelected
                      ? {
                          backgroundColor: method.accentColor,
                          color: method.buttonTextColor,
                        }
                      : undefined
                  }
                  className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer flex items-center justify-center ${
                    isSelected
                      ? 'shadow-sm'
                      : 'text-[#3D5959] dark:text-[#8FA8A8] hover:bg-white dark:hover:bg-[#142525] hover:text-[#0E2424] dark:hover:text-[#F3F8F8]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Account Number + Actions */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        {/* Account Number Box */}
        <div className="md:col-span-6 rounded-xl bg-[#F7FAFA] dark:bg-[#0B1616] border border-[#DCE7E7] dark:border-[#1E3333] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#547070] dark:text-[#8FA8A8]">
              {method.numberLabel} ({currency})
            </p>
            <p
              key={activeNumber}
              dir="ltr"
              className="font-mono text-lg sm:text-2xl font-semibold tracking-wider text-[#0E2424] dark:text-[#F3F8F8] select-all animate-number-pop text-right"
            >
              {activeNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={handleQuickCopy}
            aria-label="نسخ رقم الحساب"
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95 ${
              copied
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-white hover:bg-[#ECF4F4] text-[#164242] border-[#CFE0E0] dark:bg-[#142525] dark:hover:bg-[#1B3131] dark:text-[#DCEFEF] dark:border-[#244040]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ</span>
              </>
            )}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="md:col-span-6 flex items-stretch gap-2">
          <button
            type="button"
            onClick={() => onCopyAndOpen(method, currency)}
            style={brandStyle}
            className="flex-1 py-3 px-3.5 sm:px-4 rounded-xl solivar-brand-btn font-bold flex items-center justify-center gap-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <Fingerprint className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>نسخ وفتح التطبيق</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDetails(method)}
            className="shrink-0 py-3 px-3 sm:px-3.5 rounded-xl solivar-btn-secondary flex items-center justify-center gap-1.5 text-xs sm:text-sm whitespace-nowrap"
          >
            <QrCode className="w-4 h-4 text-[#2D6E6E] dark:text-[#57BABA] shrink-0" aria-hidden="true" />
            <span>التفاصيل</span>
          </button>
        </div>
      </div>
    </article>
  );
};

interface BinancePayCardProps {
  method: PaymentMethod;
  onCopyAndOpen: (method: PaymentMethod) => void;
  onOpenDetails: (method: PaymentMethod) => void;
  onNumberCopied: (number: string, method: PaymentMethod) => void;
}

export const BinancePayCard: React.FC<BinancePayCardProps> = ({
  method,
  onCopyAndOpen,
  onOpenDetails,
  onNumberCopied,
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const binanceId = getActiveNumber(method);
  const isDirectPay = hasValidDirectPayUrl(method);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleQuickCopy = async () => {
    const ok = await copyToClipboard(binanceId);
    if (ok) {
      setCopied(true);
      onNumberCopied(binanceId, method);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    }
  };

  const brandStyle = {
    '--brand-bg': method.accentColor,
    '--brand-text': method.buttonTextColor,
  } as React.CSSProperties;

  return (
    <article className="solivar-card-3d rounded-2xl p-4 sm:p-5 relative overflow-hidden">
      {/* Matte Binance Gold top accent strip */}
      <div
        className="absolute top-0 inset-x-0 h-[3px]"
        style={{ backgroundColor: method.accentColor }}
        aria-hidden="true"
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Identity & ID */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#F6FAFA] dark:bg-[#142525] border border-[#DCE8E8] dark:border-[#213838] p-1.5 flex items-center justify-center">
            <img
              src={method.logo}
              alt={method.name}
              className="w-9 h-9 object-contain rounded-lg"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-brand tracking-wide text-base sm:text-lg font-bold text-[#0E2424] dark:text-[#F3F8F8]">
                {method.name}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F0B90B]/15 text-[#8A6500] dark:text-[#F3CA4D] border border-[#F0B90B]/30">
                <Globe className="w-3 h-3" />
                دفع دولي
              </span>
            </div>
            <p className="text-xs text-[#547070] dark:text-[#8FA8A8] mt-0.5">
              اسم الحساب:{' '}
              <span className="font-semibold text-[#0E2424] dark:text-[#F3F8F8]">
                {method.beneficiaryName}
              </span>
            </p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#F7FAFA] dark:bg-[#0B1616] border border-[#DCE7E7] dark:border-[#1E3333] px-3 py-1.5">
              <span className="text-[11px] font-medium text-[#547070] dark:text-[#8FA8A8]">
                Binance ID:
              </span>
              <span
                dir="ltr"
                className="font-mono text-sm font-bold tracking-wider text-[#0E2424] dark:text-[#F3F8F8] select-all"
              >
                {binanceId}
              </span>
              <button
                type="button"
                onClick={handleQuickCopy}
                aria-label="نسخ Binance ID"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white hover:bg-[#ECF4F4] text-[#164242] border border-[#CFE0E0] dark:bg-[#142525] dark:hover:bg-[#1B3131] dark:text-[#DCEFEF] dark:border-[#244040]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>تم</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onCopyAndOpen(method)}
            style={brandStyle}
            className="flex-1 sm:flex-none py-2.5 px-3 sm:px-4 rounded-xl solivar-brand-btn font-bold flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <Fingerprint className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isDirectPay ? 'فتح الدفع المباشر' : 'نسخ وفتح Binance'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDetails(method)}
            className="py-2.5 px-3 sm:px-3.5 rounded-xl solivar-btn-secondary flex items-center justify-center gap-1.5 text-xs sm:text-sm whitespace-nowrap"
          >
            <QrCode className="w-4 h-4 text-[#2D6E6E] dark:text-[#57BABA] shrink-0" aria-hidden="true" />
            <span>التفاصيل و QR</span>
          </button>
        </div>
      </div>
    </article>
  );
};
