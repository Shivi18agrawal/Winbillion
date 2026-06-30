// import React, { useState, useEffect, useRef } from 'react';
// import {
//     View,
//     Text,
//     StyleSheet,
//     ScrollView,
//     TouchableOpacity,
//     Platform,
//     ActivityIndicator,
//     useColorScheme,
//     Image,
//     Dimensions,
//     Animated, Easing,
//     ViewStyle,
//     Linking,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import notifee, { AndroidImportance } from '@notifee/react-native';
// import Header from './Header';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import ZoomableView from "../Components/ZoomableView"; 

// interface ProductData {
//     productID: number;
//     productName: string;
//     quality: string;
//     tcstds: string;
//     bid: number;
//     ask: number;
//     bidPremium: number;
//     askPremium: number;
//     isActive: boolean;
// }
// interface CommodityData {
//     companyName: string;
//     bid: number;
//     ask: number;
//     open: number;
//     close: number;
//     high: number;
//     low: number;
//     perChg: number;
//     timeStamp?: string;
// }

// const fontFamily = Platform.select({
//     ios: 'Arial',
//     android: 'Arial',
// });
// const getRowStyle = (
//     baseStyle: ViewStyle | ViewStyle[],
//     index: number,
//     array: any[]
// ): (ViewStyle | undefined)[] => [
//         ...(Array.isArray(baseStyle) ? baseStyle : [baseStyle]),
//         index === array.length - 1 ? { borderBottomWidth: 0 } : undefined,
//     ];

// type MarketCardsProps = {
//     fontSize?: 'small' | 'medium' | 'large';
//   onNewNotification?: (message: string) => void;
// };
// const fontSizeMap = {
//   small: 12,
//   medium: 16,
//   large: 20,
// };
// const MarketCards: React.FC<MarketCardsProps> = ({ fontSize = 'small', onNewNotification }) => {

//   const appliedFontSize = fontSizeMap[fontSize];

//     const isDark = true;


//     const getStyles = (appliedFontSize: number) => {
        
//   const colors = {
//     background: '#000',
//     cardBackground: '#1a1a1a',
//     textPrimary: '#fff',
//     textSecondary: '#ccc',
//     border: '#444',
//     highlightUp: 'rgba(0, 255, 0, 0.4)',
//     highlightDown: '#e3242B',
//     error: 'red',
//     accent: '#FFD700',
//   };

//   const isDark = true;
// const COLUMN_WIDTH = appliedFontSize < 14 ? 60 : appliedFontSize < 18 ? 70 : 80;


