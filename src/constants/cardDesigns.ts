export interface CardColorOption {
  key: string;
  name: string;
  bg: string;
  swatch: string;
  accent?: string;
}

export interface IndonesianCardDesign extends CardColorOption {
  bankName: string;
  productName: string;
  network: string;
}

export const CARD_COLORS: CardColorOption[] = [
  { key: 'graphite', name: 'Graphite', bg: '#27272A', swatch: '#3F3F46' },
  { key: 'bcaNavy', name: 'Navy', bg: '#1B2B4B', swatch: '#2563EB' },
  { key: 'espresso', name: 'Espresso', bg: '#2E231B', swatch: '#92400E' },
  { key: 'mandiriGold', name: 'Gold', bg: '#261F18', swatch: '#D97706' },
  { key: 'emerald', name: 'Emerald', bg: '#102A22', swatch: '#10B981' },
  { key: 'crimson', name: 'Crimson', bg: '#34151B', swatch: '#E11D48' },
  { key: 'plum', name: 'Plum', bg: '#251738', swatch: '#8B5CF6' },
  { key: 'shopeePay', name: 'Slate', bg: '#27282D', swatch: '#64748B' },
];

export const INDONESIAN_CARD_DESIGNS: IndonesianCardDesign[] = [
  {
    key: 'id-bca',
    name: 'BCA',
    bankName: 'BCA',
    productName: 'Tahapan GPN',
    network: 'GPN',
    bg: '#0E2954',
    swatch: '#1D4ED8',
    accent: '#3B82F6',
  },
  {
    key: 'id-mandiri',
    name: 'Mandiri',
    bankName: 'Mandiri',
    productName: "Livin' Gold",
    network: 'VISA',
    bg: '#281F12',
    swatch: '#D97706',
    accent: '#F59E0B',
  },
  {
    key: 'id-bni',
    name: 'BNI',
    bankName: 'BNI',
    productName: 'Taplus',
    network: 'Mastercard',
    bg: '#10282B',
    swatch: '#EA580C',
    accent: '#F97316',
  },
  {
    key: 'id-bri',
    name: 'BRI',
    bankName: 'BRI',
    productName: 'BritAma',
    network: 'GPN',
    bg: '#0C2346',
    swatch: '#0284C7',
    accent: '#38BDF8',
  },
  {
    key: 'id-jago',
    name: 'Bank Jago',
    bankName: 'Bank Jago',
    productName: 'Jago Visa',
    network: 'VISA',
    bg: '#241D14',
    swatch: '#F59E0B',
    accent: '#FBBF24',
  },
  {
    key: 'id-jenius',
    name: 'Jenius',
    bankName: 'Jenius',
    productName: 'm-Card',
    network: 'VISA',
    bg: '#0D2936',
    swatch: '#06B6D4',
    accent: '#22D3EE',
  },
  {
    key: 'id-bsi',
    name: 'BSI',
    bankName: 'BSI',
    productName: 'Easy Wadiah',
    network: 'GPN',
    bg: '#0D2B24',
    swatch: '#10B981',
    accent: '#34D399',
  },
  {
    key: 'id-cimb',
    name: 'CIMB Niaga',
    bankName: 'CIMB Niaga',
    productName: 'OCTO Card',
    network: 'Mastercard',
    bg: '#361117',
    swatch: '#DC2626',
    accent: '#EF4444',
  },
  {
    key: 'id-gopay',
    name: 'GoPay',
    bankName: 'GoPay',
    productName: 'E-wallet',
    network: 'QRIS',
    bg: '#0D293B',
    swatch: '#00AED6',
    accent: '#38BDF8',
  },
  {
    key: 'id-ovo',
    name: 'OVO',
    bankName: 'OVO',
    productName: 'OVO Cash',
    network: 'QRIS',
    bg: '#23133A',
    swatch: '#7C3AED',
    accent: '#A78BFA',
  },
  {
    key: 'id-shopeepay',
    name: 'ShopeePay',
    bankName: 'ShopeePay',
    productName: 'E-wallet',
    network: 'QRIS',
    bg: '#2D1914',
    swatch: '#EE4D2D',
    accent: '#FB7185',
  },
  {
    key: 'id-dana',
    name: 'DANA',
    bankName: 'DANA',
    productName: 'E-wallet',
    network: 'QRIS',
    bg: '#0D2744',
    swatch: '#118EEA',
    accent: '#60A5FA',
  },
];

const ALL_STYLES: CardColorOption[] = [...CARD_COLORS, ...INDONESIAN_CARD_DESIGNS];

export function getCardStyle(colorTheme: string): CardColorOption {
  return ALL_STYLES.find((item) => item.key === colorTheme) ?? CARD_COLORS[0];
}
