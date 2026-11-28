import { useNetworkState } from 'expo-network';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  isOffline: boolean;
}

/**
 * Exposes a stable view of device network connectivity using expo-network.
 * Treats undefined initial hydration values optimistically as online to avoid false offline flashes.
 */
export function useNetworkStatus(): NetworkStatus {
  const networkState = useNetworkState();

  const isConnected = networkState.isConnected ?? true;
  const isInternetReachable = networkState.isInternetReachable ?? isConnected;
  const isOffline = networkState.isConnected === false || networkState.isInternetReachable === false;

  return {
    isConnected,
    isInternetReachable,
    isOffline,
  };
}

