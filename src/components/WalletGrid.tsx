import React from 'react';
import { ChevronLeft, Fingerprint } from 'lucide-react';
import { PaymentMethod } from '../data/payments';

interface WalletGridProps {
  wallets: PaymentMethod[];
  onCopyAndOpen: (method: PaymentMethod) => void;
  onSelect: (method: PaymentMethod) => void;
}

export const WalletGrid: React.FC<WalletGridProps> = ({
  wallets,
  onCopyAndOpen,
  onSelect,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
      {wallets.map((wallet) => {
        const brandStyle = {
          '--brand-bg': wallet.accentColor,
          '--brand-text': wallet.buttonTextColor,
        } as React.CSSProperties;

        const isHaseb = wallet.id === 'kuraimi-haseb';

        return (
          <article
            key={wallet.id}
            data-payment-id={wallet.id}
            className="group solivar-card-interactive rounded-2xl p-3 sm:p-4 flex flex-col justify-between gap-3 relative overflow-hidden"
          >
            {/* Subtle matte brand top accent */}
            <span
              className="absolute top-0 inset-x-0 h-[3px]"
              style={{ backgroundColor: wallet.accentColor }}
              aria-hidden="true"
            />

            {/* Clickable identity area opens PaymentSheet */}
            <button
              type="button"
              onClick={() => onSelect(wallet)}
              aria-label={`عرض تفاصيل ${wallet.name}`}
              className="w-full text-right flex flex-col gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6E6E] rounded-xl cursor-pointer"
            >
              <div className="flex items-start justify-between gap-1.5 w-full min-w-0">
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#F6FAFA] dark:bg-[#142525] border p-1.5 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
                  style={{ borderColor: `${wallet.accentColor}38` }}
                >
                  <img
                    src={wallet.logo}
                    alt={wallet.name}
                    loading="lazy"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>

                {wallet.popular ? (
                  <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10.5px] font-bold bg-[#C81E2B]/10 text-[#B41925] dark:bg-[#C81E2B]/20 dark:text-[#FCA5A5] border border-[#C81E2B]/25 max-w-full truncate">
                    الأكثر استخداماً
                  </span>
                ) : (
                  <span
                    className="w-2 h-2 rounded-full mt-1.5 shrink-0 opacity-85"
                    style={{ backgroundColor: wallet.accentColor }}
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="w-full min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-[#0E2424] dark:text-[#F3F8F8] leading-snug truncate">
                  {wallet.name}
                </h3>
                {isHaseb && wallet.accountNumber ? (
                  <p className="text-[11px] text-[#547070] dark:text-[#8FA8A8] mt-0.5 truncate">
                    <span>{wallet.beneficiaryName}</span>
                    <span className="mx-1 opacity-60">·</span>
                    <span dir="ltr" className="font-mono font-semibold text-[#164242] dark:text-[#D5E8E8]">
                      {wallet.accountNumber}
                    </span>
                  </p>
                ) : (
                  <p className="text-[11px] text-[#547070] dark:text-[#8FA8A8] mt-0.5 truncate">
                    {wallet.subtitle}
                  </p>
                )}
              </div>
            </button>

            {/* Primary Brand CTA with Fingerprint + Secondary Details Trigger */}
            <div className="w-full flex flex-col gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onCopyAndOpen(wallet)}
                style={brandStyle}
                aria-label={`نسخ وفتح ${wallet.name}`}
                className="w-full py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl solivar-brand-btn font-bold text-xs sm:text-[13px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>نسخ وفتح</span>
              </button>

              <button
                type="button"
                onClick={() => onSelect(wallet)}
                aria-label={`التفاصيل و QR لـ ${wallet.name}`}
                className="w-full py-1 px-2 rounded-lg text-[11px] font-semibold text-[#4E6C6C] dark:text-[#92ACAC] hover:text-[#0E2424] dark:hover:text-[#F3F8F8] hover:bg-[#EFF5F5] dark:hover:bg-[#162727] transition-colors flex items-center justify-center gap-0.5 cursor-pointer"
              >
                <span>التفاصيل</span>
                <ChevronLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};
