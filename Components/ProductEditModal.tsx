import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";

interface ProductEditModalProps {
  visible: boolean;
  product: any;
  onClose: () => void;
  onSave: (data: any) => void;
}

const ProductEditModal: React.FC<ProductEditModalProps> = ({
  visible,
  product,
  onClose,
  onSave,
}) => {
  const [selectedOption, setSelectedOption] =
    useState<"Costing" | "MCX">("Costing");

  const [isChecked, setIsChecked] = useState(false);

  const [price1, setPrice1] = useState("");
  const [price2, setPrice2] = useState("");

  const [activeInput, setActiveInput] = useState<
    "price1" | "price2" | null
  >(null);

  const [validityValue, setValidityValue] =
    useState("Till Night");

  // Keep track of the currently loaded product ID to prevent constant state overrides from API polling
  const [loadedProductId, setLoadedProductId] = useState<number | null>(null);

  useEffect(() => {
    if (visible && product && product.productID !== loadedProductId) {
      setPrice1(product.bidPremium?.toString() || "");
      setPrice2(product.askPremium?.toString() || "");
      setValidityValue(product.validity || "Till Night");
      setActiveInput(null);
      setLoadedProductId(product.productID);
    }
  }, [visible, product, loadedProductId]);

  useEffect(() => {
    if (!visible) {
      setLoadedProductId(null);
    }
  }, [visible]);

  const handleButtonPress = (value: number) => {
    if (isChecked) {
      const p1 = parseFloat(price1) || 0;
      const p2 = parseFloat(price2) || 0;

      setPrice1((p1 + value).toString());
      setPrice2((p2 + value).toString());
      return;
    }

    if (activeInput === "price1") {
      const p1 = parseFloat(price1) || 0;
      setPrice1((p1 + value).toString());
    } else if (activeInput === "price2") {
      const p2 = parseFloat(price2) || 0;
      setPrice2((p2 + value).toString());
    }
  };

  const handleSave = () => {
    onSave({
      productID: product.productID,
      bidPremium: parseFloat(price1) || 0,
      askPremium: parseFloat(price2) || 0,
      validity: validityValue,
      option: selectedOption,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalContainer}
        >
          <ScrollView
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.modalTitle}>
              Edit Option
            </Text>

            {/* Radio Buttons */}
            <View style={styles.radioContainer}>
              {["Costing", "MCX"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.radioRow}
                  onPress={() =>
                    setSelectedOption(
                      option as "Costing" | "MCX"
                    )
                  }
                >
                  <View style={styles.radioCircle}>
                    {selectedOption === option && (
                      <View style={styles.radioDot} />
                    )}
                  </View>

                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Buy Sell */}
            <View style={styles.buySellRow}>
              <Text>Buy</Text>

              <TouchableOpacity
                onPress={() => setIsChecked(!isChecked)}
              >
                <Ionicons
                  name={
                    isChecked
                      ? "checkbox"
                      : "square-outline"
                  }
                  size={24}
                  color="#007bff"
                />
              </TouchableOpacity>

              <Text>Sell</Text>
            </View>

            {/* Inputs */}
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={price1}
                keyboardType="numeric"
                placeholder="Price 1"
                blurOnSubmit={false}
                onFocus={() =>
                  setActiveInput("price1")
                }
                onChangeText={setPrice1}
              />

              <TextInput
                style={styles.input}
                value={price2}
                keyboardType="numeric"
                placeholder="Price 2"
                blurOnSubmit={false}
                onFocus={() =>
                  setActiveInput("price2")
                }
                onChangeText={setPrice2}
              />
            </View>

            {/* Quick Buttons */}
            <View style={styles.buttonRow}>
              {[-200, -100, -50, 50, 100, 200].map(
                (value) => (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    key={value}
                    style={styles.valueButton}
                    onPress={() =>
                      handleButtonPress(value)
                    }
                  >
                    <Text
                      style={
                        styles.valueButtonText
                      }
                    >
                      {value > 0
                        ? `+${value}`
                        : value}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>

            {/* Validity */}
            <View style={styles.validityRow}>
              <Text>Validity</Text>

              <Picker
                selectedValue={validityValue}
                style={{ flex: 1 }}
                onValueChange={setValidityValue}
              >
                <Picker.Item
                  label="Till Night"
                  value="Till Night"
                />
                <Picker.Item
                  label="1 Hour"
                  value="1 Hour"
                />
                <Picker.Item
                  label="2 Hours"
                  value="2 Hours"
                />
                <Picker.Item
                  label="Full Day"
                  value="Full Day"
                />
              </Picker>
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "bold",
                }}
              >
                Save
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text>Close</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

export default React.memo(ProductEditModal, (prevProps, nextProps) => {
  return (
    prevProps.visible === nextProps.visible &&
    prevProps.product?.productID === nextProps.product?.productID
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    width: "90%",
    maxHeight: "80%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },

  radioContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },

  radioRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#007bff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#007bff",
  },

  buySellRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 15,
    marginBottom: 20,
  },

  inputRow: {
    flexDirection: "row",
    marginBottom: 20,
  },

  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    paddingHorizontal: 10,
    marginHorizontal: 5,
    height: 45,
  },

  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 20,
  },

  valueButton: {
    backgroundColor: "#e8f4ff",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 6,
    margin: 4,
  },

  valueButtonText: {
    fontWeight: "600",
  },

  validityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  saveButton: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 10,
  },

  cancelButton: {
    backgroundColor: "#f0f0f0",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
});