//   return StyleSheet.create({
//     container: { flex: 1, backgroundColor: colors.background },
//     topCardWrapper: { flexDirection: 'row', marginTop: 20 },
//     card: {
//       width: 100, height: 100, borderRadius: 15, padding: 10,
//       backgroundColor: colors.cardBackground,
//       justifyContent: 'space-between',
//       shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
//       shadowOpacity: 0.1, shadowRadius: 5, elevation: 3,
//     },
//     textWrapper: { flexDirection: 'column' },
//     title: { color: colors.textPrimary, fontSize: appliedFontSize + 2, fontWeight: 'bold', fontFamily },
//     subtitle: { color: colors.textSecondary, fontSize: appliedFontSize - 2, fontFamily },
//     footer: { flexDirection: 'row', alignItems: 'center' },
//     icon: { marginRight: 4 },
//     changeBox: { backgroundColor: '#2a2a2a', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
//     changeText: { color: '#d32f2f', fontSize: appliedFontSize - 2, fontFamily },
//     infoCard: {
//       backgroundColor: colors.cardBackground,
//       marginHorizontal: 15, padding: 15, borderRadius: 15,
//       marginBottom: 20, borderWidth: 1, borderColor: colors.border,
//       shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
//       shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
//     },
//     rowHeader: { flexDirection: 'row', marginBottom: 10 },
//     row: {
//       flexDirection: 'row',
//       marginVertical: 6,
//       borderBottomWidth: 1,
//       borderColor: colors.border,
//       paddingBottom: 6,
//     },
//     headerTextWithBorders: {
//       borderTopWidth: 1,
//       borderBottomWidth: 1,
//       borderColor: colors.border,
//       paddingVertical: 4,
//       textAlign: 'center',
//     },
//     headerColumnLeft: { flex: 1.3 },
//     headerColumnCenter: { flex: 1, alignItems: 'flex-end' },
//     headerColumn: { flex: 1 },
//     headerColumnRight: { flex: 1 },
//     headerTextLeft: { color: colors.textPrimary, fontSize: appliedFontSize + 1, fontFamily },
//     headerText: {
//       color: colors.textPrimary,
//       fontSize: appliedFontSize,
//       fontFamily,
//       textAlign: 'center',
//       width: COLUMN_WIDTH,
//     },
//     headerTextCenter: {
//       color: colors.textPrimary,
//       fontSize: appliedFontSize + 1,
//       fontFamily,
//       textAlign: 'right',
//     },
//     headerTextRight: { color: colors.textPrimary, fontSize: appliedFontSize + 2, fontFamily, textAlign: 'right' },
//     itemText: {
//       color: colors.textPrimary,
//       fontSize: appliedFontSize + 1,
//       fontWeight: 'bold',
//       fontFamily,
//     },
//     itemTextCenter: {
//       color: colors.textPrimary,
//       textAlign: 'right',
//       fontSize: appliedFontSize,
//       fontFamily,
//     },
//     premiumText: {
//       fontSize: appliedFontSize - 1,
//       textAlign: 'right',
//       color: colors.textSecondary,
//       fontFamily,
//       marginTop: 2,
//     },
//     itemTextRight: { color: colors.textPrimary, flex: 1, textAlign: 'right', fontSize: appliedFontSize - 1, fontFamily },
//     futureHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
//     futureTitle: { color: colors.textSecondary, fontSize: appliedFontSize + 2, fontWeight: 'bold', fontFamily },
//     fixedColumn: {
//       height: 50, justifyContent: 'center', paddingRight: 10,
//       borderBottomWidth: 1,
//       borderColor: colors.border,
//     },
//     fixedText: { color: colors.textPrimary, fontSize: appliedFontSize + 2, fontWeight: 'bold', fontFamily },
//     scrollRow: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       minWidth: 250,
//       height: 50,
//       alignItems: 'center',
//       borderBottomWidth: 1,
//       borderColor: colors.border,
//     },
//     scrollText: {
//       color: colors.textPrimary,
//       fontSize: appliedFontSize,
//       fontWeight: 'bold',
//       textAlign: 'center',
//       fontFamily,
//       width: COLUMN_WIDTH,
//     },
//     errorText: { color: colors.error, fontSize: appliedFontSize, fontFamily, textAlign: 'center', marginVertical: 10 },
//     priceText: { fontSize: appliedFontSize, fontWeight: 'bold', fontFamily, color: colors.textPrimary },
//     itemQualityText: { fontSize: appliedFontSize - 2, color: isDark ? '#888' : '#333', fontFamily },
//     disabledRow: { opacity: 0.4 },
//     highlightUp: { backgroundColor: colors.highlightUp },
//     highlightDown: { backgroundColor: colors.highlightDown },

//     goldSpotCard: { backgroundColor: isDark ? '#222' : '#333', marginHorizontal: 15, padding: 20, borderRadius: 15, marginBottom: 20 },
//     goldSpotTitle: { color: colors.accent, fontSize: appliedFontSize + 6, fontWeight: 'bold', fontFamily, marginBottom: 20, textAlign: 'center' },
//     goldSpotHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
//     goldSpotHeader: { flex: 1, color: '#ccc', fontSize: appliedFontSize + 1, fontWeight: 'bold', fontFamily, textAlign: 'center' },
//     goldSpotDataRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
//     goldSpotCell: { flex: 1, color: '#fff', fontSize: appliedFontSize, fontFamily, textAlign: 'left' },
//     goldSpotCellCenter: { flex: 1, color: '#fff', fontSize: appliedFontSize, fontFamily, textAlign: 'center' },
//     goldSpotCellRight: { flex: 1, color: '#fff', fontSize: appliedFontSize, fontFamily, textAlign: 'right' },

