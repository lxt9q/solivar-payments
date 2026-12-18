import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Solivar Payments App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
  });

  it('renders brand identity, compact horizontal 3-step micro-stepper, security notice, hierarchy without filter pills, and support footer', () => {
    const { container } = render(<App />);

    // Never mention "Uno Plus" anywhere
    expect(container.textContent).not.toMatch(/uno\s*plus/i);

    // Filter pills are completely removed
    expect(
      screen.queryByRole('navigation', { name: 'تصفية وسائل الدفع' })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /دولي \(Binance\)/ })).not.toBeInTheDocument();

    // Brand identity & geometric SVG logo
    expect(screen.getByText(/بوابة السداد والتحويل المباشر/)).toBeInTheDocument();
    const logoSvgs = screen.getAllByRole('img', {
      name: 'شعار سوليفار Solivar',
    });
    expect(logoSvgs.length).toBeGreaterThanOrEqual(2);
    expect(logoSvgs[0].tagName.toLowerCase()).toBe('svg');

    // Compact horizontal 3-step micro-stepper (always flex-row, icon-aligned connectors)
    const stepsSection = screen.getByLabelText('خطوات الدفع السريع');
    const stepList = within(stepsSection).getByRole('list');
    expect(stepList).toHaveClass('flex-row', 'items-start', 'sm:items-center');
    expect(within(stepsSection).getByText('اختر المحفظة')).toBeInTheDocument();
    expect(within(stepsSection).getByText('انسخ وافتح')).toBeInTheDocument();
    expect(within(stepsSection).getByText('أرسل الإيصال')).toBeInTheDocument();
    const stepItems = within(stepsSection).getAllByRole('listitem');
    expect(stepItems).toHaveLength(3);
    for (const item of stepItems) {
      expect(item.querySelector('svg')).not.toBeNull();
    }
    // First two steps have symmetric line+arrow connectors aligned to icon height (h-7 sm:h-8)
    const connectors = stepsSection.querySelectorAll('div[aria-hidden="true"]');
    expect(connectors).toHaveLength(2);
    for (const connector of connectors) {
      expect(connector).toHaveClass('h-7', 'sm:h-8', 'flex', 'items-center');
      expect(connector.querySelectorAll('span.flex-1')).toHaveLength(2);
      expect(connector.querySelector('svg')).not.toBeNull();
    }

    // Warm-gold security notice
    expect(screen.getByText(/خطوة أمان سريعة:/)).toBeInTheDocument();
    expect(
      screen.getByText(/تأكد من تطابق اسم المستفيد بدقة قبل تأكيد التحويل/)
    ).toBeInTheDocument();

    // Kuraimi Transfer is the full-width featured card & Binance Pay is at bottom
    const kuraimiHeading = screen.getByText('تحويل كريمي');
    const binanceHeading = screen.getByText('Binance Pay');
    expect(kuraimiHeading.closest('article')).toHaveClass('solivar-card-3d');
    expect(binanceHeading.closest('article')).toHaveClass('solivar-card-3d');
    expect(screen.getByText('1006024449')).toBeInTheDocument();

    // 9 compact square cards: نقطة حاسب first + 8 wallets in a 2-col mobile / 3-col desktop grid
    const gridSection = screen.getByLabelText('نقطة حاسب والمحافظ الإلكترونية');
    const gridWrapper = gridSection.firstElementChild as HTMLElement;
    expect(gridWrapper).toHaveClass('grid-cols-2', 'sm:grid-cols-3');

    const gridCards = within(gridSection).getAllByRole('article');
    expect(gridCards).toHaveLength(9);

    const expectedOrder = [
      'kuraimi-haseb',
      'jaib',
      'floosak',
      'cash',
      'onecash',
      'jawali',
      'mobile-money',
      'mahfathati',
      'easy',
    ];
    expect(
      gridCards.map((card) => card.getAttribute('data-payment-id'))
    ).toEqual(expectedOrder);

    // نقطة حاسب is a compact square card with 2224617 visible
    expect(gridCards[0]).toHaveClass('solivar-card-interactive');
    expect(within(gridCards[0]).getByText('نقطة حاسب')).toBeInTheDocument();
    expect(within(gridCards[0]).getByText('Solivar Store')).toBeInTheDocument();
    expect(within(gridCards[0]).queryByText('2224617')).not.toBeInTheDocument();

    // "الأكثر استخداماً" badge is ONLY on Jaib (جيب)
    expect(within(gridCards[1]).getByText('الأكثر استخداماً')).toBeInTheDocument();
    expect(screen.getAllByText('الأكثر استخداماً')).toHaveLength(1);

    // Brand-colored Fingerprint CTA buttons across Kuraimi, all 9 grid cards, and Binance Pay
    const kuraimiCard = kuraimiHeading.closest('article')!;
    const kuraimiCta = within(kuraimiCard).getByRole('button', {
      name: 'نسخ وفتح التطبيق',
    });
    expect(kuraimiCta.style.getPropertyValue('--brand-bg')).toBe('#6D28D9');
    expect(kuraimiCta.style.getPropertyValue('--brand-text')).toBe('#FFFFFF');
    expect(kuraimiCta.querySelector('svg')).not.toBeNull();

    const expectedBrandColors: Record<string, { bg: string; text: string }> = {
      'kuraimi-haseb': { bg: '#6D28D9', text: '#FFFFFF' },
      jaib: { bg: '#C81E2B', text: '#FFFFFF' },
      floosak: { bg: '#0E9F6E', text: '#FFFFFF' },
      cash: { bg: '#0D9488', text: '#FFFFFF' },
      onecash: { bg: '#EA580C', text: '#FFFFFF' },
      jawali: { bg: '#EAB308', text: '#111827' },
      'mobile-money': { bg: '#1D4ED8', text: '#FFFFFF' },
      mahfathati: { bg: '#1E5CA8', text: '#FFFFFF' },
      easy: { bg: '#65A30D', text: '#FFFFFF' },
    };

    for (const card of gridCards) {
      const id = card.getAttribute('data-payment-id')!;
      const expected = expectedBrandColors[id];
      const cta = within(card).getByRole('button', { name: /^نسخ وفتح / });
      expect(cta.style.getPropertyValue('--brand-bg')).toBe(expected.bg);
      expect(cta.style.getPropertyValue('--brand-text')).toBe(expected.text);
      expect(cta.querySelector('svg')).not.toBeNull();
    }

    const binanceCard = binanceHeading.closest('article')!;
    const binanceCta = within(binanceCard).getByRole('button', {
      name: 'فتح الدفع المباشر',
    });
    expect(binanceCta.style.getPropertyValue('--brand-bg')).toBe('#F0B90B');
    expect(binanceCta.style.getPropertyValue('--brand-text')).toBe('#111827');
    expect(binanceCta.querySelector('svg')).not.toBeNull();

    // Footer has ONLY WhatsApp technical support + Instagram + brand/copyright (no tel: link)
    const footer = screen.getByRole('contentinfo');
    const footerLinks = within(footer).getAllByRole('link');
    expect(footerLinks).toHaveLength(2);
    expect(within(footer).getByText('واتساب الدعم الفني')).toBeInTheDocument();
    expect(within(footer).getByText('+967 777443318')).toBeInTheDocument();
    expect(within(footer).getByText('إنستغرام')).toBeInTheDocument();
    expect(within(footer).getByText('@solivar_ye')).toBeInTheDocument();
    expect(
      footerLinks.some((a) => (a.getAttribute('href') || '').startsWith('tel:'))
    ).toBe(false);
    expect(within(footer).getByText('© 2026 Solivar Store')).toBeInTheDocument();
  });

  it('switches Kuraimi Transfer account number smoothly across YER, SAR, and USD', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('3088865846')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'ريال سعودي' }));
    expect(screen.getByText('3088862456')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'دولار أمريكي' }));
    expect(screen.getByText('3088876497')).toBeInTheDocument();
  });

  it('copies number and shows toast when clicking direct "نسخ وفتح" Fingerprint button on a grid card', async () => {
    const user = userEvent.setup();
    const writeSpy = vi.spyOn(navigator.clipboard, 'writeText');
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'نسخ وفتح جيب' }));
    expect(writeSpy).toHaveBeenCalledWith('779783647');
    expect(screen.getByText('تم نسخ الرقم (779783647)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'نسخ وفتح نقطة حاسب' }));
    expect(writeSpy).toHaveBeenCalledWith('2224617');
    expect(screen.getByText('تم نسخ الرقم (2224617)')).toBeInTheDocument();
  });

  it('opens PaymentSheet for a wallet, copies number, toggles QR, builds WhatsApp link, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'عرض تفاصيل فلوسك' }));

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByText('لطف عبدالكريم عبدالله الشامي')
    ).toBeInTheDocument();
    expect(within(dialog).getByText('779783647')).toBeInTheDocument();

    // Independent copy button switches to تم النسخ ✓
    await user.click(within(dialog).getByRole('button', { name: 'نسخ' }));
    expect(within(dialog).getByText('تم النسخ ✓')).toBeInTheDocument();

    // QR Code toggle
    const qrToggle = within(dialog).getByRole('button', {
      name: /عرض رمز QR/,
    });
    await user.click(qrToggle);
    expect(qrToggle).toHaveAttribute('aria-expanded', 'true');

    // WhatsApp link includes method name
    const waLink = within(dialog).getByRole('link', {
      name: /أرسل الإيصال عبر واتساب/,
    });
    expect(decodeURIComponent(waLink.getAttribute('href') || '')).toContain(
      'فلوسك'
    );

    // Escape closes dialog
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('defaults to dark mode, toggles to light mode and back, and persists choice in localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const toggleBtn = screen.getByRole('button', {
      name: 'التبديل إلى الوضع الفاتح',
    });
    await user.click(toggleBtn);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('solivar-theme')).toBe('light');

    await user.click(
      screen.getByRole('button', { name: 'التبديل إلى الوضع الداكن' })
    );
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('solivar-theme')).toBe('dark');
  });

  it('respects saved light theme in localStorage on initial load', () => {
    window.localStorage.setItem('solivar-theme', 'light');
    render(<App />);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('keeps QR code open when switching currency inside Kuraimi PaymentSheet', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Kuraimi Transfer details sheet
    const kuraimiArticle = screen.getByText('تحويل كريمي').closest('article')!;
    await user.click(
      within(kuraimiArticle).getByRole('button', { name: 'التفاصيل' })
    );

    const dialog = screen.getByRole('dialog');
    const qrToggle = within(dialog).getByRole('button', {
      name: /عرض رمز QR/,
    });
    await user.click(qrToggle);
    expect(qrToggle).toHaveAttribute('aria-expanded', 'true');

    // Switch currency inside dialog to SAR — QR should stay open and update
    await user.click(within(dialog).getByRole('tab', { name: 'ريال سعودي' }));
    expect(
      within(dialog).getByRole('button', { name: /إخفاء رمز QR/ })
    ).toHaveAttribute('aria-expanded', 'true');
    expect(within(dialog).getAllByText('3088862456').length).toBeGreaterThan(0);
  });
});
