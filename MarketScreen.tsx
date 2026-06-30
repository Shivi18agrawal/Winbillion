import React, { useState } from "react";
import { ScrollView, StyleSheet, View, Text } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import Header from "./Components/Header";
import SpotCards from "./Components/SpotCards";
// import MarketCards from "./Components/MarketCards";
// import FloatingWhatsAppButton from "./Components/FloatingWhatsAppButton";
import BottomBar from "./Components/BottomBar";
import AnotherView from "./screens/AnotherViewScreen"
import Layout from "./Components/Layout";
import { SafeAreaView } from "react-native-safe-area-context";
type Props = {
  navigation: any;
  fontSize: "small" | "medium" | "large";
  // selectedView: "compact" | "zoomed";
showHeader?: boolean; };

const MarketContainerScreen = ({ navigation, fontSize,  showHeader }: Props) => {

  const [newPremiumNotification, setNewPremiumNotification] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
 
  return (
    <View style={styles.container}>
      {showHeader !== false && (
  <Header
    showNotification={newPremiumNotification}
    onNotificationPress={() => {
      setNewPremiumNotification(false);
      navigation.navigate("Notifications");
    }}
    onMenuPress={() => navigation.openDrawer()}
     showFavorites={showFavorites}                 // ✅ pass state
  onFavoriteToggle={() => setShowFavorites(!showFavorites)} 
    backgroundColor="#0C1C3C"
  />
)}
{isReconnecting && (
  <View style={styles.reconnectBar}>
    <Icon name="wifi-off" size={16} color="#fff" />
    <Text style={styles.reconnectText}>Reconnecting to server…</Text>
  </View>
)}
{showHeader !== false && <SpotCards />}
<View style={styles.content}>
        <ScrollView
  contentContainerStyle={styles.scrollContainer}
>
  <AnotherView 
  showFavorites={showFavorites}
  setShowFavorites={setShowFavorites}
  onReconnectChange={setIsReconnecting}
/>
{/* )} */}
</ScrollView>
      </View>

      {/* <FloatingWhatsAppButton /> */}
      {/* <BottomBar navigation={navigation} /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  content: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  reconnectBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF9800",
    paddingVertical: 6,
  },
  reconnectText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 13,
    fontWeight: "600",
  },
});

export default MarketContainerScreen;
