import NetInfo from "@react-native-community/netinfo";
import { AppState } from "react-native";

let lastSuccessTime = Date.now();

export function markHealthy() {
  lastSuccessTime = Date.now();
}

export function startHealthMonitor(onRecover: () => void) {
  // Network check
  const netSub = NetInfo.addEventListener(state => {
    if (state.isConnected) {
      onRecover();
    }
  });

  // App foreground recovery
  const appSub = AppState.addEventListener("change", state => {
    if (state === "active") {
      onRecover();
    }
  });

  // Health watchdog
  const watchdog = setInterval(() => {
    const diff = Date.now() - lastSuccessTime;

    if (diff > 5000) {
      console.warn("⚠️ App health degraded, recovering...");
      onRecover();
    }
  }, 3000);

  return () => {
    netSub();
    appSub.remove();
    clearInterval(watchdog);
  };
}
