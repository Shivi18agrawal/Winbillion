// import React from "react";
// import { SafeAreaView, ScrollView, StyleSheet } from "react-native";

// import Header from "../Components/Header";
// import MarketCards from "../Components/MarketCards";
// import AlternateMarketScreen from "./AlternateMarketScreen";

// import AnotherView from "./AnotherViewScreen";

// const MarketContainerScreen = ({ navigation, fontSize, selectedView }: any) => {
//   const [newPremiumNotification, setNewPremiumNotification] = React.useState(false);

//   return (
//     <SafeAreaView style={styles.container}>
//       <Header
//         showNotification={newPremiumNotification}
//         onNotificationPress={() => {
//           setNewPremiumNotification(false);
//           navigation.navigate("Notifications");
//         }}
//         onMenuPress={() => navigation.openDrawer()}
//       />

//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         {selectedView === "view1" ? (
//           <MarketCards
//             fontSize={fontSize}
//             onNewNotification={() => setNewPremiumNotification(true)}
//           />
//         ) : selectedView === "view2" ? (
//           <AlternateMarketScreen />
//         ) : selectedView === "view3" ? (
//           <AnotherView />
//         ) : null}
//       </ScrollView>

      
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#000" },
//   scrollContainer: { flexGrow: 1 },
// });

// export default MarketContainerScreen;
