import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "react-native-vector-icons/Ionicons";

const ProfileSetupScreen = ({ navigation }: any) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      const id = await AsyncStorage.getItem("userId");
      const mob = await AsyncStorage.getItem("userMobile");
      setUserId(id);
      setMobileNumber(mob);
    };
    loadProfile();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(["userId", "userMobile", "isLoggedIn"]);
    Alert.alert("Logged Out", "You have been logged out successfully.");
    navigation.replace("Login");
  };

  if (!userId) {
    return (
      <View style={styles.container}>
        <Ionicons name="person-circle-outline" size={90} color="#666" />
        <Text style={styles.infoText}>You’re not logged in.</Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginText}>Log In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Ionicons name="person-circle-outline" size={90} color="#007bff" />
      <Text style={styles.title}>My Account</Text>

      <View style={styles.infoBox}>
        <Text style={styles.label}>User ID</Text>
        <Text style={styles.value}>{userId}</Text>

        <Text style={styles.label}>Mobile Number</Text>
        <Text style={styles.value}>{mobileNumber}</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
    marginVertical: 20,
  },
  infoBox: {
    backgroundColor: "#fff",
    width: "100%",
    padding: 20,
    borderRadius: 10,
    elevation: 2,
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    color: "#777",
    marginTop: 8,
  },
  value: {
    fontSize: 18,
    fontWeight: "500",
    color: "#222",
  },
  logoutButton: {
    backgroundColor: "#ff3b30",
    padding: 14,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  infoText: {
    color: "#555",
    fontSize: 16,
    marginVertical: 10,
  },
  loginButton: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  loginText: {
    color: "#fff",
    fontSize: 16,
  },
});

export default ProfileSetupScreen;
