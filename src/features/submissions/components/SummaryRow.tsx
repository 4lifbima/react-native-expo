import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { SPACING } from '@/constants/spacing';

export interface SummaryRowProps {
  label: string;
  value: string;
  trailing?: React.ReactNode;
}

export function SummaryRow({ label, value, trailing }: SummaryRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.textGroup}>
        <AppText variant="caption" color="textTertiary">
          {label}
        </AppText>
        <AppText variant="body" color="text">
          {value}
        </AppText>
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  trailing: {
    alignSelf: 'center',
  },
});

