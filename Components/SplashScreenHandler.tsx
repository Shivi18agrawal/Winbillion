// components/SplashScreenHandler.tsx
import { useCallback } from "react";
import SplashScreen from "react-native-splash-screen";

// simple helper to hide when you want
export const hideNativeSplash = () => {
  try {
    SplashScreen.hide();
  } catch (err) {
    // ignore if already hidden
  }
};

// optional hook (keeps behavior minimal)
export const useSplashScreen = () => {
  // no auto hide here. Control from App.
  // You can keep it for semantic usage.
  return { hideNativeSplash };
};
