import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const typography = {
  // ── Display ────────────────────────────────────────────
  displayLarge: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.5, lineHeight: 40 },
  displayMedium: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.3, lineHeight: 34 },

  // ── Headings ───────────────────────────────────────────
  h1: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.2, lineHeight: 30 },
  h2: { fontSize: 20, fontWeight: '700' as const, letterSpacing: 0, lineHeight: 26 },
  h3: { fontSize: 17, fontWeight: '600' as const, letterSpacing: 0, lineHeight: 22 },

  // ── Body ───────────────────────────────────────────────
  bodyLarge: { fontSize: 17, fontWeight: '400' as const, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodySmall: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },

  // ── Labels ─────────────────────────────────────────────
  label: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.5, lineHeight: 18, textTransform: 'uppercase' as const },
  labelSmall: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.8, lineHeight: 14, textTransform: 'uppercase' as const },

  // ── Caption ────────────────────────────────────────────
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },

  // ── Price ──────────────────────────────────────────────
  price: { fontSize: 17, fontWeight: '700' as const, lineHeight: 22 },
  priceStrike: { fontSize: 14, fontWeight: '400' as const, lineHeight: 18, textDecorationLine: 'line-through' as const },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;