//     imageCarousel: { marginTop: 20, paddingHorizontal: 15, marginBottom: 20 },
//     carouselImage: { height: 150, marginRight: 15, borderRadius: 12, backgroundColor: '#ccc' },
//     timestampText: { fontSize: appliedFontSize - 1, color: '#fff', fontWeight: '500', marginRight: 10 },
//   });
// };
// const styles = getStyles(appliedFontSize);
//    const [productData, setProductData] = useState<ProductData[]>([]);
//     const [commodityData, setCommodityData] = useState<CommodityData[]>([]);
//     const [productLoading, setProductLoading] = useState(true);
//     const [productError, setProductError] = useState<string | null>(null);
//     const [commodityLoading, setCommodityLoading] = useState(true);
//     const [commodityError, setCommodityError] = useState<string | null>(null);
//     const [highlightedPrices, setHighlightedPrices] = useState<Record<number, { bid?: 'up' | 'down'; ask?: 'up' | 'down' }>>({});
// const [highlightedPremiums, setHighlightedPremiums] = useState<Record<number, { bidPremium?: 'up' | 'down'; askPremium?: 'up' | 'down' }>>({});
// const priceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
// const premiumTimeoutRef = useRef<NodeJS.Timeout | null>(null);
// const [pendingNotifications, setPendingNotifications] = useState<string[]>([]);
// const [shopCity, setShopCity] = useState<string | null>(null);
// const [lastPremiumChangeTime, setLastPremiumChangeTime] = useState<string | null>(null);


//     const productTimeoutRef = useRef<NodeJS.Timeout | null>(null);
//     const commodityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
//     const [highlightedCommodities, setHighlightedCommodities] = useState<
//         Record<string, {
//             bid?: 'up' | 'down';
//             ask?: 'up' | 'down';
//             open?: 'up' | 'down';
//             close?: 'up' | 'down';
//             high?: 'up' | 'down';
//             low?: 'up' | 'down';
//             perChg?: 'up' | 'down';
//         }>
//     >({});

//     const displayOrder = ['gold', 'goldm', 'silverm', 'silver', 'copper', 'crudeoil', 'lead', 'zinc', 'aluminum','naturalgas'];

//     const displayNames: Record<string, string> = {
//         gold: 'Gold',
//         silver: 'Silver',
//         goldm: 'GoldM',
//         silverm: 'SilverM',
//         copper: 'Copper',
//         crudeoil: 'Crude oil',
//         lead: 'Lead',
//         zinc: 'Zinc',
//         aluminum: 'Aluminum',
//         naturalgas: 'Natural Gas',
//     };

//     const goldSpotImages = [
//         { id: 1, source: require('C:/Users/Lenovo/Winbullion/assets/card.jpeg') },
//         { id: 2, source: require('C:/Users/Lenovo/Winbullion/assets/gold.jpeg') },
//         { id: 3, source: require('C:/Users/Lenovo/Winbullion/assets/coin.jpeg') },
//     ];
//     const screenWidth = Dimensions.get('window').width;
//     const carouselImageWidth = screenWidth - 30;
//     const scrollRef = useRef<ScrollView>(null);
//     const fadeAnim = useRef(new Animated.Value(1)).current;
//     const [currentImageIndex, setCurrentImageIndex] = useState(0);




