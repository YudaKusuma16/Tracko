export const Colors = {
  bg: {
    canvas: '#000000',
    surface: '#141416',
    surfaceElevated: '#1E1E21',
    surfacePressed: '#2A2A2E',
    modal: '#0C0C0E',
  },
  border: {
    subtle: '#242428',
    dashed: '#38383D',
    focus: '#52525B',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#9E9EA6',
    muted: '#63636B',
  },
  status: {
    expense: '#E06C65',
    income: '#4ADE80',
    warning: '#F59E0B',
    streak: '#FFFFFF',
  },
  category: {
    food: '#C2591A',
    bank: '#3B82F6',
    household: '#2563EB',
    internet: '#6366F1',
    subscriptions: '#EA580C',
    health: '#10B981',
  },
  cardThemes: {
    graphite: ['#2A2A2E', '#18181B'] as const,
    mandiriGold: ['#2D251E', '#181410'] as const,
    shopeePay: ['#282A30', '#16171B'] as const,
    bcaNavy: ['#1B2B4B', '#0E172A'] as const,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  card: 22,
  pill: 9999,
} as const;

export const TabularNums = {
  fontVariant: ['tabular-nums'] as ('tabular-nums')[],
};
