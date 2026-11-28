import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export interface PageContainerProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
}

export function PageContainer({ children, style, noPadding = false }: PageContainerProps) {
  const { horizontalPadding, maxContentWidth } = useResponsiveLayout();

  return (
    <View
      style={[
        styles.container,
        !noPadding && { paddingHorizontal: horizontalPadding },
        maxContentWidth !== undefined && { maxWidth: maxContentWidth },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
});