//     useEffect(() => {
//         const interval = setInterval(() => {
//             Animated.sequence([
//                 Animated.timing(fadeAnim, {
//                     toValue: 0,
//                     duration: 500,
//                     useNativeDriver: true,
//                     easing: Easing.linear,
//                 }),
//                 Animated.timing(fadeAnim, {
//                     toValue: 1,
//                     duration: 500,
//                     useNativeDriver: true,
//                     easing: Easing.linear,
//                 }),
//             ]).start();

//             setCurrentImageIndex(prevIndex => (prevIndex + 1) % goldSpotImages.length);
//         }, 5000); // every 5 seconds

//         return () => clearInterval(interval);
//     }, []);
//     useEffect(() => {
//         const fetchProductData = async () => {
//             try {
//                 const response = await fetch('https://api.dycone.com/api/Product/GetByUserId/5CB6DD27-85EF-45C9-8C9F-A86712FBEA90/false');
//                 const data: ProductData[] = await response.json();
//                 const notificationMessages: string[] = [];
//                 setProductData((prevData) => {
//   const priceHighlight: Record<number, { bid?: 'up' | 'down'; ask?: 'up' | 'down' }> = {};
//   const premiumHighlight: Record<number, { bidPremium?: 'up' | 'down'; askPremium?: 'up' | 'down' }> = {};
//   let premiumChanged = false; // 👈 NEW LINE


//   data.forEach((newItem) => {
//     const oldItem = prevData.find(p => p.productID === newItem.productID);
//     if (!oldItem) return;

//     // Premium changes
//     if (newItem.bidPremium !== oldItem.bidPremium) {
//       premiumHighlight[newItem.productID] = {
//         ...premiumHighlight[newItem.productID],
//         bidPremium: newItem.bidPremium > oldItem.bidPremium ? 'up' : 'down',
//       };
//     //    notificationMessages.push(`Bid premium changed for ${newItem.productName}`);
//        premiumChanged = true;
//     }

//     if (newItem.askPremium !== oldItem.askPremium) {
//       premiumHighlight[newItem.productID] = {
//         ...premiumHighlight[newItem.productID],
//         askPremium: newItem.askPremium > oldItem.askPremium ? 'up' : 'down',
//       };
//     //   onNewNotification?.(`Ask premium changed for ${newItem.productName}`);
//     premiumChanged = true;
//     }

//     // Bid/Ask price changes
//     if (newItem.bid !== oldItem.bid) {
//       priceHighlight[newItem.productID] = {
//         ...priceHighlight[newItem.productID],
//         bid: newItem.bid > oldItem.bid ? 'up' : 'down',
//       };
//     }

//     if (newItem.ask !== oldItem.ask) {
//       priceHighlight[newItem.productID] = {
//         ...priceHighlight[newItem.productID],
//         ask: newItem.ask > oldItem.ask ? 'up' : 'down',
//       };
//     }
//   });

//   // Set highlights with timeouts
//   if (Object.keys(priceHighlight).length > 0) {
//     setHighlightedPrices(priceHighlight);
//     if (priceTimeoutRef.current) clearTimeout(priceTimeoutRef.current);
//     priceTimeoutRef.current = setTimeout(() => {
//       setHighlightedPrices({});
//     }, 1500); // 1.5 seconds
//   }

//   if (Object.keys(premiumHighlight).length > 0) {
//     setHighlightedPremiums(premiumHighlight);
//     if (premiumTimeoutRef.current) clearTimeout(premiumTimeoutRef.current);
//     premiumTimeoutRef.current = setTimeout(() => {
//       setHighlightedPremiums({});
//     }, 10000); // 10 seconds
//   }
// // 👇 Add this after premiumHighlight logic and before `return data`
// if (premiumChanged) {
//   const now = new Date().toISOString(); // Full ISO timestamp
// setLastPremiumChangeTime(now);
// AsyncStorage.setItem('lastPremiumChangeTime', now);

// }




