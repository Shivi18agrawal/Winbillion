import { Dimensions, Platform } from "react-native";

let { width, height } = Dimensions.get("window");

Dimensions.addEventListener("change", ({ window }) => {
  width = window.width;
  height = window.height;
});

export const isTV = Platform.isTV === true;

// 🔥 540 is safer for Android tablets
export const isTablet =
  !isTV && Math.min(width, height) >= 540;

export const isPhone =
  !isTV && Math.min(width, height) < 540;

export { width, height };
