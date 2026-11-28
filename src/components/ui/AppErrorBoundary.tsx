import React from 'react';
import { StyleSheet, View } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { COLORS } from '@/constants/colors';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Error details intentionally withheld from UI and logs containing sensitive data.
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <StateView
            icon="error"
            tone="error"
            title="Terjadi kendala pada aplikasi"
            description="Halaman tidak dapat ditampilkan saat ini. Silakan muat ulang untuk melanjutkan."
            actionLabel="Muat Ulang"
            onAction={this.handleReset}
          />
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
});