//   return data;
// });
//                 setProductError(null);
//             } catch (err) {
//                 setProductError('Failed to fetch product data');
//                 console.error(err);
//             } finally {
//                 setProductLoading(false);
//             }
//         };
      
//         fetchProductData();
//         const intervalId = setInterval(fetchProductData, 100); // reduced to 1 second

//         return () => clearInterval(intervalId);
//     }, []);
// useEffect(() => {
//   const loadLastPremiumChangeTime = async () => {
//     try {
//       const storedTime = await AsyncStorage.getItem('lastPremiumChangeTime');
//       if (storedTime) {
//         setLastPremiumChangeTime(storedTime);
//       }
//     } catch (error) {
//       console.error('Failed to load last premium change time:', error);
//     }
//   };

//   loadLastPremiumChangeTime();
// }, []);

// useEffect(() => {
//     const fetchShopCity = async () => {
//         try {
//             const response = await fetch('https://api.dycone.com/api/Shop/GetShopsByUserId/5CB6DD27-85EF-45C9-8C9F-A86712FBEA90');
//             const data = await response.json();

//             if (Array.isArray(data) && data.length > 0) {
//                 setShopCity(data[0].city || null);
//             }
//         } catch (error) {
//             console.error('Error fetching shop city:', error);
//         }
//     };

//     fetchShopCity();
// }, []);
// useEffect(() => {
//         const fetchCommodityData = async () => {
//             try {
//                 const response = await fetch('https://api.dycone.com/api/Commodity/CommodityList?range=Near');
//                 const newData: CommodityData[] = await response.json();
//                 const filteredData = newData
//                     .filter(item => {
//                         const name = item.companyName?.toLowerCase();
//                         return displayOrder.includes(name);
//                     })
//                     .sort((a, b) => {
//                         const nameA = a.companyName?.toLowerCase();
//                         const nameB = b.companyName?.toLowerCase();
//                         return displayOrder.indexOf(nameA) - displayOrder.indexOf(nameB);
//                     });
//                 setCommodityData((prevData) => {
//                     const newHighlight: Record<string, {
//                         bid?: 'up' | 'down';
//                         ask?: 'up' | 'down';
//                         open?: 'up' | 'down';
//                         close?: 'up' | 'down';
//                         high?: 'up' | 'down';
//                         low?: 'up' | 'down';
//                         perChg?: 'up' | 'down';
//                     }> = {};

//                     filteredData.forEach((newItem) => {
//                         const oldItem = prevData.find(p => p.companyName === newItem.companyName);
//                         if (!oldItem) return;

//                         const fields = ['bid', 'ask', 'open', 'close', 'high', 'low', 'perChg'] as const;
//                         fields.forEach(field => {
//                             if (newItem[field] !== oldItem[field]) {
//                                 const direction = newItem[field]! > oldItem[field]! ? 'up' : 'down';
//                                 newHighlight[newItem.companyName] = {
//                                     ...newHighlight[newItem.companyName],
//                                     [field]: direction,
//                                 };
//                             }
//                         });
//                     });

//                     if (Object.keys(newHighlight).length > 0) {
//                         setHighlightedCommodities(newHighlight);
//                         if (commodityTimeoutRef.current) clearTimeout(commodityTimeoutRef.current);
//                         commodityTimeoutRef.current = setTimeout(() => {
//                             setHighlightedCommodities({});
//                         }, 1500);
//                     }

//                     return filteredData;
//                 });

//                 setCommodityError(null);
//             } catch (err) {
//                 setCommodityError('Failed to fetch commodity data');
//                 console.error(err);
//             } finally {
//                 setCommodityLoading(false);
//             }
//         };

//         fetchCommodityData();
//         const intervalId = setInterval(fetchCommodityData, 100); // reduced to 1 second
//         return () => clearInterval(intervalId);

//     },
//         []);

//     // Separate data for gold/silver and other commodities
//     const goldSilverData = commodityData.filter(item => {
//         const name = item.companyName.toLowerCase();
//         return name === 'gold' || name === 'silver';
//     });

