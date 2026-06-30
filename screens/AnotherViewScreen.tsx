import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  SafeAreaView,
  DimensionValue,
  Platform, StatusBar,
  Linking, Alert,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialIcons";
import FAIcon from "react-native-vector-icons/FontAwesome";
import Svg, { Path } from "react-native-svg";
import { AppState } from "react-native";
import NetInfo from "@react-native-community/netinfo";
// import KeepAwake from "react-native-keep-awake";
import { markHealthy } from "../utils/AppHealthMonitor";
import { startHealthMonitor } from "../utils/AppHealthMonitor";
import { useFocusEffect } from "@react-navigation/native";
import Ticker from "../Components/Ticker";
import { useTranslation } from "react-i18next";
import { translateAsset } from "../utils/translateAsset";
import { translateProductName } from "../utils/translateProduct";
import { translateCity } from "../utils/translateCity";
import { formatNumberByLang } from "../utils/translateNumber";
import ProductEditModal from "../Components/ProductEditModal";
const FIELDS: (keyof CommodityData)[] = [
  "bid",
  "ask",
  "open",
  "close",
  "high",
  "low",
  "netChg",
  "perChg",
];

type Product = {
  productID: number;
  productName: string;
  quality: string;
  bid: number;
  ask: number;
  bidPremium: number;
  askPremium: number;
  shopid: number;
  validity?: string;
  modifiedOn?: string;
};
type HighlightType = {
  [productID: number]: {
    bid?: "up" | "down";
    ask?: "up" | "down";
    bidPremium?: "up" | "down";
    askPremium?: "up" | "down";
  };
};

interface CommodityData {
  companyName: string;
  exchange?: string;
  bid: number;
  ask: number;
  open: number;
  close: number;
  high: number;
  low: number;
  perChg: number;
  netChg: number;
  timeStamp: string;
  ltp: number;
  expiryDate: string;
  displayName?: string;
  volume: number;
  high52Wk: number;
  low52Wk: number;
  oi: number;
  atp: number;
  askQty: number;
  bidQty: number;
}
// const insets = useSafeAreaInsets();
//Background Polling 
export function useLiveFetcher(
  fetchFn: () => Promise<void>,
  deps: any[] = [],
  onReconnect?: () => void
) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const appState = useRef(AppState.currentState);
  const isOnline = useRef(true);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;

    const startPolling = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);

      fetchFn(); // immediate

      let isFetching = false;

      intervalRef.current = setInterval(async () => {
        if (activeRef.current && isOnline.current && !isFetching) {
          isFetching = true;

          try {
            await fetchFn();
          } catch (e) {
            console.log("Polling error", e);
          } finally {
            isFetching = false;
          }
        }
      }, 100);
    };

    const stopPolling = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const appSub = AppState.addEventListener("change", (next) => {
      appState.current = next;

      if (next === "active") {
        fetchFn(); // 🔥 instant reconnect
        startPolling();
      }
    });

    const netSub = NetInfo.addEventListener((state) => {
      const online = state.isConnected === true;

      if (online && !isOnline.current) {
        isOnline.current = true;

        onReconnect?.();

        fetchFn(); // 🔥 instant fetch

        if (appState.current === "active") {
          startPolling();
        }
      } else if (!online && isOnline.current) {
        isOnline.current = false;
        stopPolling();
      }
    });

    startPolling();

    return () => {
      activeRef.current = false;
      stopPolling();
      appSub.remove();
      netSub();
    };
  }, deps);
}


const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
const { width, height } = Dimensions.get("window");
const isTablet = Math.min(width, height) >= 768;
const scale = (phone: number, tablet?: number) => {
  if (!isTablet) return phone;
  return tablet ?? Math.round(phone * 1.6);
};


const font = (phone: number, tablet?: number) => {
  if (!isTablet) return phone;
  return tablet ?? Math.round(phone * 1.5);
};
// Animation Effect 
const TouchableScaleRow: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scaleAnim, { toValue: 1.06, useNativeDriver: true }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  };


  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity activeOpacity={1} onPressIn={onPressIn} onPressOut={onPressOut}>
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

interface AnotherViewProps {
  showFavorites: boolean;
  setShowFavorites: (value: boolean) => void;
  onReconnectChange?: (isReconnecting: boolean) => void;
}
const AnotherView: React.FC<AnotherViewProps> = ({ showFavorites, setShowFavorites, onReconnectChange }) => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [products, setProducts] = useState<Product[]>([]);
  const [highlightedPrices, setHighlightedPrices] = useState<Record<number, { bid?: "up" | "down"; ask?: "up" | "down" }>>({});
  const [highlightedPremiums, setHighlightedPremiums] = useState<Record<number, { bidPremium?: "up" | "down"; askPremium?: "up" | "down" }>>({});
  const priceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const premiumTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [commodityData, setCommodityData] = useState<CommodityData[]>([]);
  const [highlightedCommodities, setHighlightedCommodities] = useState<Record<string, any>>({});
  const commodityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [lastPremiumChangeTime, setLastPremiumChangeTime] = useState<string | null>(null);
  const displayOrder = ["gold", "silver"];
  const [selectedTab, setSelectedTab] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [mobileNumber, setMobileNumber] = useState("");
  const favAnimRefs = useRef<Record<number, Animated.Value>>({});
  const [shops, setShops] = useState<{ [key: string]: { shopID: number; city: string } }>({});
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [futureData, setFutureData] = useState<CommodityData[]>([]);
  const [highlightedFuture, setHighlightedFuture] = useState<Record<string, any>>({});
  const futureTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [activeSection, setActiveSection] = useState<"forward" | "future">("forward");
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const isReconnectingRef = useRef(false);
  const [showReconnectBar, setShowReconnectBar] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
