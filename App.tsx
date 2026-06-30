import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import analytics from "@react-native-firebase/analytics";
import { requestUserPermission, onAppBootstrap } from "./Components/NotificationService";
import { hideNativeSplash } from "./Components/SplashScreenHandler";
import GreetingScreen from "./Components/GreetingScreen";
import { getGreetingForToday } from "./utils/greetingSchedule";
import { wasGreetingShownToday } from "./utils/greetingStorage";
import { getTodayYmd } from "./utils/dateHelpers";
import OtherCommoditiesScreen from "./screens/OtherCommodities";

import MarketContainerScreen from "./MarketScreen";
import RegistrationScreen from "./screens/RegistrationScreen";
import OtpScreen from "./screens/OtpScreen";
import PinSetupScreen from "./screens/PinSetupScreen";
import BiometricScreen from "./screens/BiometricScreen";
import ProfileSetupScreen from "./screens/ProfileSetupScreen";
import NotificationPanelScreen from "./screens/NotificationPanelScreen";

import CustomDrawerContent from "./screens/SideMenuScreen";
import { RootStackParamList } from "./navigation/types";
import { getPreferredView } from "./utils/storage";
import { Linking } from "react-native";
import messaging from "@react-native-firebase/messaging";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import KeepAwake from "react-native-keep-awake";
import "./utils/i18n";


// Navigation setup
const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

type DrawerNavigatorProps = {
  // selectedView: "compact" | "zoomed";
  // setSelectedView: (view: "compact" | "zoomed") => void;
  alwaysOnDisplay: boolean;
  setAlwaysOnDisplay: (val: boolean) => void;
};

// Drawer navigation (Market + OtherCommodities)
const DrawerNavigator = ({ alwaysOnDisplay,
  setAlwaysOnDisplay, }: DrawerNavigatorProps) => {
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("small");


  return (
    <Drawer.Navigator
      screenOptions={{ headerShown: false, drawerPosition: "right" }}
      drawerContent={(props) => (
        <CustomDrawerContent
          {...props}
          selectedFontSize={fontSize}
          setFontSize={setFontSize}
          // selectedView={selectedView}
          // setSelectedView={setSelectedView}
          alwaysOnDisplay={alwaysOnDisplay}
          setAlwaysOnDisplay={setAlwaysOnDisplay}
        />
      )}
    >
      <Drawer.Screen name="Market">
        {(props) => (
          <MarketContainerScreen
            {...props}
            fontSize={fontSize}
          />
        )}
      </Drawer.Screen>
      <Drawer.Screen name="OtherCommodities" component={OtherCommoditiesScreen} />
    </Drawer.Navigator>
  );
};
const handleNotificationClick = (remoteMessage: any) => {
  const body = remoteMessage?.notification?.body ?? "";
  const playStoreUrl = "https://play.google.com/store/apps/details?id=com.winbullion";

  // If the body contains Play Store URL or "update"
  if (body.includes("play.google.com") || body.toLowerCase().includes("update")) {
    Linking.openURL(playStoreUrl).catch(err =>
      console.error("Failed to open Play Store:", err)
    );
  }
};
// App component
const App = () => {
  // const [selectedView, setSelectedView] = useState<"compact" | "zoomed">("zoomed");
  const [greetingToShow, setGreetingToShow] = useState<any | null>(null);
  const [isReady, setIsReady] = useState(false); // ✅ Wait until we decide what to show


  const [alwaysOnDisplay, setAlwaysOnDisplay] = useState(false);

  useEffect(() => {
    const loadAOD = async () => {
      const val = await AsyncStorage.getItem("alwaysOnDisplay");
      const enabled = val === "true";
      setAlwaysOnDisplay(enabled);
    };

    loadAOD();
  }, []);

  useEffect(() => {
    if (alwaysOnDisplay) {
      KeepAwake.activate();
    } else {
      KeepAwake.deactivate();
    }

    return () => {
      KeepAwake.deactivate();
    };
  }, [alwaysOnDisplay]);

  useEffect(() => {
    (async () => {
      const greeting = getGreetingForToday();
      // const today = getTodayYmd();

      if (!greeting) {
        // ❌ No greeting today — show main app
        hideNativeSplash();
        setIsReady(true);
        return;
      }



      // ✅ Show greeting
      setGreetingToShow(greeting);
      setIsReady(true);
      // hideNativeSplash() will be called inside GreetingScreen
    })();
  }, []);

  // Firebase analytics
  useEffect(() => {
    analytics().logScreenView({
      screen_name: "AppLoaded",
      screen_class: "App",
    });
  }, []);

  // Notifications
  useEffect(() => {
    requestUserPermission();
    onAppBootstrap();

    const unsubscribeNotificationOpened = messaging().onNotificationOpenedApp(
      (remoteMessage: any) => {
        handleNotificationClick(remoteMessage);
      }
    );

    messaging()
      .getInitialNotification()
      .then((remoteMessage: any) => {
        if (remoteMessage) {
          handleNotificationClick(remoteMessage);
        }
      });

    return () => {
      unsubscribeNotificationOpened();
    };
  }, []);


  // 🕐 Don’t render anything until ready (keeps splash screen visible)
  if (!isReady) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {greetingToShow && (
              <Stack.Screen
                name="Greeting"
                component={GreetingScreen}
                initialParams={{ greeting: greetingToShow }}
              />
            )}

            <Stack.Screen name="Market">
              {(props) => (
                <DrawerNavigator
                  {...props}
                  // selectedView={selectedView}
                  // setSelectedView={setSelectedView}
                  alwaysOnDisplay={alwaysOnDisplay}
                  setAlwaysOnDisplay={setAlwaysOnDisplay}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Registration" component={RegistrationScreen} />
            <Stack.Screen name="Otp" component={OtpScreen} />
            <Stack.Screen name="PinSetup" component={PinSetupScreen} />
            <Stack.Screen name="Biometric" component={BiometricScreen} />
            <Stack.Screen
              name="ProfileSetup"
              children={(props) => (
                <ProfileSetupScreen
                  {...props}
                  onLoginComplete={() => props.navigation.replace("Market")}
                />
              )}
            />
            <Stack.Screen name="Notifications">
              {(props) => (
                <NotificationPanelScreen />
              )}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

export default App;