//     const otherCommoditiesData = commodityData.filter(item => {
//         const name = item.companyName.toLowerCase();
//         return displayOrder.includes(name) && name !== 'gold' && name !== 'silver';
//     });

//     const allUICommodities = [...goldSilverData, ...otherCommoditiesData];

//     const latestTimeStamp = allUICommodities.reduce((latest, item) => {
//         if (item.timeStamp && (!latest || item.timeStamp > latest)) {
//             return item.timeStamp;
//         }
//         return latest;
//     }, '');
//     return (
//         <ScrollView style={styles.container}>
//             <ZoomableView>
//             <View style={styles.imageCarousel}>
//                 <View>
//                     <Animated.Image
//                         source={goldSpotImages[currentImageIndex].source}
//                         style={[
//                             styles.carouselImage,
//                             { width: carouselImageWidth, opacity: fadeAnim },
//                         ]}
//                         resizeMode="cover"
//                     />
//                 </View>
//             </View>
//             <View style={styles.infoCard}>
//                <View style={[styles.futureHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
//                     <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                        <Icon name="location-on" size={20} color="#FFD700" style={{ marginRight: 4 }} />
//                         <Text style={styles.futureTitle}>
//  {shopCity || '...'}
// </Text>

//                     </View>

//                     {lastPremiumChangeTime && (() => {
//   const updateDate = new Date(lastPremiumChangeTime);
//   if (isNaN(updateDate.getTime())) {
//     return <Text style={styles.timestampText}>LUT - Invalid</Text>; // fallback
//   }

//   const now = new Date();
//   const isToday = updateDate.toDateString() === now.toDateString();

//   const formatted = isToday
//     ? updateDate.toLocaleTimeString('en-GB', {
//         hour: '2-digit',
//         minute: '2-digit',
//         second: '2-digit',
//       })
//     : updateDate.toLocaleDateString('en-GB', {
//         day: '2-digit',
//         month: 'short',
//         year: 'numeric',
//       });

//   return <Text style={styles.timestampText}>LUT - {formatted}</Text>;
// })()}


//                 </View>
//                 <View style={styles.rowHeader}>
//                     <View style={styles.headerColumnLeft}>
//                         <Text style={[styles.headerTextLeft, styles.headerTextWithBorders]}>Commodity</Text>
//                     </View>
//                     <View style={styles.headerColumnCenter}>
//                         <Text style={[styles.headerTextCenter, styles.headerTextWithBorders]}>Buy</Text>
//                     </View>
//                     <View style={styles.headerColumnCenter}>
//                         <Text style={[styles.headerTextCenter, styles.headerTextWithBorders]}>Sell</Text>
//                     </View>
//                 </View>
                        
//                 {productLoading ? (
//                     <ActivityIndicator size="large" color="#FFD700" />
//                 ) : productError ? (
//                     <Text style={styles.errorText}>{productError}</Text>
//                 ) : (
//                     productData
//                         .filter(item => item.isActive)
//                         .map((item, index) => (
//                             <View style={getRowStyle(styles.row, index, productData)} key={index}>


//                                 <View style={styles.headerColumnLeft}>
//                                     <Text style={styles.itemText}>
//                                         {item.productName}
//                                         {item.quality ? (
//                                             <Text style={styles.itemQualityText}>
//                                                 {'\n'}
//                                                 {item.quality}
//                                             </Text>
//                                         ) : null}
//                                     </Text>
//                                 </View>

//                                 <View style={styles.headerColumnCenter}>
//                                     <Text
//                                         style={[
//                                             styles.priceText,
//                                             styles.itemTextCenter,
//                                             highlightedPrices[item.productID]?.bid === 'up' && styles.highlightUp,
//                                             highlightedPrices[item.productID]?.bid === 'down' && styles.highlightDown,

