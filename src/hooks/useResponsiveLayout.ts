import { useWindowDimensions } from 'react-native';

import { LAYOUT } from '@/constants/spacing';

export interface ResponsiveLayoutMetrics {
  width: number;
  height: number;
  isTablet: boolean;
  isCompactPhone: boolean;
  horizontalPadding: number;
  maxContentWidth: number | undefined;
}

export function useResponsiveLayout(): ResponsiveLayoutMetrics {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= LAYOUT.tabletBreakpoint;
  const isCompactPhone = width < 360;

  return {
    width,
    height,
    isTablet,
    isCompactPhone,
    horizontalPadding: isTablet
      ? LAYOUT.tabletHorizontalPadding
      : LAYOUT.phoneHorizontalPadding,
    maxContentWidth: isTablet ? LAYOUT.maxContentWidth : undefined,
  };
}

