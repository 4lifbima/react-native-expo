import { TextStyle } from 'react-native';

/**
 * Typography system using Plus Jakarta Sans.
 * Source of truth: DESIGN.md
 */
export const FONT_FAMILY = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const TYPOGRAPHY = {
  display: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  h1: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  h2: {
    fontFamily: FONT_FAMILY.bold,
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
  },
  body: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400',
  },
  bodySmall: {
    fontFamily: FONT_FAMILY.regular,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
  },
  label: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  caption: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
  },
  button: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof TYPOGRAPHY;

