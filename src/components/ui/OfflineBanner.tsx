import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';

export interface OfflineBannerProps {
  message?: string;
}

export function OfflineBanner({
  message = 'Tidak ada koneksi internet. Beberapa tindakan memerlukan jaringan aktif.',
}: OfflineBannerProps) {
  return (
    <View
      style={styles.container}
      accessibilityRole="alert"
      accessibilityLabel={message}
    >
      <View style={styles.iconWrap}>
        <AppIcon name="offline" size={18} color={COLORS.warning} />
      </View>
      <AppText variant="bodySmall" color="warning" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.warningSoft,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  iconWrap: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontWeight: '500',
  },
});

