import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export const useForegroundPolling = (callback: () => void, delay: number) => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const appState = useRef(AppState.currentState);

  const clearPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startPolling = () => {
    clearPolling();
    callback(); // fetch immediately
    intervalRef.current = setInterval(callback, delay);
  };

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (
      appState.current.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      // App just came to foreground
      startPolling();
    } else if (nextAppState.match(/inactive|background/)) {
      // App going to background
      clearPolling();
    }

    appState.current = nextAppState;
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Start polling initially if app is active
    if (appState.current === 'active') {
      startPolling();
    }

    return () => {
      subscription.remove();
      clearPolling();
    };
  }, []);
};
