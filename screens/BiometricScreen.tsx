import React from "react";
import { View, Text, TouchableOpacity, Alert, StyleSheet } from "react-native";
import ReactNativeBiometrics from "react-native-biometrics";
import * as Keychain from "react-native-keychain";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../navigation/types";

type BiometricScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Biometric"
>;

type Props = {
  navigation: BiometricScreenNavigationProp;
};

export default function BiometricScreen({ navigation }: Props) {
  const rnBiometrics = new ReactNativeBiometrics();

  const enableBiometric = async () => {
    const { available, biometryType } = await rnBiometrics.isSensorAvailable();

    if (!available) {
      Alert.alert("Biometric not available on this device.");
      return navigation.replace("ProfileSetup");
    }

    const result = await rnBiometrics.simplePrompt({
      promptMessage: "Authenticate to enable biometric login",
    });

    if (result.success) {
      await Keychain.setInternetCredentials("biometric", "enabled", "true", {
        service: "biometric-pref",
      });

      navigation.replace("ProfileSetup");
    } else {
      Alert.alert("Authentication cancelled or failed.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enable Biometric Login</Text>
      <Text style={styles.subtitle}>
        Use fingerprint or face recognition for quick login.
      </Text>
      <TouchableOpacity style={styles.button} onPress={enableBiometric}>
        <Text style={styles.buttonText}>Enable Biometric</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f0f",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#ccc",
    marginBottom: 40,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#1e90ff",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
});
