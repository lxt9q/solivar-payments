import binanceLogo from '../../assets/logos/bainance.webp';
import cashLogo from '../../assets/logos/cash.webp';
import floosakLogo from '../../assets/logos/floosak.webp';
import jaibLogo from '../../assets/logos/jaib.webp';
import jawaliLogo from '../../assets/logos/jawali.webp';
import kurimiLogo from '../../assets/logos/kurimi.webp';
import mobileMoneyLogo from '../../assets/logos/mobile money.webp';
import oneCashLogo from '../../assets/logos/oneCash.webp';
import easyLogo from '../../assets/logos/ايزي.webp';
import mahfathatiLogo from '../../assets/logos/محفظتي.webp';
import hasebLogo from '../../assets/logos/نقطه حاسب.png';

export type PaymentCategory = 'bank' | 'wallet' | 'international';
export type CurrencyCode = 'YER' | 'SAR' | 'USD';

export interface CurrencyAccount {
  code: CurrencyCode;
  label: string;
  shortLabel: string;
  accountNumber: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  englishName: string;
  subtitle: string;
  category: PaymentCategory;
  featured?: boolean;
  popular?: boolean;
  logo: string;
  accentColor: string;
  buttonTextColor: '#FFFFFF' | '#111827';
  beneficiaryLabel: string;
  beneficiaryName: string;
  numberLabel: string;
  accountNumber?: string;
  currencies?: CurrencyAccount[];
  androidPackage: string;
  androidScheme?: string;
  iosAppId: string;
  iosScheme?: string;
  /**
   * رابط الاستلام المباشر لـ Binance Pay (اختياري).
   * مثال: https://app.binance.com/uni-qr/XXXXXXXX
   * عند إضافته، يفتح زر الدفع شاشة التحويل مباشرة داخل تطبيق Binance.
   */
  directPayUrl?: string;
  inAppSteps: string;
}

export const STORE_INFO = {
  brandEnglish: 'Solivar',
  brandArabic: 'سوليفار',
  storeName: 'Solivar Store',
  tagline: 'بوابة السداد والتحويل المباشر',
  whatsappNumber: '967777443318',
  whatsappDisplay: '+967 777443318',
  instagramHandle: '@solivar_ye',
  instagramUrl: 'https://instagram.com/solivar_ye',
  copyrightYear: 2026,
} as const;