const [showModal, setShowModal] = useState(false);
const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { t, i18n } = useTranslation();

  const startReconnect = () => {
    if (!isReconnectingRef.current) {
      isReconnectingRef.current = true;
      setShowReconnectBar(true);
      if (onReconnectChange) onReconnectChange(true);
    }
  };

  const stopReconnect = () => {
    if (isReconnectingRef.current) {
      isReconnectingRef.current = false;
      setShowReconnectBar(false);
      if (onReconnectChange) onReconnectChange(false);
    }
  };
  //Save Modal 
  const handleModalSave = async (data: any) => {
  try {
    const response = await fetch(
      `https://api.dycone.com/api/Product/${data.productID}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productID: data.productID,
          bidPremium: data.bidPremium,
          askPremium: data.askPremium,
          validity: data.validity,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Update Failed");
    }

    await fetchProductData();

    setShowModal(false);
    setSelectedProduct(null);

  } catch (error) {
    console.log("Save Error:", error);
  }
};

useEffect(() => {
  const checkLoginStatus = async () => {
    const logged = await AsyncStorage.getItem("isLoggedIn");
    setIsLoggedIn(logged === "true");
  };

  checkLoginStatus();

  const interval = setInterval(checkLoginStatus, 1000);

  return () => clearInterval(interval);
}, []);

  // ✅ ALWAYS ON DISPLAY – REFRESH ON SCREEN FOCUS
  const requestIgnoreBatteryOptimizations = async () => {
    if (Platform.OS !== "android") return;

    try {
      await Linking.openSettings();
    } catch (e) {
      console.log("Battery optimization settings error", e);
    }
  };

  const hasUpcomingFuture = futureData.length > 0;



  const otherCommoditiesPreloaded = useRef(false);

  useEffect(() => {
    if (!otherCommoditiesPreloaded.current) {
      import("./OtherCommodities");
      otherCommoditiesPreloaded.current = true;
    }
  }, []);

  //Reconnect
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        startReconnect(); // 👈 reconnect start
      }
    });

    return () => sub.remove();
  }, []);

  const isVisibleBasedOnExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);

    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    return diffDays <= 8;   // show only if expiry is within next 8 days
  };

  const ensureAnim = (id: number) => {
    if (!favAnimRefs.current[id]) favAnimRefs.current[id] = new Animated.Value(1);
    return favAnimRefs.current[id];
  };


  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    AsyncStorage.getItem("favorites").then((data) => {
      if (data) setFavorites(JSON.parse(data));
    });
  }, []);

  // Function to toggle favorite
  const toggleFavorite = async (productID: number) => {
    const isFav = favorites.includes(productID);
    const updated = isFav
      ? favorites.filter(id => id !== productID)
      : [...favorites, productID];
    setFavorites(updated); // updates UI immediately
    await AsyncStorage.setItem("favorites", JSON.stringify(updated));
  };

  //Whatsapp Logic 
  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const res = await fetch(
          "https://api.dycone.com/api/Shop/GetShopsByUserId/5CB6DD27-85EF-45C9-8C9F-A86712FBEA90"
        );
        const json = await res.json();
        if (Array.isArray(json) && json[0]?.mobileNumber) {
          const clean = json[0].mobileNumber.replace(/\s+|-+/g, "");
          setMobileNumber(clean);
        }
      } catch (err) {
        console.error(err);
        Alert.alert("Error", "Could not fetch mobile number.");
      }
    };
    fetchNumber();
  }, []);

  // WhatsApp opener (supports both WA and WA Business)
  const openWhatsApp = async () => {
    if (!mobileNumber) {
      Alert.alert("Mobile number not available yet");
      return;
    }

    const waUrl = `whatsapp://send?phone=${mobileNumber}`;
    const waBizUrl = `whatsapp-business://send?phone=${mobileNumber}`;

    const canOpenWA = await Linking.canOpenURL(waUrl);
    const canOpenWABiz = await Linking.canOpenURL(waBizUrl);

    if (canOpenWA && canOpenWABiz) {
      Alert.alert("Choose App", "Which WhatsApp to use?", [
        { text: "WhatsApp", onPress: () => Linking.openURL(waUrl) },
        { text: "WhatsApp Business", onPress: () => Linking.openURL(waBizUrl) },
        { text: "Cancel", style: "cancel" },
      ]);
    } else if (canOpenWA) {
      Linking.openURL(waUrl);
    } else if (canOpenWABiz) {
      Linking.openURL(waBizUrl);
    } else {
      Alert.alert("Not Installed", "Neither WhatsApp nor Business version is installed.");
    }
  };

  const getFormattedLUT = (iso?: string | null) => {
    if (!iso) return "--";

    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return "--";

    const now = new Date();

    const isToday = dt.toDateString() === now.toDateString();

    return isToday
      ? dt.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
      : dt.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  };
  useEffect(() => {
    if (!selectedTab) return;
    if (!shops[selectedTab]) return;

    const shopID = shops[selectedTab].shopID;

    AsyncStorage.getItem(`lastPremiumChangeTime_${shopID}`).then((storedTime) => {
      if (storedTime) {
        setLastPremiumChangeTime(storedTime);
      }
    });
  }, [selectedTab, shops]);

  //Shop
  useEffect(() => {
    const loadShops = async () => {
      try {
        const res = await fetch(
          "https://api.dycone.com/api/Shop/GetShopsByUserId/5CB6DD27-85EF-45C9-8C9F-A86712FBEA90"
        );

        const list = await res.json();

        if (Array.isArray(list)) {
          // build an object keyed by city (lowercased for safety)
          const shopsByCity: { [key: string]: { shopID: number; city: string } } = {};
          list.forEach(shop => {
            if (shop.city) {
              shopsByCity[shop.city.toLowerCase()] = {
                shopID: shop.shopID,
                city: shop.city, // store the original city name (for display)
              };
            }
          });

          setShops(shopsByCity);
        }
      } catch (err) {
        console.log("SHOP FETCH ERROR", err);
      }
    };

    loadShops();
  }, []);

  useEffect(() => {
    // When shops loaded, set selectedTab to the first city found (like Jhansi or Delhi)
    const keys = Object.keys(shops);
    if (keys.length > 0 && !selectedTab) {
      setSelectedTab(keys[0]); // e.g., 'jhansi'
    }
  }, [shops]);
  useEffect(() => {
    if (!allProducts.length) {
      setProducts([]);
      return;
    }

    // ⭐ FAVORITES VIEW
    if (showFavorites) {
      setProducts(
        allProducts.filter(p => favorites.includes(p.productID))
      );
      return;
    }

    // ⭐ CITY VIEW
    if (selectedTab && shops[selectedTab]) {
      const shopID = Number(shops[selectedTab].shopID);

      setProducts(
        allProducts.filter(
          (p) => Number(p.shopid) === shopID
        )
      );
    } else {
      setProducts([]); // safety fallback
    }
  }, [allProducts, showFavorites, favorites, selectedTab, shops]);

  // Product fetch

  const fetchProductData = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.dycone.com/api/Product/GetByUserId/5CB6DD27-85EF-45C9-8C9F-A86712FBEA90/false"
      );

      const result = await res.json();
      const fullList = Array.isArray(result) ? result : [];

      // ⭐ Save full list (IMPORTANT for instant tab switching)
      setAllProducts((prev) => {
        const priceHighlight: HighlightType = {};
        const premiumHighlight: HighlightType = {};

        fullList.forEach((newItem) => {
          const prevMap = new Map(prev.map((p) => [p.productID, p]));
          const oldItem = prevMap.get(newItem.productID);
          if (!oldItem) return;

          // Highlight price
          if (newItem.bid !== oldItem.bid) {
            priceHighlight[newItem.productID] = {
              ...priceHighlight[newItem.productID],
              bid: newItem.bid > oldItem.bid ? "up" : "down",
            };
          }
          if (newItem.ask !== oldItem.ask) {
            priceHighlight[newItem.productID] = {
              ...priceHighlight[newItem.productID],
              ask: newItem.ask > oldItem.ask ? "up" : "down",
            };
          }

          // Highlight premium
          if (newItem.bidPremium !== oldItem.bidPremium) {
            premiumHighlight[newItem.productID] = {
              ...premiumHighlight[newItem.productID],
              bidPremium:
                newItem.bidPremium > oldItem.bidPremium ? "up" : "down",
            };
          }
          if (newItem.askPremium !== oldItem.askPremium) {
            premiumHighlight[newItem.productID] = {
              ...premiumHighlight[newItem.productID],
              askPremium:
                newItem.askPremium > oldItem.askPremium ? "up" : "down",
            };
          }
        });

        // Timers for highlight reset
        if (Object.keys(priceHighlight).length) {
          setHighlightedPrices(priceHighlight);
          clearTimeout(priceTimeoutRef.current!);
          priceTimeoutRef.current = setTimeout(
            () => setHighlightedPrices({}),
            1500
          );
        }

        if (Object.keys(premiumHighlight).length) {
          setHighlightedPremiums(premiumHighlight);
          clearTimeout(premiumTimeoutRef.current!);
          premiumTimeoutRef.current = setTimeout(
            () => setHighlightedPremiums({}),
            10000
          );
        }

        return fullList;
      });

      // ⭐ LUT update → works correctly because full list is used
      if (selectedTab && shops[selectedTab]) {
        const shopID = Number(shops[selectedTab].shopID);

        const filteredForShop = fullList.filter(
          (p) => Number(p.shopid) === shopID && p.modifiedOn
        );

        if (filteredForShop.length > 0) {
          const latestMod = filteredForShop
            .map((p) => new Date(p.modifiedOn!))
            .sort((a, b) => b.getTime() - a.getTime())[0];

          const iso = latestMod.toISOString();

          setLastPremiumChangeTime((prev) => {
            if (prev !== iso) {
              AsyncStorage.setItem(`lastPremiumChangeTime_${shopID}`, iso);
              return iso;
            }
            return prev;
          });
        }
      }
      stopReconnect();
      markHealthy();

    } catch (e) {
      console.log("Product fetch error", e);
    }
  }, [selectedTab, shops, showFavorites, favorites]);
  /* ---------- FETCH COMMODITIES ---------- */
  const fetchCommodities = useCallback(async () => {
    try {
      const res = await fetch("https://api.dycone.com/api/Commodity/CommodityList?range=Near");
      const newData: CommodityData[] = await res.json();

      const filtered = newData
        .filter((item) =>
          displayOrder.includes(item.companyName.toLowerCase()) &&
          item.exchange && item.exchange.toUpperCase() === "MCX"
        )
        .sort(
          (a, b) =>
            displayOrder.indexOf(a.companyName.toLowerCase()) -
            displayOrder.indexOf(b.companyName.toLowerCase())
        );

      setCommodityData((prev) => {
        const newHighlight: typeof highlightedCommodities = {};
        filtered.forEach((newItem) => {
          const old = prev.find((p) => p.companyName === newItem.companyName);
          if (!old) return;

          FIELDS.forEach((field) => {
            if (newItem[field] !== old[field]) {
              const key = newItem.companyName.toLowerCase();
              newHighlight[key] = {
                ...(newHighlight[key] || {}),
                [field]: newItem[field]! > old[field]! ? "up" : "down",
              };
            }
          });

        });

        if (Object.keys(newHighlight).length > 0) {
          setHighlightedCommodities(newHighlight);
          if (commodityTimeoutRef.current) clearTimeout(commodityTimeoutRef.current);
          commodityTimeoutRef.current = setTimeout(() => setHighlightedCommodities({}), 1500);
        }

        return filtered;
      });
      stopReconnect();
      markHealthy();

    } catch (err) {
      console.warn("Commodity fetch error", err);
    }
  }, [displayOrder]);
  //Future Market 
  const fetchFutureMarket = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.dycone.com/api/Commodity/CommodityList?range=Next"
      );
      const newData: CommodityData[] = await res.json();

      // only gold & silver + sorted
      const filtered = newData
        .filter((item) =>
          displayOrder.includes(item.companyName.toLowerCase())
          // isVisibleBasedOnExpiry(item.expiryDate)   // 👈 ADD THIS
        )
        .sort(
          (a, b) =>
            displayOrder.indexOf(a.companyName.toLowerCase()) -
            displayOrder.indexOf(b.companyName.toLowerCase())
        )
        .map((item) => ({
          ...item,
          displayName: `${item.companyName} ${getMonthAbbreviation(item.expiryDate)}`.toUpperCase(),
        }));





      setFutureData((prev) => {
        const newHighlight: any = {};

        filtered.forEach((newItem) => {
          const old = prev.find((x) => x.companyName === newItem.companyName);
          if (!old) return;

          FIELDS.forEach((field) => {
            if (newItem[field] !== old[field]) {
              const key = newItem.companyName.toLowerCase();
              newHighlight[key] = {
                ...(newHighlight[key] || {}),
                [field]: newItem[field]! > old[field]! ? "up" : "down",
              };
            }
          });

        });

        if (Object.keys(newHighlight).length > 0) {
          setHighlightedFuture(newHighlight);

          if (futureTimeoutRef.current)
            clearTimeout(futureTimeoutRef.current);

          futureTimeoutRef.current = setTimeout(
            () => setHighlightedFuture({}),
            1500
          );
        }

        return filtered;
      });
      stopReconnect();
      markHealthy();

    } catch (e) {
      console.log("Future Market fetch error:", e);
    }
  }, [displayOrder]);
  const fetchMarketData = useCallback(async () => {
    try {
      await Promise.all([
        fetchCommodities(),
        fetchFutureMarket(),
      ]);

      stopReconnect();
      markHealthy();
    } catch (e) {
      console.log("Market fetch error", e);
    }
  }, [fetchCommodities, fetchFutureMarket]);
  // 🔵 Products (tab based)
  useLiveFetcher(fetchProductData, [selectedTab], () => {
      startReconnect();
  });

  // 🟢 Market (global)
  useLiveFetcher(fetchMarketData, [], () => {
      startReconnect();
  });
  //App monitor
  useEffect(() => {
    const stop = startHealthMonitor(() => {
      startReconnect();       // your existing logic
      fetchProductData();     // retry
      fetchCommodities();
      fetchFutureMarket();
    });

    return stop;
  }, []);

  const latestTimeStamp = commodityData.reduce((latest, item) => item.timeStamp && (!latest || item.timeStamp > latest) ? item.timeStamp : latest, "");

  const formatNumber = (num: number) => {
    const formatted = num.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    });

    return formatNumberByLang(formatted);
  };

  const getPointerPosition = (low: number, high: number, ltp: number) => {
    if (high === low) return "50%";
    const ratio = ((ltp - low) / (high - low)) * 100;
    return `${Math.min(Math.max(ratio, 0), 100)}%`;
  };

  const getBgColor = (type?: "up" | "down", fallback = "transparent") => type === "up" ? "#43A047" : type === "down" ? "#E53935" : fallback;
  const visibleProducts = showFavorites
    ? allProducts.filter(p => favorites.includes(p.productID))
    : products;

  const getMonthName = (expiryDate: string) => {
    const date = new Date(expiryDate);
    const options = { month: "long" } as const;
    return date.toLocaleDateString("en-US", options); // returns "March", "November", etc.
  };
  const getMonthAbbreviation = (expiryDate: string) => {
    const date = new Date(expiryDate);
    return date.toLocaleString("en-US", { month: "short" }); // "Jan", "Feb", "Mar", etc.
  };


  return (
    <SafeAreaView style={[styles.container]}>
      <View
        style={{
          alignSelf: "center",
          width: "100%",
          maxWidth: isTablet ? 900 : "100%",
        }}
      >



        <View style={styles.innerContainer}>
          {/* HEADER */}
          <View style={styles.header}>
            <View style={{ flex: 1 }} />
          </View>
          {/* TABS */}
          <View style={[styles.tabContainer]}>
            <View style={styles.tabInnerRowLeftRight}>
              {/* ⭐ Bookmark inside tab row — BEFORE cities */}
              <View style={styles.leftSide}>
                <TouchableOpacity
                  onPress={() => {
                    const newState = !showFavorites;
                    setShowFavorites(newState);

                    if (newState === true) {
                      // ⭐ Favorites ON → City highlight reset
                      setSelectedTab(null);
                    } else {
                      // ⭐ Favorites OFF → load selected city data
                      if (selectedTab && shops[selectedTab]) {
                        const shopID = shops[selectedTab].shopID;

                        setProducts(
                          allProducts.filter(
                            (p) => Number(p.shopid) === shopID
                          )
                        );
                      }
                    }
                  }}


                  style={{ padding: 1 }}
                >
                  <Icon
                    name="bookmark"
                    size={22}
                    color={showFavorites ? "#FFD700" : "#777"}
                  />
                </TouchableOpacity>
                {/* Cities */}
                <View style={{ flexDirection: "row", alignItems: "center" }}>

                  {Object.entries(shops).map(([cityKey, { city }]) => (
                    <TouchableOpacity
                      key={cityKey}
                      onPress={() => {
                        setShowFavorites(false);   // ⭐ auto-off bookmark
                        setSelectedTab(cityKey);   // change tab
                      }}
                      pressRetentionOffset={{ top: 0, bottom: 0, left: 0, right: 0 }}
                      style={[
                        styles.tabItem,
                        !showFavorites && selectedTab === cityKey && styles.activeTabItem   // ⭐ updated
                      ]}
                    >
                      <Text
                        style={[
                          styles.tabLabel,
                          !showFavorites && selectedTab === cityKey && styles.activeTabLabel   // ⭐ updated
                        ]}
                      >
                        {translateCity(city)}
                      </Text>
                    </TouchableOpacity>

                  ))}
                </View>
              </View>
              {/* LUT time */}
              <Text style={styles.date}>LUT - {getFormattedLUT(lastPremiumChangeTime)}</Text>



            </View>
          </View>
          {/* PRODUCT CARD */}

          <View style={styles.productListFixed}>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 3 }}>
              <View
                style={[
                  styles.card,
                  {
                    flexDirection: isTablet ? "row" : "column",
                    flexWrap: isTablet ? "wrap" : "nowrap",
                  },
                ]}
              >
                {visibleProducts.map((item) => {


                  const highlight = highlightedPrices[item.productID] || {};
                  const premiumHighlight = highlightedPremiums[item.productID] || {};
                  return (
                    <TouchableScaleRow key={item.productID}>
                     
                      <View style={{ flexShrink: 1 }}>
                        <View
                          style={[
                            styles.marketRow,
                            isTablet && { width: "50%", paddingHorizontal: 8 }

                          ]}
                        >

                          <View style={styles.marketColLeft}>
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                              {/* Wishlist / Bookmark icon — left side */}
                              <TouchableOpacity
                                onPress={() => {
                                  const anim = ensureAnim(item.productID);
                                  Animated.sequence([
                                    Animated.timing(anim, { toValue: 0.85, duration: 100, useNativeDriver: true }),
                                    Animated.spring(anim, { toValue: 1, friction: 4, useNativeDriver: true })
                                  ]).start();
                                  toggleFavorite(item.productID);
                                }}
                                activeOpacity={0.9}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                accessibilityLabel={favorites.includes(item.productID) ? "Remove from wishlist" : "Add to wishlist"}
                                accessibilityRole="button"
                                style={{ marginRight: 12 }} // spacing to the text column
                              >
                                <Animated.View style={[
                                  styles.favButton,
                                  favorites.includes(item.productID) ? styles.favButtonActiveBg : styles.favButtonInactiveBg,
                                  { transform: [{ scale: ensureAnim(item.productID) || 1 }] }
                                ]}>
                                  <Icon
                                    name={favorites.includes(item.productID) ? "bookmark" : "bookmark-border"}
                                    size={18}
                                    color={favorites.includes(item.productID) ? "#FFD700" : "#BFC7D6"}
                                  />
                                </Animated.View>

                              </TouchableOpacity>

                              {/* Name + Quality grouped in a vertical column so quality appears under the name but aligned with the name (not under icon) */}
                              <View style={{ flexDirection: "column", justifyContent: "center" }}>
                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                <Text style={styles.commodity}>{translateProductName(item.productName)}</Text>
                                {isLoggedIn && (
  <TouchableOpacity
    onPress={() => {
      setSelectedProduct(item);
      setShowModal(true);
    }}
    style={{ marginLeft: 6 }}
  >
    <Icon name="edit" size={14} color="#FFD700" />
  </TouchableOpacity>
)}
  </View>
                                <Text style={styles.subText}>{item.quality}</Text>
                              </View>
                            </View>
                          </View>


                          <View style={styles.marketCol}>
                            <Text style={[styles.valueGreen, { backgroundColor: getBgColor(highlight.bid) }]}>{formatNumber(item.bid)}</Text>
                            <Text
                              style={[
                                styles.subChangeGreen,
                                {
                                  backgroundColor: getBgColor(premiumHighlight.bidPremium, "transparent"),
                                  color:
                                    premiumHighlight.bidPremium === "up"
                                      ? "#000" // black when background is green
                                      : "#AAAAAA", // default grey otherwise
                                },
                              ]}
                            >
                              {item.bidPremium}
                            </Text>

                          </View>
                          <View style={styles.marketCol}>
                            <Text style={[styles.valueGreen, { backgroundColor: getBgColor(highlight.ask) }]}>{formatNumber(item.ask)}</Text>
                            <Text
                              style={[
                                styles.subChangeGreen,
                                {
                                  backgroundColor: getBgColor(premiumHighlight.askPremium, "transparent"),
                                  color:
                                    premiumHighlight.askPremium === "up"
                                      ? "#000"
                                      : "#AAAAAA",
                                },
                              ]}
                            >
                              {item.askPremium}
                            </Text>
                          </View>
                        </View>
                      </View>
                      
                    </TouchableScaleRow>
                  );
                })}
              </View>
            </ScrollView>
          </View>

          {/* FORWARD / FUTURE MARKET CONTAINER */}
          <View style={styles.forwardWithBottom}>
            {/* Heading Row */}
            <View
              style={[
                styles.forwardHeaderRow,
                {
                  paddingHorizontal: 16,
                  marginTop: 12,
                  marginBottom: 2,
                  alignItems: "center",
                },
              ]}
            >
              <Text style={styles.forwardHeader}>
                {activeSection === "forward" ? t("forwardMarket") : t("nextContract")}
              </Text>
              {latestTimeStamp && (
                <Text style={styles.timestampText}>{latestTimeStamp}</Text>
              )}
            </View>

            {/* Near / Next Tabs (Under the heading) */}
            <View
              style={[
                styles.tabContainer,
                {
                  borderBottomColor: "rgba(255, 255, 255, 0.1)",
                  paddingHorizontal: 12,
                  marginTop: 0,
                  marginBottom: 4,
                  justifyContent: "flex-start",
                  alignItems: "center",
                },
              ]}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity
                  onPress={() => setActiveSection("forward")}
                  style={[
                    styles.tabItem,
                    activeSection === "forward" && styles.activeTabItem,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      activeSection === "forward" && styles.activeTabLabel,
                    ]}
                  >
                    Near
                  </Text>
                </TouchableOpacity>

                {hasUpcomingFuture && (
                  <TouchableOpacity
                    onPress={() => setActiveSection("future")}
                    style={[
                      styles.tabItem,
                      activeSection === "future" && styles.activeTabItem,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabLabel,
                        activeSection === "future" && styles.activeTabLabel,
                      ]}
                    >
                      Next
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Content Lists */}
            {activeSection === "forward" ? (
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 10 }}>
                <View
                  style={[
                    styles.card,
                    {
                      flexDirection: isTablet ? "row" : "column",
                      flexWrap: isTablet ? "wrap" : "nowrap",
                    },
                  ]}
                >
                  {commodityData.map((metal) => {
                    const highlight = highlightedCommodities[metal.companyName.toLowerCase()] || {};
                    return (
                      <TouchableOpacity
                        key={metal.companyName}
                        activeOpacity={0.8}
                        onPress={() =>
                          setExpandedCard(prev =>
                            prev === metal.companyName ? null : metal.companyName
                          )
                        }
                      >
                        <View style={styles.forwardMarketCard}>
                          <View style={styles.forwardRow}>
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <Text style={styles.forwardHeading}>
                                {translateAsset(metal.companyName)}
                              </Text>
                              <Text style={styles.monthSmall}>
                                {" "}
                                {getMonthAbbreviation(metal.expiryDate).toUpperCase()}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.forwardRow}>
                            <Text style={[styles.forwardBuy, { backgroundColor: getBgColor(highlight.bid), color: "#FFF" }]}>{formatNumber(metal.bid)}</Text>
                            <View style={styles.percentageNetChangeContainer}>
                              <Text style={[styles.forwardChangeInline, { color: metal.perChg > 0 ? "#43A047" : metal.perChg < 0 ? "#E53935" : "#FFF" }]}>{metal.perChg.toFixed(2)}%</Text>
                              <Text style={[styles.netChangeValue, { color: metal.netChg > 0 ? "#43A047" : metal.netChg < 0 ? "#E53935" : "#FFF" }]}>{formatNumber(metal.netChg)}</Text>
                            </View>
                            <Text style={[styles.forwardSell, { backgroundColor: getBgColor(highlight.ask), color: "#FFF" }]}>{formatNumber(metal.ask)}</Text>
                          </View>
                          <View style={styles.hlocContainer}>
                            <View style={styles.hlocTopRow}>
                              <Text style={styles.hlocLabel}>{t("low")}: {metal.low}</Text>
                              <Text
                                style={[
                                  styles.hlocLabel,
                                  styles.ltpCenterText,
                                  { backgroundColor: getBgColor(highlight.ltp) },
                                ]}
                              >
                                LTP: {metal.ltp}
                              </Text>
                              <Text style={[styles.hlocLabel, { textAlign: "right" }]}>{t("high")}: {metal.high}</Text>
                            </View>
                            <View style={styles.rangeWrapper}>
                              <View style={styles.baseLine} />
                              <View style={[styles.coloredSegment, {
                                backgroundColor: metal.ltp > metal.open ? "#00C853" : "#D32F2F",
                                left: getPointerPosition(metal.low, metal.high, Math.min(metal.open, metal.ltp)) as DimensionValue,
                                width: `${Math.abs(((metal.ltp - metal.open) / (metal.high - metal.low)) * 100)}%`,
                              }]} />
                              <View
                                style={[
                                  styles.circlePointer,
                                  {
                                    left: getPointerPosition(metal.low, metal.high, metal.open) as DimensionValue,
                                    backgroundColor: "#888888",
                                    borderColor: "#000",
                                  },
                                ]}
                              />
                              <View
                                style={[
                                  styles.ltpHorizontalLine,
                                  {
                                    left: getPointerPosition(metal.low, metal.high, metal.ltp) as DimensionValue,
                                    backgroundColor: metal.ltp > metal.open ? "#00C853" : "#D32F2F",
                                  },
                                ]}
                              />
                            </View>
                            <View style={styles.hlocBottomRow}>
                              <Text style={styles.hlocLabel}>{t("open")}: {metal.open}</Text>
                              <Text style={[styles.hlocLabel, { textAlign: "right" }]}>{t("close")}: {metal.close}</Text>
                            </View>
                          </View>
                          {expandedCard === metal.companyName && (
                            <View style={styles.expandedContainer}>
                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>Ask Qty</Text>
                                  <Text style={[styles.proValue, { color: "#4CAF50" }]}>{metal.askQty}</Text>
                                </View>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>Bid Qty</Text>
                                  <Text style={[styles.proValue, { color: "#E53935" }]}>{metal.bidQty}</Text>
                                </View>
                              </View>
                              <View style={styles.proDivider} />
                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>LTP</Text>
                                  <Text style={[styles.proValue, { color: "#4CAF50" }]}>{metal.ltp}</Text>
                                </View>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>{t("volume")}</Text>
                                  <Text style={styles.proValue}>{metal.volume}</Text>
                                </View>
                              </View>
                              <View style={styles.proDivider} />
                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>ATP</Text>
                                  <Text style={styles.proValue}>{metal.atp}</Text>
                                </View>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>OI</Text>
                                  <Text style={styles.proValue}>{metal.oi}</Text>
                                </View>
                              </View>
                              <View style={styles.proDivider} />
                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>52W Low</Text>
                                  <Text style={styles.proValue}>{metal.low52Wk}</Text>
                                </View>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>52W High</Text>
                                  <Text style={styles.proValue}>{metal.high52Wk}</Text>
                                </View>
                              </View>
                            </View>
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            ) : (
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 10 }}>
                <View
                  style={[
                    styles.card,
                    {
                      flexDirection: isTablet ? "row" : "column",
                      flexWrap: isTablet ? "wrap" : "nowrap",
                    },
                  ]}
                >
                  {futureData.map((metal) => {
                    const highlight = highlightedFuture[metal.companyName.toLowerCase()] || {};
                    return (
                      <TouchableScaleRow key={metal.companyName}>
                        <View style={styles.forwardMarketCard}>
                          <View style={styles.forwardRow}>
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <Text style={styles.forwardHeading}>
                                {metal.companyName}
                              </Text>
                              <Text style={styles.monthSmall}>
                                {" "}{getMonthAbbreviation(metal.expiryDate).toUpperCase()}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.forwardRow}>
                            <Text
                              style={[
                                styles.forwardBuy,
                                { backgroundColor: getBgColor(highlight.bid), color: "#FFF" },
                              ]}
                            >
                              {formatNumber(metal.bid)}
                            </Text>
                            <View style={styles.percentageNetChangeContainer}>
                              <Text
                                style={[
                                  styles.forwardChangeInline,
                                  {
                                    color:
                                      metal.perChg > 0
                                        ? "#43A047"
                                        : metal.perChg < 0
                                          ? "#E53935"
                                          : "#FFF",
                                  },
                                ]}
                              >
                                {metal.perChg.toFixed(2)}%
                              </Text>
                              <Text
                                style={[
                                  styles.netChangeValue,
                                  {
                                    color:
                                      metal.netChg > 0
                                        ? "#43A047"
                                        : metal.netChg < 0
                                          ? "#E53935"
                                          : "#FFF",
                                  },
                                ]}
                              >
                                {formatNumber(metal.netChg)}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.forwardSell,
                                { backgroundColor: getBgColor(highlight.ask), color: "#FFF" },
                              ]}
                            >
                              {formatNumber(metal.ask)}
                            </Text>
                          </View>
                          <View style={styles.hlocContainer}>
                            <View style={styles.hlocTopRow}>
                              <Text style={styles.hlocLabel}>Low: {metal.low}</Text>
                              <Text style={[styles.hlocLabel, { textAlign: "right" }]}>
                                High: {metal.high}
                              </Text>
                            </View>
                            <View style={styles.rangeWrapper}>
                              <View style={styles.baseLine} />
                              <View
                                style={[
                                  styles.coloredSegment,
                                  {
                                    backgroundColor:
                                      metal.ltp > metal.open ? "#00C853" : "#D32F2F",
                                    left: getPointerPosition(
                                      metal.low,
                                      metal.high,
                                      Math.min(metal.open, metal.ltp)
                                    ) as any,
                                    width: `${Math.abs(
                                      ((metal.ltp - metal.open) /
                                        (metal.high - metal.low)) *
                                      100
                                    )}%`,
                                  },
                                ]}
                              />
                              <View
                                style={[
                                  styles.circlePointer,
                                  {
                                    left: getPointerPosition(
                                      metal.low,
                                      metal.high,
                                      metal.open
                                    ) as any,
                                    backgroundColor: "#888",
                                    borderColor: "#000",
                                  },
                                ]}
                              />
                              <View
                                style={[
                                  styles.trianglePointer,
                                  {
                                    left: getPointerPosition(
                                      metal.low,
                                      metal.high,
                                      metal.ltp
                                    ) as any,
                                    borderBottomColor:
                                      metal.ltp > metal.open ? "#00C853" : "#D32F2F",
                                  },
                                ]}
                              />
                            </View>
                            <View style={styles.hlocBottomRow}>
                              <Text style={styles.hlocLabel}>Open: {metal.open}</Text>
                              <Text style={[styles.hlocLabel, { textAlign: "right" }]}>
                                Prev Close: {metal.close}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </TouchableScaleRow>
                    );
                  })}
                </View>
              </ScrollView>
            )}
          </View>


        </View>
      </View>

      {/* <View style={styles.fixedBottomBar}></View> */}
      {/* BOTTOM ROW BELOW FORWARD MARKET */}
      <View style={styles.fixedBottomBar}>
        <View style={styles.bottomWrapper}>
          {/* Left pill (WhatsApp) */}
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.whatsappPill}
            onPress={openWhatsApp}
          >
            <FAIcon name="whatsapp" size={20} color="#fff" />
            <Text style={styles.whatsappTextPill}>WhatsApp</Text>
          </TouchableOpacity>
          {/* 🔹 Diagonal Square Connector */}
          <View style={styles.svgConnector}>
            <Svg width="100%" height="100%" viewBox="0 0 48 48" preserveAspectRatio="none">
              <Path d="M48,0 L48,48 L0,0 Z" fill="#1C2A44" />
              <Path d="M0,0 L0,48 L48,48 Z" fill="#1BAA70" />
            </Svg>
          </View>
          {/* Right pill (More) */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.morePill}
            onPress={() => navigation.navigate("OtherCommodities")}
          >
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <Text style={styles.moreText}>More</Text>
              <Text style={styles.moreSubText}>Commodities</Text>
            </View>
            <View style={styles.triangle} />
          </TouchableOpacity>
        </View>
        {/* </View> */}
        <View style={{ marginTop: 3 }}>
          <Ticker />
        </View>
        <View style={styles.bottomFooter}>
          <Text style={styles.poweredText}>Powered by Win Tech</Text>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() =>
              Linking.openURL("https://dycone.com/privacy-policy/")
            }
          >
            <Text style={styles.privacyText}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </View>
      <ProductEditModal
  visible={showModal}
  product={selectedProduct}
  onClose={() => {
    setShowModal(false);
    setSelectedProduct(null);
  }}
  onSave={handleModalSave}
