import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PageContainer } from '@/components/layout/PageContainer';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { ICON_DEFAULTS } from '@/constants/icons';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backAccessibilityLabel?: string;
  rightSlot?: React.ReactNode;
  showBorder?: boolean;
}

export function Header({
  title,
  subtitle,
  onBack,
  backAccessibilityLabel = 'Kembali',
  rightSlot,
  showBorder = true,
}: HeaderProps) {
  return (
    <View style={[styles.outer, showBorder && styles.borderBottom]}>
      <PageContainer style={styles.inner}>
        <View style={styles.leftGroup}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={backAccessibilityLabel}
              onPress={onBack}
              hitSlop={4}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.backButtonPressed,
              ]}
            >
              <AppIcon
                name="back"
                size={ICON_DEFAULTS.headerSize - 2}
                color={COLORS.text}
              />
            </Pressable>
          ) : null}

          <View style={styles.titleBlock}>
            <AppText variant="h3" numberOfLines={1}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
        </View>

        {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
      </PageContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: COLORS.background,
  },
  borderBottom: {
    borderBottomWidth: BORDER_WIDTH.default,
    borderBottomColor: COLORS.border,
  },
  inner: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  backButton: {
    width: LAYOUT.minTouchTarget,
    height: LAYOUT.minTouchTarget,
    marginLeft: -SPACING.xs,
    borderRadius: RADIUS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

