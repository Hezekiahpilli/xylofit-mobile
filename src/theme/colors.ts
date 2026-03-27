/**
 * Xylofit design system — colors.
 * Dark-first with light mode support.
 */

export const colors = {
  // ── Brand ──────────────────────────────────────────────
  brand: {
    primary: '#FFFFFF',
    secondary: '#1a1a1a',
    accent: '#D4FF00', // Xylofit neon green-yellow
  },

  // ── Dark theme (default) ───────────────────────────────
  dark: {
    background: '#0A0A0A',
    surface: '#141414',
    surfaceElevated: '#1C1C1E',
    border: '#2C2C2E',
    borderLight: '#3A3A3C',

    text: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textTertiary: '#71717A',
    textInverse: '#0A0A0A',

    // Semantic
    success: '#22C55E',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#3B82F6',

    // Interactive
    buttonPrimary: '#FFFFFF',
    buttonPrimaryText: '#0A0A0A',
    buttonSecondary: '#2C2C2E',
    buttonSecondaryText: '#FFFFFF',
    buttonDanger: '#DC2626',

    // Sale / badges
    sale: '#EF4444',
    badge: '#D4FF00',
    badgeText: '#0A0A0A',

    // Tab bar
    tabActive: '#FFFFFF',
    tabInactive: '#71717A',
    tabBar: '#0A0A0A',

    // Skeleton loading
    skeleton: '#1C1C1E',
    skeletonHighlight: '#2C2C2E',

    // Overlay
    overlay: 'rgba(0,0,0,0.6)',
    scrim: 'rgba(0,0,0,0.8)',
  },

  // ── Light theme ────────────────────────────────────────
  light: {
    background: '#FFFFFF',
    surface: '#F5F5F5',
    surfaceElevated: '#FFFFFF',
    border: '#E5E5E5',
    borderLight: '#F0F0F0',

    text: '#0A0A0A',
    textSecondary: '#52525B',
    textTertiary: '#A1A1AA',
    textInverse: '#FFFFFF',

    success: '#16A34A',
    error: '#DC2626',
    warning: '#D97706',
    info: '#2563EB',

    buttonPrimary: '#0A0A0A',
    buttonPrimaryText: '#FFFFFF',
    buttonSecondary: '#F5F5F5',
    buttonSecondaryText: '#0A0A0A',
    buttonDanger: '#DC2626',

    sale: '#DC2626',
    badge: '#0A0A0A',
    badgeText: '#FFFFFF',

    tabActive: '#0A0A0A',
    tabInactive: '#A1A1AA',
    tabBar: '#FFFFFF',

    skeleton: '#F0F0F0',
    skeletonHighlight: '#E5E5E5',

    overlay: 'rgba(0,0,0,0.3)',
    scrim: 'rgba(0,0,0,0.5)',
  },
} as const;

export type ThemeColors = typeof colors.dark;
