import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button, ButtonVariant } from '@/components/ui/Button';
import { COLORS } from '@/constants/colors';
import { IconName } from '@/constants/icons';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';

export interface ConfirmDialogAction {
  label: string;
  variant?: ButtonVariant;
  onPress: () => void;
}

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  description: string;
  icon?: IconName;
  actions: ConfirmDialogAction[];
  onDismiss: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  description,
  icon = 'warning',
  actions,
  onDismiss,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onDismiss}
          accessibilityLabel="Tutup dialog"
          accessibilityRole="button"
        />

        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.iconBadge}>
            <AppIcon name={icon} size={22} color={COLORS.warning} />
          </View>

          <AppText variant="h3" style={styles.title}>
            {title}
          </AppText>

          <AppText variant="bodySmall" color="textSecondary" style={styles.description}>
            {description}
          </AppText>

          <View style={styles.actions}>
            {actions.map((action) => (
              <Button
                key={action.label}
                label={action.label}
                variant={action.variant ?? 'secondary'}
                onPress={action.onPress}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.modal,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    padding: SPACING.xl,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.input,
    backgroundColor: COLORS.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    marginBottom: SPACING.xs,
  },
  description: {
    marginBottom: SPACING.xl,
  },
  actions: {
    gap: SPACING.sm,
  },
});

