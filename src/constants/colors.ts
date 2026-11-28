/**
 * Centralized design color tokens.
 * Source of truth: DESIGN.md — White-first interface with primary accent #FF8521.
 */
export const COLORS = {
  primary: '#FF8521',
  primaryPressed: '#E87516',
  primarySoft: '#FFF2E8',

  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSubtle: '#F8F8F8',

  text: '#171717',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textOnPrimary: '#FFFFFF',

  border: '#EAEAEA',
  borderStrong: '#D6D6D6',

  success: '#16845B',
  successSoft: '#EAF7F1',

  error: '#D92D20',
  errorSoft: '#FEF3F2',

  warning: '#B76E00',
  warningSoft: '#FFF7E8',

  disabledSurface: '#F3F4F6',
  disabledText: '#9CA3AF',
  overlay: 'rgba(23, 23, 23, 0.45)',
} as const;

export type ColorToken = keyof typeof COLORS;