const SHARED_BENEFICIARY = 'لطف عبدالكريم عبدالله الشامي';
const SHARED_WALLET_NUMBER = '779783647';

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'kuraimi-transfer',
    name: 'تحويل كريمي',
    englishName: 'Kuraimi Bank',
    subtitle: 'تحويل بنكي مباشر بـ 3 عملات',
    category: 'bank',
    featured: true,
    logo: kurimiLogo,
    accentColor: '#6D28D9',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم الحساب',
    currencies: [
      {
        code: 'YER',
        label: 'ريال يمني',
        shortLabel: 'YER',
        accountNumber: '3088865846',
      },
      {
        code: 'SAR',
        label: 'ريال سعودي',
        shortLabel: 'SAR',
        accountNumber: '3088862456',
      },
      {
        code: 'USD',
        label: 'دولار أمريكي',
        shortLabel: 'USD',
        accountNumber: '3088876497',
      },
    ],
    androidPackage: 'com.KuraimiBank',
    iosAppId: '1279242179',
    inAppSteps:
      'تم نسخ الحساب ← افتح الكريمي جوال ← التحويلات ← تحويل لحساب ← الصق الرقم',
  },
  {
    id: 'kuraimi-haseb',
    name: 'نقطة حاسب',
    englishName: 'Kuraimi Haseb',
    subtitle: 'الدفع الفوري عبر نقاط حاسب',
    category: 'bank',
    logo: hasebLogo,
    accentColor: '#6D28D9',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم النقطة',
    beneficiaryName: 'Solivar Store',
    numberLabel: 'رقم النقطة',
    accountNumber: '2224617',
    androidPackage: 'com.KuraimiBank',
    iosAppId: '1279242179',
    inAppSteps:
      'تم نسخ رقم النقطة (2224617) ← افتح الكريمي جوال ← حاسب ← الصق الرقم',
  },
  {
    id: 'jaib',
    name: 'جيب',
    englishName: 'Jaib',
    subtitle: 'محفظة إلكترونية',
    category: 'wallet',
    popular: true,
    logo: jaibLogo,
    accentColor: '#C81E2B',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'com.ahd.jaib',
    iosAppId: '6472856710',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق جيب ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'floosak',
    name: 'فلوسك',
    englishName: 'Floosak',
    subtitle: 'محفظة إلكترونية',
    category: 'wallet',
    logo: floosakLogo,
    accentColor: '#0E9F6E',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'co.ysys.floosak',
    androidScheme: 'floosak://open',
    iosAppId: '1382486018',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق فلوسك ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'cash',
    name: 'كاش',
    englishName: 'Cash',
    subtitle: 'محفظة إلكترونية',
    category: 'wallet',
    logo: cashLogo,
    accentColor: '#0D9488',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'com.tamkeen.sms',
    iosAppId: '1607537166',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق كاش ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'onecash',
    name: 'ون كاش',
    englishName: 'OneCash',
    subtitle: 'محفظة إلكترونية',
    category: 'wallet',
    logo: oneCashLogo,
    accentColor: '#EA580C',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'com.one.onecustomer',
    androidScheme: 'onecash://feature',
    iosAppId: '1661455867',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق ون كاش ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'jawali',
    name: 'جوالي',
    englishName: 'Jawali',
    subtitle: 'محفظة إلكترونية',
    category: 'wallet',
    logo: jawaliLogo,
    accentColor: '#EAB308',
    buttonTextColor: '#111827',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'com.ama.wecashmobileapp',
    iosAppId: '1622872097',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق جوالي ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'mobile-money',
    name: 'موبايل موني',
    englishName: 'Mobile Money',
    subtitle: 'محفظة كاك بنك',
    category: 'wallet',
    logo: mobileMoneyLogo,
    accentColor: '#1D4ED8',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'cac.mobilemoney.app',
    iosAppId: '675177871',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق موبايل موني ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'mahfathati',
    name: 'محفظتي',
    englishName: 'Mahfathati',
    subtitle: 'بنك التضامن',
    category: 'wallet',
    logo: mahfathatiLogo,
    accentColor: '#1E5CA8',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'com.tiib.mahfathati',
    iosAppId: '1463475087',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق محفظتي ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'easy',
    name: 'إيزي',
    englishName: 'Easy',
    subtitle: 'محفظة إلكترونية',
    category: 'wallet',
    logo: easyLogo,
    accentColor: '#65A30D',
    buttonTextColor: '#FFFFFF',
    beneficiaryLabel: 'اسم المستفيد',
    beneficiaryName: SHARED_BENEFICIARY,
    numberLabel: 'رقم المشترك',
    accountNumber: SHARED_WALLET_NUMBER,
    androidPackage: 'com.easy_aio.client',
    iosAppId: '6751516672',
    inAppSteps:
      'تم نسخ الرقم (779783647) ← افتح تطبيق إيزي ← تحويل لمشترك/محفظة ← الصق الرقم',
  },
  {
    id: 'binance-pay',
    name: 'Binance Pay',
    englishName: 'International Payment',
    subtitle: 'دفع دولي فوري بدون عمولة',
    category: 'international',
    featured: true,
    logo: binanceLogo,
    accentColor: '#F0B90B',
    buttonTextColor: '#111827',
    beneficiaryLabel: 'اسم الحساب',
    beneficiaryName: 'Solivar Store',
    numberLabel: 'Binance ID',
    accountNumber: '1006024449',
    androidPackage: 'com.binance.dev',
    androidScheme: 'bnc://app.binance.com/payment/send',
    iosAppId: '1436799971',
    iosScheme: 'bnc://app.binance.com/payment/send',
    // ضع رابط الاستلام المباشر من Binance Pay هنا ليفتح شاشة الدفع محددة لـ Solivar Store مباشرة:
    // مثال: directPayUrl: 'https://app.binance.com/uni-qr/XXXXXXXX',
    directPayUrl: '',
    inAppSteps:
      'تم نسخ Binance ID (1006024449) ← افتح Binance ← Pay ← إرسال (Send) ← الصق المعرّف',
  },
];

export function getActiveNumber(
  method: PaymentMethod,
  currency: CurrencyCode = 'YER'
): string {
  if (method.currencies && method.currencies.length > 0) {
    const found = method.currencies.find((c) => c.code === currency);
    return found ? found.accountNumber : method.currencies[0].accountNumber;
  }
  return method.accountNumber ?? '';
}

export function getActiveCurrencyLabel(
  method: PaymentMethod,
  currency: CurrencyCode = 'YER'
): string | null {
  if (!method.currencies || method.currencies.length === 0) return null;
  const found = method.currencies.find((c) => c.code === currency);
  return found ? found.label : method.currencies[0].label;
}

export function hasValidDirectPayUrl(method: PaymentMethod): boolean {
  const url = method.directPayUrl?.trim();
  if (!url) return false;
  return (
    (url.startsWith('https://') || url.startsWith('http://')) &&
    !url.includes('[') &&
    !url.includes(']')
  );
}

export function buildWhatsAppReceiptUrl(
  method: PaymentMethod,
  currency?: CurrencyCode
): string {
  const currencyLabel = currency ? getActiveCurrencyLabel(method, currency) : null;
  const methodDisplay = currencyLabel
    ? `${method.name} (${currencyLabel})`
    : method.name;
  const message = `السلام عليكم فريق سوليفار، قمت بالتحويل عبر ${methodDisplay} ومرفق لكم إيصال التحويل`;
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
