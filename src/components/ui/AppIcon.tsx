import React from 'react';

import { ICON_DEFAULTS, IconName, ICONS } from '@/constants/icons';

export interface AppIconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function AppIcon({
  name,
  size = ICON_DEFAULTS.size,
  color = ICON_DEFAULTS.neutralColor,
  strokeWidth = ICON_DEFAULTS.strokeWidth,
}: AppIconProps) {
  const IconComponent = ICONS[name];
  return <IconComponent size={size} color={color} strokeWidth={strokeWidth} />;
}

