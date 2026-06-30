import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
} from "react-native";
import * as Keychain from "react-native-keychain";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../navigation/types"; // update path if needed

type PinSetupScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "PinSetup"
>;

type Props = {
  navigation: PinSetupScreenNavigationProp;
};

export default function PinSetupScreen({ navigation }: Props) {
  const [pin, setPin] = useState(["", "", "", ""]);
  const [confirmPin, setConfirmPin] = useState(["", "", "", ""]);

  const pinInputs = useRef<Array<TextInput | null>>([]);
  const confirmPinInputs = useRef<Array<TextInput | null>>([]);

  const handleChange = (
    value: string,
    index: number,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.RefObject<Array<TextInput | null>>
  ) => {
    if (/^\d?$/.test(value)) {
      setter((prev) => {
        const updated = [...prev];
        updated[index] = value;
        return updated;
      });
      if (value && index < 3) {
        refs.current[index + 1]?.focus();
      }
    }
  };

  const savePin = async () => {
    const pin1 = pin.join("");
    const pin2 = confirmPin.join("");

    if (pin1.length !== 4 || pin2.length !== 4) {
      return Alert.alert("PIN must be 4 digits.");
    }

    if (pin1 !== pin2) {
      return Alert.alert("PINs do not match.");
    }

    await Keychain.setGenericPassword("user", pin1, { service: "user-pin" });
    navigation.replace("Biometric");
  };

  const renderPinBoxes = (
    values: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.RefObject<Array<TextInput | null>>
  ) => (
    <View style={styles.pinRow}>
      {values.map((val, index) => (
        <TextInput
          key={index}
          ref={(el) => {
  refs.current[index] = el;
}}

          style={styles.pinInput}
          keyboardType="number-pad"
          maxLength={1}
          secureTextEntry
          value={val}
          onChangeText={(text) => handleChange(text, index, setter, refs)}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Set your 4-digit PIN</Text>

      <Text style={styles.label}>Enter PIN</Text>
      {renderPinBoxes(pin, setPin, pinInputs)}

      <Text style={styles.label}>Confirm PIN</Text>
      {renderPinBoxes(confirmPin, setConfirmPin, confirmPinInputs)}

      <TouchableOpacity style={styles.button} onPress={savePin}>
        <Text style={styles.buttonText}>Save PIN</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 40,
    textAlign: "center",
    color: "#333",
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 10,
    marginTop: 20,
    color: "#444",
  },
  pinRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  pinInput: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 20,
    backgroundColor: "#f9f9f9",
  },
  button: {
    backgroundColor: "#007BFF",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 30,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