//                                         ]}
//                                     >
//                                         {item.bid?.toLocaleString()}
//                                     </Text>

//                                     <Text
//   style={[
//     styles.premiumText,
//     highlightedPremiums[item.productID]?.bidPremium === 'up' && styles.highlightUp,
//     highlightedPremiums[item.productID]?.bidPremium === 'down' && styles.highlightDown,
//   ]}
// >
//   {item.bidPremium >= 0 ? `+${item.bidPremium}` : item.bidPremium}
// </Text>

//                                 </View>

//                                 <View style={styles.headerColumnCenter}>
//                                     <Text
//                                         style={[
//                                             styles.priceText,
//                                             styles.itemTextCenter,
//                                             highlightedPrices[item.productID]?.ask === 'up' && styles.highlightUp,
//                                             highlightedPrices[item.productID]?.ask === 'down' && styles.highlightDown,

//                                         ]}
//                                     >
//                                         {item.ask?.toLocaleString()}
//                                     </Text>

//                                     <Text
//   style={[
//     styles.premiumText,
//     highlightedPremiums[item.productID]?.askPremium === 'up' && styles.highlightUp,
//     highlightedPremiums[item.productID]?.askPremium === 'down' && styles.highlightDown,
//   ]}
// >
//   {item.askPremium >= 0 ? `+${item.askPremium}` : item.askPremium}
// </Text>

//                                 </View>
//                             </View>
//                         ))
//                 )}
//             </View>


//             {/* Future Market */}
//             <View style={styles.infoCard}>
//                 <View style={[styles.futureHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
//                     <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                         <Icon name="trending-up" size={16} color="#FFD700" />
//                         <Text style={styles.futureTitle}>Future Market</Text>
//                     </View>

//                     {latestTimeStamp ? (
//                         <Text style={styles.timestampText}>{latestTimeStamp}</Text>
//                     ) : null}
//                 </View>
//                 {commodityLoading ? (
//                     <ActivityIndicator size="large" color="#FFD700" />
//                 ) : commodityError ? (
//                     <Text style={styles.errorText}>{commodityError}</Text>
//                 ) : (
//                     <View style={{ flexDirection: 'row' }}>
//                         <View>
//                             <View style={[styles.fixedColumn, { borderBottomWidth: 0 }]}>
//                                 <Text style={[styles.headerTextLeft, styles.headerTextWithBorders]}>Commodity</Text>
//                             </View>
//                             {goldSilverData.map((item, index) => (

//                                 <View style={getRowStyle(styles.fixedColumn, index, goldSilverData)} key={index}>
//                                     <Text style={styles.fixedText}>
//                                         {displayNames[item.companyName.toLowerCase()] || item.companyName}
//                                     </Text>
//                                 </View>
//                             ))}
//                         </View>

//                         <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                             <View>
//                                 <View style={[styles.scrollRow, { borderBottomWidth: 0 }]}>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>Buy</Text>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>Sell</Text>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>High</Text>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>Low</Text>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>Open</Text>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>Close</Text>
//                                     <Text style={[styles.headerText, styles.headerTextWithBorders]}>Changes</Text>



//                                 </View>

//                                 {goldSilverData.map((item, index) => (
//                                     <View style={getRowStyle(styles.scrollRow, index, goldSilverData)} key={index}>

//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.bid === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.bid === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.bid?.toLocaleString()}
//                                         </Text>
//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.ask === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.ask === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.ask?.toLocaleString()}
//                                         </Text>
//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.high === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.high === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.high?.toLocaleString()}
//                                         </Text>
//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.low === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.low === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.low?.toLocaleString()}
//                                         </Text>
//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.open === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.open === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.open?.toLocaleString()}
//                                         </Text>
//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.close === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.close === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.close?.toLocaleString()}
//                                         </Text>
//                                         <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.perChg === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.perChg === 'down' && styles.highlightDown,