/>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, position: "relative", backgroundColor: "#0C1C3C", paddingHorizontal: 16, paddingTop: 6, paddingBottom: scale(60, 80) },
  innerContainer: { justifyContent: "flex-start", gap: 0 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 2, marginBottom: 1 },
  date: { fontSize: font(14, 16), fontWeight: 600, color: "#FFD700", },
  card: {
    backgroundColor: "transparent",
    borderRadius: 0,
    padding: scale(8, 16),
    marginBottom: 0,
    shadowColor: "transparent",
    elevation: 0,
  },
  marketRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: scale(4, 10), shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    width: isTablet ? "50%" : "100%",
  },
  marketColLeft: { flex: 1, marginRight: 8, },
  commodity: { fontSize: font(18, 28), fontWeight: "600", color: "#FFD700" },
  subText: { fontSize: font(12, 18), fontWeight: "600", color: "#AAAAAA", marginTop: scale(2, 4), },
  marketCol: { flex: 0.7, alignItems: "center" },
  valueGreen: {
    fontSize: font(22, 36), fontWeight: "700", color: "#FFFFFF", paddingHorizontal: 4,
    borderRadius: scale(6, 12)
  },
  subChangeGreen: { fontSize: font(11, 13), fontWeight: "600", color: "#AAAAAA", marginTop: scale(2, 4), },
  divider: { height: 1, backgroundColor: "#888888", marginVertical: screenHeight * 0.002 },
  forwardHeader: { fontSize: font(18, 30), fontWeight: "400", color: "#FFD700", marginBottom: screenHeight * 0.002 },
  forwardHeaderRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: screenHeight * 0.002 },
  timestampText: { fontSize: font(14, 16), color: "#FFD700" },
  forwardRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", paddingVertical: screenHeight * 0.001 },
  forwardHeading: { fontSize: font(20, 24), fontWeight: "600", color: "#FFD700", },
  forwardBuy: {
    fontSize: font(22, 28), fontWeight: "700", paddingHorizontal: 1, borderRadius: 6,
    color: "#FFF",
  },
  forwardSell: {
    fontSize: font(22, 28), fontWeight: "700", paddingHorizontal: 1,
    borderRadius: 6,
    color: "#FFF",
  },
  percentageNetChangeContainer: { flex: 2, alignItems: "center", justifyContent: "center", minWidth: screenWidth < 380 ? 90 : 120 },
  forwardChangeInline: { fontSize: font(14, 18), fontWeight: "500" },
  netChangeValue: { fontSize: font(14, 18), fontWeight: "500" },
  professionalButton: { backgroundColor: "#FFD700", paddingVertical: scale(10, 14), paddingHorizontal: screenWidth * 0.03, borderRadius: 16, alignSelf: "center", minWidth: 140, alignItems: "center", marginVertical: screenHeight * 0.005, marginBottom: screenHeight * 0.02, },
  buttonText: { color: "#0C1C3C", fontSize: 14, fontWeight: "600" },
  tabContainer: {
    flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#444", marginBottom: 2, marginTop: 0, justifyContent: "flex-start", paddingVertical: 2,          // ADD THIS
    paddingHorizontal: 0,
  },
  tabItem: {
    paddingHorizontal: 4,
    paddingVertical: scale(4, 8),
    minWidth: 60,
  },
  activeTabItem: { borderBottomWidth: 3, borderBottomColor: "#FFD700" },
  tabLabel: { fontSize: font(15, 18), color: "#AAAAAA", fontWeight: "500" },
  activeTabLabel: { color: "#FFD700", fontWeight: "700" },
  forwardMarketCard: { marginBottom: scale(3, 7), paddingVertical: scale(6, 12), paddingHorizontal: scale(8, 14), backgroundColor: "#23304F", borderRadius: scale(10, 16), },
  hlocContainer: { marginVertical: screenHeight * 0.002 },
  hlocTopRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: screenHeight * 0.001 },
  hlocBottomRow: { flexDirection: "row", justifyContent: "space-between", marginTop: screenHeight * 0.001 },
  hlocLabel: { fontSize: font(12, 16), color: "#AAA" },
  hlocValue: { fontSize: font(10, 16), fontWeight: "300", color: "#FFF" },
  rangeWrapper: { marginTop: 0, position: "relative", height: 20, justifyContent: "center" },
  baseLine: { height: 2, backgroundColor: "#3A3A3A", borderRadius: 1, width: "100%", position: "absolute", top: "40%" },
  coloredSegment: { position: "absolute", top: "40%", height: 2, borderRadius: 1, transform: [{ translateY: -1 }] },
  trianglePointer: { position: "absolute", top: "40%", width: 0, height: 0, borderLeftWidth: 5, borderRightWidth: 5, borderBottomWidth: 8, borderLeftColor: "transparent", borderRightColor: "transparent", transform: [{ translateX: -5 }, { translateY: 3 }] },
  circlePointer: {
    position: "absolute",
    top: "45%",
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    transform: [{ translateX: -5 }],
  },
  favButton: {
    width: 15,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 0,
  },
  favButtonActiveBg: { backgroundColor: "transparent" },
  favButtonInactiveBg: { backgroundColor: "transparent" },

  tabInnerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 6,
  },
  lutSmall: {
    fontSize: screenHeight < 700 ? 10 : 12,
    color: "#FFD700",
    marginLeft: 8,
    backgroundColor: "transparent",
  },
  tabInnerRowLeftRight: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 0,
  },
  leftSide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  /* ---------- Bottom bar & pills ---------- */
  forwardWithBottom: {
    backgroundColor: "#1C2A44",
    borderRadius: scale(16, 20),
    // marginBottom: scale(10, 16),
    marginTop: scale(6, 12),
    shadowColor: "transparent",
    elevation: 0,
    height: isTablet
      ? scale(screenHeight * 0.50, screenHeight * 0.55)
      : (screenHeight - scale(70, 90)) * 0.52,
  },
  bottomWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1C2A44",
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
    elevation: 4,
  },
  whatsappPill: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1BAA70",
    height: scale(48, 60),
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 5,
    overflow: "hidden",
  },
  connectorWrapper: {
    width: 45,
    height: 45,
    transform: [{ rotate: "45deg" }],
    overflow: "hidden",
    marginHorizontal: -22,
    zIndex: 2,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  morePill: {
    flex: 0.4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1C2A44",
    height: scale(48, 60),
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    overflow: "hidden",
  },

  whatsappTextPill: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },

  moreText: {
    color: "#FFD700",
    fontSize: screenHeight < 700 ? 14 : 18, // ✅ same as Silver font
    fontWeight: "700",
    marginRight: 8,
    textAlign: "center",
  },
  moreSubText: {
    color: "#FFD700",
    fontSize: screenHeight < 700 ? 8 : 10,
    fontWeight: "100",
    marginTop: -1, // bring it closer to "More"
    textAlign: "center",
  },

  triangle: {
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 12,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "#FFD700",
  },
  halfTriangleConnector: {
    width: 0,
    height: 0,
    borderTopWidth: 45,           // height of the triangle
    borderLeftWidth: 45,          // width of the triangle
    borderTopColor: "transparent",
    borderLeftColor: "#25D366",   // WhatsApp green
    transform: [{ rotate: "360deg" }], // makes it point right
    marginLeft: -2,               // small overlap for smooth connection
    marginRight: -2,
  },
  svgConnector: {
    width: 50,
    height: 48,
    marginHorizontal: -3,          // ✅ small overlap to hide seam
    zIndex: 1,
    overflow: "hidden",
    backgroundColor: "transparent",
    borderTopRightRadius: 3,
    borderBottomRightRadius: 8,
  },
  productListFixed: {
    minHeight: scale(screenHeight * 0.20, screenHeight * 0.32),
    maxHeight: scale(screenHeight * 0.20, screenHeight * 0.36),
    overflow: "hidden",
    marginBottom: 6,
  },
  monthSmall: {
    fontSize: font(14, 16),
    color: "#caa605ff",
    fontWeight: "600",

  },
  switchBtn: {
    paddingHorizontal: 24,
  },
  switchBtnText: {
    color: "#FFD700",
    fontSize: screenHeight < 700 ? 14 : 18,
    fontWeight: "700",
    textAlign: "center",
  },
  triangleRight: {
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 12,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "#FFD700",

  },

  triangleLeft: {
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 12,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderRightColor: "#FFD700",
  },
  expandedContainer: {
    marginTop: scale(8, 12),
    padding: scale(14, 18),
    backgroundColor: "#121C33",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2A3A59",
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  proRowTwoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginVertical: 1,
  },

  cell: {
    width: "48%",         // exactly 2 columns
    flexDirection: "row",
    justifyContent: "space-between",
  },

  proLabel: {
    color: "#FFD700",
    fontSize: 13,
    fontWeight: "500",
    // marginLeft: 2,
  },

  proValue: {
    color: "#8FA4C3",
    fontSize: 15,
    fontWeight: "700",
    marginRight: 8,
  },
  proDivider: { height: 1, backgroundColor: "#1E2A3F", marginVertical: 4, opacity: 0.6, },

  ltpHorizontalLine: {
    position: "absolute",
    width: 5,      // horizontal length
    height: 4,      // thickness
    top: 5,        // baseline ke UPAR
    borderRadius: 0,
  },


  atpLabelContainer: {
    position: "absolute",
    top: 7,      // baseline ke neeche
    alignItems: "center",
  },

  atpText: {
    fontSize: 12,
    fontWeight: "200",      // extra bold = sharp edges
    color: "#FFD54F",
    letterSpacing: -1.2,    // A ko narrow & pointy banata hai
    transform: [{ scaleY: 1.1 }], // thoda height stretch = sharper tip
    marginTop: -1,          // LTP line ke paas
  },

  atpCenterText: {
    flex: 1,
    textAlign: "center",
    fontSize: font(10, 12),
    color: "#AAA"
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
  ltpCenterBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: scale(14, 20),
    borderWidth: 1,
    borderColor: "#FFD700",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 80,
  },

  ltpCenterText: {
    fontSize: screenHeight < 700 ? 10 : 12, color: "#AAA"
  },

  fixedBottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    //  paddingBottom: insets.bottom,
    backgroundColor: "#1C2A44",
    zIndex: 100,
  },
  bottomFooter: {
    alignItems: "center",
    paddingVertical: 3,
    marginBottom: 2,
  },

  poweredText: {
    fontSize: 12,
    color: "#888",
  },

  privacyText: {
    fontSize: 12,
    color: "#FFD700",
    textDecorationLine: "underline",
    marginTop: 4,
    opacity: 0.85,
  },
});

export default AnotherView;
