import AsyncStorage from "@react-native-async-storage/async-storage";

const VIEW_KEY = "preferred_view";

export type ViewType = "compact" | "zoomed";

export const savePreferredView = async (view: ViewType) => {
  try {
    await AsyncStorage.setItem(VIEW_KEY, view);
  } catch (err) {
    console.error("Error saving view preference", err);
  }
};

export const getPreferredView = async (): Promise<ViewType | null> => {
  try {
    const view = await AsyncStorage.getItem(VIEW_KEY);
    if (view === "compact" || view === "zoomed") return view;
    return null;
  } catch (err) {
    console.error("Error reading view preference", err);
    return null;
  }
};
