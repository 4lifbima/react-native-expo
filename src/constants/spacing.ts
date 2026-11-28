/**
 * 4 pt spacing scale, border radius tokens, and responsive layout constants.
 * Source of truth: DESIGN.md
 */
export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
} as const;

export const RADIUS = {
  input: 12,
  button: 12,
  card: 16,
  modal: 20,
  pill: 999,
} as const;

export const BORDER_WIDTH = {
  default: 1,
  focus: 1.5,
} as const;

export const LAYOUT = {
  phoneHorizontalPadding: 20,
  tabletHorizontalPadding: 24,
  tabletBreakpoint: 768,
  maxContentWidth: 680,
  minTouchTarget: 44,
  buttonMinHeight: 50,
  inputMinHeight: 52,
  textAreaMinHeight: 112,
} as const;

