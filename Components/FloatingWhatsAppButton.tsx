// // Components/FloatingWhatsAppButton.tsx
// import React, { useEffect, useState } from "react";
// import {
//   Alert,
//   Linking,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   ViewStyle,
// } from "react-native";
// import FAIcon from "react-native-vector-icons/FontAwesome";
// import LinearGradient from "react-native-linear-gradient";

// interface Props {
//   styleOverride?: ViewStyle | ViewStyle[];
//   textStyleOverride?: any;
// }

// const FloatingWhatsAppButton: React.FC<Props> = ({ styleOverride, textStyleOverride }) => {
//   const [mobileNumber, setMobileNumber] = useState("");

//   useEffect(() => {
//     const fetchNumber = async () => {
//       try {
//         const res = await fetch(
//           "https://api.dycone.com/api/Shop/GetShopsByUserId/5CB6DD27-85EF-45C9-8C9F-A86712FBEA90"
//         );
//         const json = await res.json();
//         if (Array.isArray(json) && json[0]?.mobileNumber) {
//           const clean = json[0].mobileNumber.replace(/\s+|-+/g, "");
//           setMobileNumber(clean);
//         }
//       } catch (err) {
//         console.error(err);
//         Alert.alert("Error", "Could not fetch mobile number.");
//       }
//     };
//     fetchNumber();
//   }, []);

//   const openWhatsApp = async () => {
//     if (!mobileNumber) {
//       Alert.alert("Mobile number not available yet");
//       return;
//     }
//     const waUrl = `whatsapp://send?phone=${mobileNumber}`;
//     const waBizUrl = `whatsapp-business://send?phone=${mobileNumber}`;

//     const canOpenWA = await Linking.canOpenURL(waUrl);
//     const canOpenWABiz = await Linking.canOpenURL(waBizUrl);

//     if (canOpenWA && canOpenWABiz) {
//       Alert.alert("Choose App", "Which WhatsApp to use?", [
//         { text: "WhatsApp", onPress: () => Linking.openURL(waUrl) },
//         { text: "WhatsApp Business", onPress: () => Linking.openURL(waBizUrl) },
//         { text: "Cancel", style: "cancel" },
//       ]);
//     } else if (canOpenWA) {
//       Linking.openURL(waUrl);
//     } else if (canOpenWABiz) {
//       Linking.openURL(waBizUrl);
//     } else {
//       Alert.alert("Not Installed", "Neither WhatsApp nor Business version is installed.");
//     }
//   };

//   return (
//     <TouchableOpacity
//       activeOpacity={0.9}
//       style={[styles.whatsappButton, styleOverride]}
//       onPress={openWhatsApp}
//     >
//       <FAIcon name="whatsapp" size={22} color="#FFFFFF" style={styles.icon} />
//       <Text style={[styles.whatsappText, textStyleOverride]}>WhatsApp</Text>
//     </TouchableOpacity>
//   );
// };

// const styles = StyleSheet.create({
//   whatsappButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#25D366", // WhatsApp green
//     paddingVertical: 10,
//     paddingHorizontal: 22,
//     borderTopLeftRadius: 30,
//     borderBottomLeftRadius: 30,
//     borderTopRightRadius: 10,
//     borderBottomRightRadius: 10,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 6,
//     elevation: 6,
//   },
//   icon: {
//     marginRight: 10,
//   },
//   whatsappText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "700",
//     letterSpacing: 0.3,
//   },
// });
// export default FloatingWhatsAppButton;