//                                         ]}>
//                                             {item.perChg?.toFixed(2)}%
//                                         </Text>

//                                     </View>
//                                 ))}
//                             </View>
//                         </ScrollView>
//                     </View>
//                 )}
//             </View>
//             {/* Other Market */}
//             <View style={styles.infoCard}>
//                 <View style={[styles.futureHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
//                     <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                         <Icon name="trending-up" size={16} color="#FFD700" />
//                         <Text style={styles.futureTitle}>Other Market</Text>
//                     </View>

//                     {latestTimeStamp ? (
//                         <Text style={styles.timestampText}> {latestTimeStamp}</Text>
//                     ) : null}
//                 </View>


//                 <View style={{ flexDirection: 'row' }}>
//                     <View>
//                         <View style={[styles.fixedColumn, { borderBottomWidth: 0 }]}>
//                             <Text style={[styles.headerTextLeft, styles.headerTextWithBorders]}>Commodity</Text>
//                         </View>
//                         {otherCommoditiesData.map((item, index) => (
//                             <View style={getRowStyle(styles.fixedColumn, index, otherCommoditiesData)} key={index}>
//                                 <Text style={styles.fixedText}>
//                                     {displayNames[item.companyName.toLowerCase()] || item.companyName}
//                                 </Text>
//                             </View>
//                         ))}
//                     </View>

//                     <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                         <View>
//                             <View style={[styles.scrollRow, { borderBottomWidth: 0 }]}>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>Buy</Text>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>Sell</Text>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>High</Text>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>Low</Text>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>Open</Text>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>Close</Text>
//                                 <Text style={[styles.headerText, styles.headerTextWithBorders]}>Changes</Text>


//                             </View>

//                             {otherCommoditiesData.map((item, index) => (
//                                 <View style={getRowStyle(styles.scrollRow, index, otherCommoditiesData)} key={index}>

//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.bid === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.bid === 'down' && styles.highlightDown,

//                                     ]}>

//                                         {item.bid?.toLocaleString()}
//                                     </Text>
//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.ask === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.ask === 'down' && styles.highlightDown,

//                                     ]}>
//                                         {item.ask?.toLocaleString()}
//                                     </Text>
//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.high === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.high === 'down' && styles.highlightDown,

//                                     ]}>
//                                         {item.high?.toLocaleString()}
//                                     </Text>
//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.low === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.low === 'down' && styles.highlightDown,

//                                     ]}>
//                                         {item.low?.toLocaleString()}
//                                     </Text>
//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.open === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.open === 'down' && styles.highlightDown,

//                                     ]}>
//                                         {item.open?.toLocaleString()}
//                                     </Text>
//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.close === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.close === 'down' && styles.highlightDown,

//                                     ]}>
//                                         {item.close?.toLocaleString()}
//                                     </Text>
//                                     <Text style={[styles.scrollText, highlightedCommodities[item.companyName]?.perChg === 'up' && styles.highlightUp, highlightedCommodities[item.companyName]?.perChg === 'down' && styles.highlightDown,

//                                     ]}>
//                                         {item.perChg?.toFixed(2)}%
//                                     </Text>

//                                 </View>
//                             ))}
//                         </View>
//                     </ScrollView>
//                 </View>
//             </View>

//             <View style={{ alignItems: 'center', marginVertical: 10 }}>
//                 <Text style={{ fontSize: 12, color: '#888' }}>Powered by Win Tech</Text>
//                 <TouchableOpacity onPress={() => Linking.openURL('https://dycone.com/privacy-policy/')}>
//     <Text style={{ fontSize: 12, color: '#007bff', textDecorationLine: 'underline', marginTop: 5 }}>
//       Privacy Policy
//     </Text>
//   </TouchableOpacity>
//             </View>


//             <View style={{ height: 30 }} />
//             </ZoomableView>
//         </ScrollView>
//     );
// };



// export default MarketCards;