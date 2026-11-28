import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { QueryClientProvider } from '@tanstack/react-query';
import { DefaultTheme, type ErrorBoundaryProps, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppErrorBoundary } from '@/components/ui/AppErrorBoundary';
import { Loader } from '@/components/ui/Loader';
import { StateView } from '@/components/ui/StateView';
import { COLORS } from '@/constants/colors';
import { SubmissionDraftProvider } from '@/features/submissions/context/SubmissionDraftContext';
import { queryClient } from '@/lib/query-client';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore on platforms where splash screen is not managed natively.
});

const LIGHT_APP_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
    notification: COLORS.primary,
  },
};

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <View style={styles.fallbackContainer}>
        <StateView
          icon="error"
          tone="error"
          title="Halaman mengalami kendala"
          description="Terjadi kesalahan tak terduga saat memuat tampilan ini. Silakan coba muat ulang."
          actionLabel="Muat Ulang"
          onAction={retry}
        />
      </View>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const isReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  if (!isReady) {
    return (
      <SafeAreaProvider>
        <View style={styles.splashContainer}>
          <StatusBar style="dark" />
          <Loader message="Menyiapkan aplikasi..." />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <SubmissionDraftProvider>
            <ThemeProvider value={LIGHT_APP_THEME}>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: COLORS.background },
                  animation: 'slide_from_right',
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Screen name="task/[id]" />
                <Stack.Screen name="submission/form" />
                <Stack.Screen name="submission/review" />
                <Stack.Screen
                  name="submission/success"
                  options={{ gestureEnabled: false }}
                />
              </Stack>
            </ThemeProvider>
          </SubmissionDraftProvider>
        </QueryClientProvider>
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
  fallbackContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
});
