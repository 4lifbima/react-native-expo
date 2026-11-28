import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { PageContainer } from '@/components/layout/PageContainer';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, SPACING } from '@/constants/spacing';

export interface ScreenProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  scroll?: boolean;
  keyboardAware?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function Screen({
  children,
  header,
  footer,
  scroll = true,
  keyboardAware = false,
  refreshing = false,
  onRefresh,
  contentContainerStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();

  const bodyContent = scroll ? (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.scrollContent,
        !footer && { paddingBottom: Math.max(SPACING.xxl, insets.bottom + SPACING.xl) },
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        ) : undefined
      }
    >
      <PageContainer>{children}</PageContainer>
    </ScrollView>
  ) : (
    <View
      style={[
        styles.nonScrollBody,
        !footer && { paddingBottom: Math.max(SPACING.lg, insets.bottom) },
        contentContainerStyle,
      ]}
    >
      <PageContainer style={styles.nonScrollInner}>{children}</PageContainer>
    </View>
  );

  const mainArea = (
    <View style={styles.flex}>
      {bodyContent}
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(SPACING.md, insets.bottom + SPACING.xs) },
          ]}
        >
          <PageContainer>{footer}</PageContainer>
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {header}
      {keyboardAware ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 12}
        >
          {mainArea}
        </KeyboardAvoidingView>
      ) : (
        mainArea
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  nonScrollBody: {
    flex: 1,
  },
  nonScrollInner: {
    flex: 1,
  },
  footer: {
    backgroundColor: COLORS.background,
    borderTopWidth: BORDER_WIDTH.default,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
});

