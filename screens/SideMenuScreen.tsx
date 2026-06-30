import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
  Switch,
  Linking,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { savePreferredView } from "../utils/storage";
import { useTranslation } from "react-i18next";
import i18n from "../utils/i18n";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Props = {
  navigation: any;
  selectedFontSize: "small" | "medium" | "large";
  setFontSize: (size: "small" | "medium" | "large") => void;
  // selectedView: "compact" | "zoomed";
  // setSelectedView: (view: "compact" | "zoomed") => void;
  alwaysOnDisplay: boolean;
  setAlwaysOnDisplay: (val: boolean) => void;
};

function CustomDrawerContent({
  navigation,
  selectedFontSize,
  setFontSize,
  // selectedView,
  // setSelectedView,
  alwaysOnDisplay,
  setAlwaysOnDisplay,
}: Props) {
  const [fontSizeExpanded, setFontSizeExpanded] = useState(false);
  // const [viewExpanded, setViewExpanded] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // ✅ track login state
  const { t } = useTranslation();
const [languageExpanded, setLanguageExpanded] = useState(false);

useEffect(() => {
    const checkLogin = async () => {
      const logged = await AsyncStorage.getItem("isLoggedIn");
      setIsLoggedIn(logged === "true");
    };
    checkLogin();

    // Refresh when drawer opens
    const unsubscribe = navigation.addListener("focus", checkLogin);
    return unsubscribe;
  }, [navigation]);

  const toggleFontSizeExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setFontSizeExpanded(!fontSizeExpanded);
  };



  const handleFontSizeSelect = (size: "small" | "medium" | "large") => {
    setFontSize(size);
    setFontSizeExpanded(false);
    navigation.navigate("Market", { fontSize: size });
    navigation.closeDrawer();
  };

 const handleLogout = async () => {
  await AsyncStorage.multiRemove(["userId", "userMobile", "isLoggedIn"]);
  setIsLoggedIn(false);

  Alert.alert("Logged Out", "You have been logged out successfully.");

  // Close drawer and go to Market screen after short delay (for smoother UX)
  navigation.closeDrawer();

  setTimeout(() => {
    navigation.navigate("Market"); // ✅ Go to Market screen after logout
  }, 500);
};


  return (
    <DrawerContentScrollView contentContainerStyle={styles.drawerContainer}>
      <View style={styles.menuHeader}>
        <Text style={styles.menuTitle}>{t("settings")}</Text>
      </View>

      {/* View Option Section */}
 {/* Always on Display */}
 <View style={styles.menuItem}>
  <View style={styles.menuItemContent}>
    <Icon name="screen-lock-portrait" size={22} color="#ddd" />
    <Text style={styles.menuItemText}>{t("always_on_display")}</Text>
  </View>

<Switch
  value={alwaysOnDisplay}
  onValueChange={async (val) => {
    setAlwaysOnDisplay(val);
    await AsyncStorage.setItem("alwaysOnDisplay", String(val));
  }}
/>

</View>
{/* Language Section */}
<TouchableOpacity
  style={styles.menuItem}
  onPress={() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setLanguageExpanded(!languageExpanded);
  }}
>
  <View style={styles.menuItemContent}>
    <Icon name="language" size={22} color="#ddd" />
    <Text style={styles.menuItemText}>{t("language")}</Text>
  </View>
</TouchableOpacity>

{languageExpanded && (
  <View style={styles.subMenu}>
    <TouchableOpacity
      style={styles.subMenuItem}
      onPress={() => {
        i18n.changeLanguage("en");
        setLanguageExpanded(false);
      }}
    >
      <Text style={styles.subMenuItemText}>{t("english")}</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.subMenuItem}
      onPress={() => {
        i18n.changeLanguage("hi");
        setLanguageExpanded(false);
      }}
    >
      <Text style={styles.subMenuItemText}>{t("hindi")}</Text>
    </TouchableOpacity>
  </View>
)}

      {/* ✅ Conditionally show Login or Logout */}
      {!isLoggedIn ? (
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => {
            navigation.navigate("Registration");
            navigation.closeDrawer();
          }}
          activeOpacity={0.7}
        >
          <View style={styles.menuItemContent}>
            <Icon name="login" size={22} color="#ddd" />
            <Text style={styles.menuItemText}>{t("login")}</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.menuItem}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <View style={styles.menuItemContent}>
            <Icon name="logout" size={22} color="#ddd" />
            <Text style={[styles.menuItemText, { color: "#ff5252" }]}>{t("logout")}</Text>
          </View>
        </TouchableOpacity>
      )}
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: "#121212",
    paddingVertical: 10,
  },
  menuHeader: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2c2c2c",
  },
  menuTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  menuItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  menuItemText: {
    color: "#ddd",
    fontSize: 17,
  },
  subMenu: {
    backgroundColor: "#1f1f1f",
    marginLeft: 20,
    borderRadius: 8,
    paddingVertical: 8,
  },
  subMenuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginHorizontal: 10,
  },
  subMenuItemSelected: {
    backgroundColor: "#333",
  },
  subMenuItemText: {
    color: "#ccc",
    fontSize: 15,
  },
  subMenuItemTextSelected: {
    color: "#4caf50",
    fontWeight: "600",
  },
});

export default CustomDrawerContent;
