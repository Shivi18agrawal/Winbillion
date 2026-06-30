import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  Switch,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import ReactNativeBiometrics from "react-native-biometrics";
import * as Keychain from "react-native-keychain";

interface LoginResponse {
  userId: string;
  message?: string;
}

const LoginScreen = ({ navigation }: any) => {
  const [mobileNumber, setMobileNumber] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const [showBiometricPrompt, setShowBiometricPrompt] = useState<boolean>(false);
  const [showSavePasswordPrompt, setShowSavePasswordPrompt] = useState<boolean>(false);
  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(false);
  const [biometricAvailable, setBiometricAvailable] = useState<boolean>(false);

  const [showPinSetupPrompt, setShowPinSetupPrompt] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinEntry, setPinEntry] = useState("");
  const [showPinEntryPrompt, setShowPinEntryPrompt] = useState(false);

  const rnBiometrics = new ReactNativeBiometrics();

  // ✅ DECLARE LOGIN FUNCTION BEFORE USE
  async function login(mob: string, pass: string, isAutoLogin: boolean = false) {
    const loginData = {
      mobileNumber: mob,
      password: pass,
    };

    try {
      const response = await fetch("https://api.dycone.com/api/User/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const result: LoginResponse = await response.json();

      if (response.ok && result.userId) {
        await AsyncStorage.setItem("userId", result.userId);
        await AsyncStorage.setItem("isLoggedIn", "true");

        if (!isAutoLogin) {
          await AsyncStorage.setItem("tempMobile", mob);
          await AsyncStorage.setItem("tempPassword", pass);

          if (biometricAvailable) {
            setShowBiometricPrompt(true);
          } else {
            setShowSavePasswordPrompt(true);
          }
        } else {
          navigation.replace("Market");

        }
      } else {
        Alert.alert("Login Failed", result.message || "Invalid credentials.");
      }
    } catch (error) {
      Alert.alert("Error", "An error occurred while logging in.");
    }
  }

  useEffect(() => {
    checkStoredCredentials();
  }, []);

  const checkStoredCredentials = async () => {
    try {
      const savedMobile = await AsyncStorage.getItem("mobileNumber");
      const savedPass = await AsyncStorage.getItem("password");

      const { available } = await rnBiometrics.isSensorAvailable();
      setBiometricAvailable(available);

      if (savedMobile && savedPass) {
        if (available) {
          const resultObject = await rnBiometrics.simplePrompt({
            promptMessage: "Login with Fingerprint",
          });

          if (resultObject.success) {
            login(savedMobile, savedPass, true);
          } else {
            const pinCredentials = await Keychain.getGenericPassword({ service: 'user_pin' });
            if (pinCredentials) {
              setShowPinEntryPrompt(true);
            } else {
              Alert.alert("Biometric Authentication Failed", "Please login manually.");
            }
            setLoading(false);
          }
        } else {
          const pinCredentials = await Keychain.getGenericPassword({ service: 'user_pin' });
          if (pinCredentials) {
            setShowPinEntryPrompt(true);
          }
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.log("Error checking credentials", error);
      setLoading(false);
    }
  };

  const handleLogin = () => {
    if (!mobileNumber || !password) {
      Alert.alert("Input Error", "Please enter both Mobile Number and Password.");
      return;
    }
    login(mobileNumber, password);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Mobile Number"
        placeholderTextColor="#999"
        value={mobileNumber}
        onChangeText={setMobileNumber}
      />
      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.toggleButton}>
          <Text style={styles.toggleText}>{showPassword ? "Hide" : "Show"}</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={handleLogin} style={styles.loginButton}>
        <Text style={styles.loginText}>Login</Text>
      </TouchableOpacity>

      {/* Biometric Modal */}
      <Modal
        visible={showBiometricPrompt}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBiometricPrompt(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Enable Biometric Login?</Text>
            <Text style={styles.modalMessage}>
              Would you like to use biometric authentication next time you log in?
            </Text>

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Enable Biometrics</Text>
              <Switch
                value={biometricEnabled}
                onValueChange={setBiometricEnabled}
                thumbColor={biometricEnabled ? "#007bff" : "#ccc"}
                trackColor={{ false: "#ddd", true: "#007bff" }}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowBiometricPrompt(false);
                  navigation.replace("Market");


                }}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={async () => {
                  setShowBiometricPrompt(false);
                  if (biometricEnabled) {
                    const tempMobile = await AsyncStorage.getItem("tempMobile");
                    const tempPass = await AsyncStorage.getItem("tempPassword");
                    if (tempMobile && tempPass) {
                      await AsyncStorage.setItem("mobileNumber", tempMobile);
                      await AsyncStorage.setItem("password", tempPass);
                      await AsyncStorage.multiRemove(["tempMobile", "tempPassword"]);
                    }
                  }
                  navigation.replace("Market");

                }}
              >
                <Text style={styles.buttonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Save Password Modal (No Biometric Support) */}
      <Modal
        visible={showSavePasswordPrompt}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSavePasswordPrompt(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Save Credentials?</Text>
            <Text style={styles.modalMessage}>
              Do you want to save your credentials for next login?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowSavePasswordPrompt(false);
                  navigation.replace("Market");

                }}
              >
                <Text style={styles.buttonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={async () => {
                  const tempMobile = await AsyncStorage.getItem("tempMobile");
                  const tempPass = await AsyncStorage.getItem("tempPassword");

                  if (tempMobile && tempPass) {
                    setMobileNumber(tempMobile);
                    setPassword(tempPass);
                    setShowSavePasswordPrompt(false);
                    setShowPinSetupPrompt(true);
                  } else {
                    navigation.replace("Market");

                  }
                }}


              >
                <Text style={styles.buttonText}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* PIN Setup Modal */}
      <Modal
        visible={showPinSetupPrompt}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinSetupPrompt(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Set Up PIN</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter PIN"
              keyboardType="numeric"
              secureTextEntry
              value={pin}
              onChangeText={setPin}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm PIN"
              keyboardType="numeric"
              secureTextEntry
              value={confirmPin}
              onChangeText={setConfirmPin}
            />
            <TouchableOpacity
              style={styles.loginButton}
              onPress={async () => {
                if (pin.length < 4) {
                  Alert.alert("PIN Error", "PIN must be at least 4 digits.");
                  return;
                }

                if (pin !== confirmPin) {
                  Alert.alert("PIN Mismatch", "PIN and Confirm PIN do not match.");
                  return;
                }

                await Keychain.setGenericPassword("user", pin, { service: 'user_pin' });
                await AsyncStorage.setItem("mobileNumber", mobileNumber);
                await AsyncStorage.setItem("password", password);
                await AsyncStorage.multiRemove(["tempMobile", "tempPassword"]);
                setShowPinSetupPrompt(false);
                navigation.replace("AdminUserTable");
              }}
            >
              <Text style={styles.loginText}>Save PIN</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* PIN Entry Modal */}
      <Modal
        visible={showPinEntryPrompt}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinEntryPrompt(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Enter Your PIN</Text>
            <TextInput
              style={styles.input}
              placeholder="PIN"
              keyboardType="numeric"
              secureTextEntry
              value={pinEntry}
              onChangeText={setPinEntry}
            />
            <TouchableOpacity
              style={styles.loginButton}
              onPress={async () => {
                const credentials = await Keychain.getGenericPassword({ service: 'user_pin' });
                if (credentials && credentials.password === pinEntry) {
                  const savedMobile = await AsyncStorage.getItem("mobileNumber");
                  const savedPass = await AsyncStorage.getItem("password");
                  if (savedMobile && savedPass) {
                    login(savedMobile, savedPass, true);
                  }
                  setShowPinEntryPrompt(false);
                } else {
                  Alert.alert("Invalid PIN", "The PIN you entered is incorrect.");
                }
              }}
            >
              <Text style={styles.loginText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f4f4",
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f4f4",
  },
  title: {
    fontSize: 26,
    fontWeight: "600",
    marginBottom: 30,
    color: "#333",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
    color: "#333",
    fontSize: 16,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    backgroundColor: "#fff",
    marginBottom: 20,
  },
  passwordInput: {
    flex: 1,
    padding: 12,
    color: "#333",
    fontSize: 16,
  },
  toggleButton: {
    paddingHorizontal: 12,
  },
  toggleText: {
    fontSize: 16,
    color: "#007bff",
  },
  loginButton: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
    marginBottom: 15,
  },
  loginText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  modalMessage: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
    marginBottom: 20,
  },
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
    color: "#333",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#ccc",
  },
  confirmButton: {
    backgroundColor: "#007bff",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default LoginScreen;
