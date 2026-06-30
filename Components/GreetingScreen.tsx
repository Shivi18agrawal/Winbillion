// Components/GreetingScreen.tsx
import React, { useEffect, useRef } from "react";
import { View, Image, StyleSheet, TouchableOpacity, Dimensions, Text } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { hideNativeSplash } from "./SplashScreenHandler";
import type { GreetingDef } from "../utils/greetingSchedule";
import { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Greeting">;

const { width, height } = Dimensions.get("window");

const GreetingScreen: React.FC<Props> = ({ navigation, route }) => {
  const greeting = route.params?.greeting as GreetingDef | undefined;

  // If no greeting passed — skip immediately to Market
  useEffect(() => {
    if (!greeting) {
      hideNativeSplash();
      navigation.replace("Market"); // ✅ simpler and safe
    }
  }, [greeting, navigation]);

  if (!greeting) return null;

  const duration = greeting.durationSeconds ?? 3;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Small delay to ensure image loads before hiding native splash
    const t = setTimeout(() => hideNativeSplash(), 150);

    // Auto navigate after greeting duration
    timeoutRef.current = setTimeout(() => {
      navigation.replace("Market"); // ✅ replaced reset
    }, duration * 1000);

    return () => {
      clearTimeout(t);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [greeting, navigation, duration]);

  const onSkip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    navigation.replace("Market"); // ✅ replaced reset
  };

  return (
    <TouchableOpacity style={styles.container} activeOpacity={1} onPress={onSkip}>
      <Image source={greeting.asset} style={styles.image} resizeMode="cover" />
      <View style={styles.tapHint}>
        <Text style={styles.hintText}>Tap to continue</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  image: {
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    left: 0,
  },
  tapHint: {
    position: "absolute",
    bottom: 36,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  hintText: { color: "#fff", fontSize: 12 },
});

export default GreetingScreen;
