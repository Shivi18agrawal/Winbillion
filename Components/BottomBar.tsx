import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context"; // ✅ use SafeAreaView
import Ionicons from "react-native-vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";

type Props = {
  navigation: any;
};

const BottomBar = ({ navigation }: Props) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const isFocused = useIsFocused();

  const checkLoginStatus = async () => {
    const loggedIn = await AsyncStorage.getItem("isLoggedIn");
    setIsLoggedIn(loggedIn === "true");
  };

  useEffect(() => {
    checkLoginStatus();
  }, [isFocused]);

  useEffect(() => {
    const interval = setInterval(checkLoginStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.item}
          onPress={() => navigation.navigate("Market")}
        >
          <Ionicons name="home-outline" size={24} color="#fff" />
          <Text style={styles.text}>Market</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.item}
          onPress={() => navigation.navigate("OtherCommodities")}
        >
          <Ionicons name="bar-chart-outline" size={24} color="#fff" />
          <Text style={styles.text}>Other</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.item}
          onPress={() => navigation.navigate("ProfileSetup")}
        >
          <Ionicons
            name={isLoggedIn ? "person" : "person-outline"}
            size={26}
            color={isLoggedIn ? "#4caf50" : "#fff"}
          />
          <Text style={[styles.text, isLoggedIn && { color: "#4caf50" }]}>
            {isLoggedIn ? "Profile" : "Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
 safeArea: {
  backgroundColor: "#111",
  flexShrink: 0,      // ⬅ stable position
  paddingBottom: 0,
},

  container: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#333",
    paddingBottom: 8,
  },
  item: {
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontSize: 12,
    marginTop: 2,
  },
});

export default BottomBar;
