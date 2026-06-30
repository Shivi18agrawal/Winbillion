import React, { useEffect, useState, } from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Share,
  Platform,
  StatusBar,
  AppState,
  AppStateStatus,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from "@react-navigation/native";
import { Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");
const isTablet = Math.min(width, height) >= 600;

type HeaderProps = {
  showNotification?: boolean;
  onNotificationPress?: () => void;
  onMenuPress?: () => void;
  backgroundColor?: string;
  onFavoriteToggle?: () => void;
  showFavorites?: boolean;
};

const Header: React.FC<HeaderProps> = ({
  showNotification,
  onNotificationPress,
  onMenuPress,
  backgroundColor = "#000000",
  onFavoriteToggle,
  showFavorites,
}) => {
  const [hasUnread, setHasUnread] = useState(false);
  const insets = useSafeAreaInsets();

  // Function to check from AsyncStorage
  const checkUnread = async () => {
    const flag = await AsyncStorage.getItem('hasUnreadNotifications');
    setHasUnread(flag === 'true');
  };

  // When screen is focused
  useFocusEffect(
    React.useCallback(() => {
      checkUnread();
    }, [])
  );

  // Also refresh when app returns to foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkUnread();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          "Check out Winbullion app: https://play.google.com/store/apps/details?id=com.winbullion",
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  return (
    <>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <View style={{ backgroundColor, paddingTop: insets.top }}>
        <View style={[styles.headerContainer, { backgroundColor },]}>
          <Image
            source={require("../assets/logo.png")}
            style={styles.logo}
          />

          <View style={styles.rightIcons}>
            <TouchableOpacity style={styles.iconBtn} onPress={onNotificationPress}>
              <Icon name="notifications-none" size={isTablet ? 28 : 24} color="#fff" />
              {(hasUnread || showNotification) && <View style={styles.notificationDot} />}

            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
              <Icon name="share" size={isTablet ? 28 : 24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity onPress={onMenuPress} style={styles.iconBtn}>
              <Icon name="menu" size={isTablet ? 32 : 28} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {},
  headerContainer: {
    height: isTablet ? 60 : 45,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 0,                 // 🔥 ZERO
    paddingRight: isTablet ? 20 : 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },

  logo: {

    width: isTablet ? 230 : 150,
    height: isTablet ? 180 : 150,
    resizeMode: "stretch",
    marginLeft: -5
  },
  rightIcons: {
    marginLeft: "auto",             // 🔥 best practice
    flexDirection: "row",
    alignItems: "center",
  },

  iconBtn: {
    paddingHorizontal: isTablet ? 10 : 6,
  },

  notificationDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "red",
  },
});

export default Header;
