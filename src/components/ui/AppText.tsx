import React from 'react';
import { Text, TextProps } from 'react-native';

import { COLORS, ColorToken } from '@/constants/colors';
import { TYPOGRAPHY, TypographyVariant } from '@/constants/typography';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ColorToken;
}

export function AppText({
  variant = 'body',
  color = 'text',
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[TYPOGRAPHY[variant], { color: COLORS[color] }, style]}
      {...rest}
    />
  );
}

