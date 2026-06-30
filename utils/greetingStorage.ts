// utils/greetingStorage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const LAST_SHOWN_KEY_PREFIX = "greeting_last_shown:";

export const markGreetingShown = async (id: string, dateYmd: string) => {
  try {
    await AsyncStorage.setItem(LAST_SHOWN_KEY_PREFIX + id, dateYmd);
  } catch (e) {
    // ignore
  }
};

export const wasGreetingShownToday = async (id: string, todayYmd: string) => {
  try {
    const v = await AsyncStorage.getItem(LAST_SHOWN_KEY_PREFIX + id);
    return v === todayYmd;
  } catch (e) {
    return false;
  }
};
