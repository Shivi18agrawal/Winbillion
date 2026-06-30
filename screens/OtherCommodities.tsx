import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Animated,
  Dimensions,
  DimensionValue,
} from "react-native";
import Layout from "../Components/Layout";
import ZoomableView from "../Components/ZoomableView";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { translateAsset } from "../utils/translateAsset";

type RootStackParamList = {
  OtherCommodities: undefined;
  AnotherView: undefined;
};

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "OtherCommodities"
>;

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const displayOrder = [
  "goldm",
  "silverm",
  "copper",
  "crudeoil",
  "lead",
  "zinc",
  "naturalgas",
];

const displayNames: Record<string, string> = {
  goldm: "GoldM",
  silverm: "SilverM",
  copper: "Copper",
  crudeoil: "Crude Oil",
  lead: "Lead",
  zinc: "Zinc",
  naturalgas: "Natural Gas",
};
const commodityGroups = {
  "Precious Metal": ["goldm", "silverm"],
  "Base Metal": ["copper", "lead", "zinc"],
  Energy: ["naturalgas", "crudeoil"],
};


type CommodityData = {
  companyName: string;
  bid: string;
  ask: string;
  open: string;
  close: string;
  high: string;
  low: string;
  perChg: number;
  netChg: number;
  timeStamp: string;
  datetimeStamp?: string;
  ltp: number;
  askQty: number;
  bidQty: number;
  atp: number;
  volume: number;
  oi: number;
  low52Wk: number;
  high52Wk: number;
};

type HighlightedCommodities = Record<
  string,
  Partial<Record<keyof CommodityData, "up" | "down">>
>;

const TouchableScaleRow: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 1.05,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

const OtherCommodities = () => {
  const insets = useSafeAreaInsets();
  const [commodityData, setCommodityData] = useState<CommodityData[]>([]);
  const [highlightedCommodities, setHighlightedCommodities] =
    useState<HighlightedCommodities>({});
  const [commodityLoading, setCommodityLoading] = useState(true);
  const commodityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const { t, i18n } = useTranslation();
  const getGroupedData = (keys: string[]) =>
    commodityData.filter(item =>
      keys.includes(item.companyName.toLowerCase())
    );


  const navigation = useNavigation<NavigationProp>();

  const formatNumber = (num: number) =>
    Number.isInteger(num) ? num.toString() : num.toFixed(2);

  const latestTimeStamp = commodityData.length
    ? commodityData.reduce((latest, item) => {
      if (!item.datetimeStamp) return latest;
      const currentDate = new Date(item.datetimeStamp);
      if (!latest) return currentDate;
      return currentDate > latest ? currentDate : latest;
    }, null as Date | null)
    : null;

  const formattedLatestTime = latestTimeStamp
    ? latestTimeStamp.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    : "--";

  useEffect(() => {
    const fetchCommodities = async () => {
      try {
        const res = await fetch(
          "https://api.dycone.com/api/Commodity/CommodityList?range=Near"
        );
        const newData: CommodityData[] = await res.json();

        const filtered = newData
          .filter((item) =>
            displayOrder.includes(item.companyName.toLowerCase())
          )
          .sort(
            (a, b) =>
              displayOrder.indexOf(a.companyName.toLowerCase()) -
              displayOrder.indexOf(b.companyName.toLowerCase())
          );

        setCommodityData((prev) => {
          const newHighlight: HighlightedCommodities = {};
          filtered.forEach((newItem) => {
            const old = prev.find(
              (p) => p.companyName === newItem.companyName
            );
            if (!old) return;
            (["bid", "ask", "open", "close", "high", "low"] as (
              | keyof CommodityData
            )[]).forEach((field) => {
              if (newItem[field] !== old[field]) {
                newHighlight[newItem.companyName] = {
                  ...(newHighlight[newItem.companyName] || {}),
                  [field]:
                    parseFloat(newItem[field] as any) >
                      parseFloat(old[field] as any)
                      ? "up"
                      : "down",
                };
              }
            });
          });

          if (Object.keys(newHighlight).length > 0) {
            setHighlightedCommodities(newHighlight);
            if (commodityTimeoutRef.current)
              clearTimeout(commodityTimeoutRef.current);
            commodityTimeoutRef.current = setTimeout(
              () => setHighlightedCommodities({}),
              1500
            );
          }

          return filtered;
        });
      } catch (err) {
        console.error("Commodity fetch error:", err);
      } finally {
        setCommodityLoading(false);
      }
    };

    fetchCommodities();
    const id = setInterval(fetchCommodities, 100); // reduced refresh frequency

    return () => {
      clearInterval(id);
      if (commodityTimeoutRef.current)
        clearTimeout(commodityTimeoutRef.current);
    };
  }, []);

  const getBgColor = (type?: "up" | "down", fallback = "transparent") =>
    type === "up" ? "#43A047" : type === "down" ? "#E53935" : fallback;

  const getColor = (value: number) =>
    value > 0 ? "#43A047" : value < 0 ? "#E53935" : "#FFFFFF";

  if (commodityLoading) {
    return (
      <ActivityIndicator style={styles.loader} size="large" color="#FFD700" />
    );
  }

  const getPointerPosition = (low: number, high: number, value: number): DimensionValue => {
    if (high === low) return "50%";
    const ratio = ((value - low) / (high - low)) * 100;
    return `${Math.min(Math.max(ratio, 0), 100)}%`;
  };


  return (
    <Layout>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: screenWidth * 0.1 }}
      >
        <ZoomableView>
          <View style={styles.card}>
            <View style={styles.marketHeaderRow}>
              <View style={styles.headerTitleContainer}>
                <Text style={styles.forwardHeader}>
                  🌐 Other Market
                </Text>
                <View style={styles.headerUnderlineWrapper}>
                  <View style={styles.headerUnderlineGradient} />
                </View>
              </View>
              <Text style={styles.timestampText}>
                {formattedLatestTime !== "--" ? ` ${formattedLatestTime}` : ""}
              </Text>
            </View>


            {Object.entries(commodityGroups).map(([groupTitle, keys]) => {
              const groupData = getGroupedData(keys);

              if (!groupData.length) return null;

              return (
                <View key={groupTitle} style={{ marginBottom: 6 }}>

                  {/* GROUP HEADING */}
                  <Text style={styles.groupHeader}>
                    {t(groupTitle.toLowerCase().replace(" ", "_"))}
                  </Text>

                  {/* GROUP CARDS */}
                  {groupData.map((item) => {
                    const companyKey = item.companyName.toLowerCase();
                    const highlights =
                      highlightedCommodities[item.companyName] || {};

                    return (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        key={item.companyName}
                        onPress={() =>
                          setExpandedCard(prev =>
                            prev === item.companyName ? null : item.companyName
                          )
                        }
                      >
                        <View style={styles.commodityCard}>
                          <Text style={styles.forwardHeading}>
                            {translateAsset(item.companyName)}
                          </Text>

                          <View style={styles.forwardRow}>
                            <Text
                              style={[
                                styles.forwardBuy,
                                { backgroundColor: getBgColor(highlights.bid) },
                              ]}
                            >
                              {item.bid}
                            </Text>

                            <View style={styles.percentageNetChangeContainer}>
                              <Text
                                style={[
                                  styles.forwardChangeInline,
                                  { color: getColor(item.perChg) },
                                ]}
                              >
                                {(item.perChg > 0 ? "+" : item.perChg < 0 ? "−" : "") +
                                  Math.abs(item.perChg).toFixed(2)}
                                %
                              </Text>

                              <Text
                                style={[
                                  styles.netChangeValue,
                                  { color: getColor(item.netChg) },
                                ]}
                              >
                                {(item.netChg > 0 ? "+" : item.netChg < 0 ? "−" : "") +
                                  formatNumber(Math.abs(item.netChg))}
                              </Text>
                            </View>

                            <Text
                              style={[
                                styles.forwardSell,
                                { backgroundColor: getBgColor(highlights.ask) },
                              ]}
                            >
                              {item.ask}
                            </Text>
                          </View>

                          {/* HLOC section */}
                          <View style={styles.hlocContainer}>
                            <View style={styles.hlocTopRow}>
                              <Text
                                style={[
                                  styles.hlocLabel,
                                  { backgroundColor: getBgColor(highlights.low) },
                                ]}
                              >
                                {t("low")}: {item.low}
                              </Text>
                              <Text
                                style={[
                                  styles.hlocLabel,
                                  styles.ltpCenterText,
                                  { backgroundColor: getBgColor(highlights.ltp) },
                                ]}
                              >
                                LTP: {item.ltp}
                              </Text>

                              <Text
                                style={[
                                  styles.hlocLabel,
                                  {
                                    backgroundColor: getBgColor(highlights.high),
                                    textAlign: "right",
                                  },
                                ]}
                              >
                                {t("high")}: {item.high}
                              </Text>
                            </View>

                            <View style={styles.rangeWrapper}>
                              <View style={styles.baseLine} />
                              <View
                                style={[
                                  styles.coloredSegment,
                                  {
                                    backgroundColor:
                                      item.ltp > Number(item.open)
                                        ? "#00C853"
                                        : "#D32F2F",
                                    left: getPointerPosition(
                                      Number(item.low),
                                      Number(item.high),
                                      Math.min(Number(item.open), item.ltp)
                                    ) as DimensionValue,
                                    width: `${Math.abs(
                                      ((item.ltp - Number(item.open)) /
                                        (Number(item.high) - Number(item.low))) *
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
                                      Number(item.low),
                                      Number(item.high),
                                      Number(item.open)
                                    ) as DimensionValue,
                                    backgroundColor: "#888888",
                                    borderColor: "#000",
                                  },
                                ]}
                              />
                              {/* LTP HORIZONTAL LINE */}
                              <View
                                style={[
                                  styles.ltpHorizontalLine,
                                  {
                                    left: getPointerPosition(
                                      Number(item.low),
                                      Number(item.high),
                                      Number(item.ltp)
                                    ),
                                    backgroundColor:
                                      Number(item.ltp) > Number(item.open) ? "#00C853" : "#D32F2F",
                                  },
                                ]}
                              />

                              {/* ATP pointer */}
                              <View
                                style={[
                                  styles.atpLabelContainer,
                                  {
                                    left: getPointerPosition(
                                      Number(item.low),
                                      Number(item.high),
                                      Number(item.atp)
                                    ),
                                  },
                                ]}
                              >
                                <Text style={styles.atpText}>A</Text>
                              </View>

                            </View>

                            <View style={styles.hlocBottomRow}>
                              <Text
                                style={[
                                  styles.hlocLabel,
                                  { backgroundColor: getBgColor(highlights.open) },
                                ]}
                              >
                                {t("open")}: {item.open}
                              </Text>
                              <Text
                                style={[
                                  styles.hlocLabel,
                                  {
                                    backgroundColor: getBgColor(highlights.close),
                                    textAlign: "right",
                                  },
                                ]}
                              >
                                {t("close")}: {item.close}
                              </Text>
                            </View>
                          </View>
                          {expandedCard === item.companyName && (
                            <View style={styles.expandedContainer}>

                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>Ask Qty</Text>
                                  <Text style={[styles.proValue, { color: "#4CAF50" }]}>{item.askQty}</Text>
                                </View>

                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>Bid Qty</Text>
                                  <Text style={[styles.proValue, { color: "#E53935" }]}>{item.bidQty}</Text>
                                </View>
                              </View>

                              <View style={styles.proDivider} />

                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>LTP</Text>
                                  <Text style={[styles.proValue, { color: "#4CAF50" }]}>{item.ltp}</Text>
                                </View>

                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>Volume</Text>
                                  <Text style={styles.proValue}>{item.volume}</Text>
                                </View>
                              </View>

                              <View style={styles.proDivider} />

                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>ATP</Text>
                                  <Text style={styles.proValue}>{item.atp}</Text>
                                </View>

                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>OI</Text>
                                  <Text style={styles.proValue}>{item.oi}</Text>
                                </View>
                              </View>

                              <View style={styles.proDivider} />

                              <View style={styles.proRowTwoCol}>
                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>52W Low</Text>
                                  <Text style={styles.proValue}>{item.low52Wk}</Text>
                                </View>

                                <View style={styles.cell}>
                                  <Text style={styles.proLabel}>52W High</Text>
                                  <Text style={styles.proValue}>{item.high52Wk}</Text>
                                </View>
                              </View>

                            </View>
                          )}

                        </View>

                      </TouchableOpacity>

                    );

                  })}
                </View>
              );
            })}



          </View>

        </ZoomableView>

      </ScrollView>

      <View style={styles.preciousMetalFixed}>
        <View
          style={[
            styles.moreButtonContainer,
            {
              bottom: insets.bottom ? insets.bottom : 0, // ✅ avoid overlap with nav bar
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.morePill}
            onPress={() => navigation.goBack()}
          >
            <View style={styles.triangle} />
            <Text style={styles.moreText}>{t("precious_metal")}</Text>

          </TouchableOpacity>

        </View>
      </View>
    </Layout>
  );
};

export default OtherCommodities;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0C1C3C",
    paddingHorizontal: screenWidth * 0.03,
  },
  preciousMetalFixed: {
    position: "absolute",
    bottom: 10,          // above BottomBar
    left: 0,
    right: 0,
    backgroundColor: "#0C1C3C",
    padding: 0,
    zIndex: 999,
  },

  card: {
    backgroundColor: "transparent",
    borderRadius: 0,
    padding: screenWidth * 0.02,
    marginBottom: 0,
    shadowColor: "transparent",
    elevation: 0,
  },
  marketHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  headerTitleContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
  },

  forwardHeader: {
    fontSize: screenHeight < 700 ? 16 : 20,
    color: "#FFE97F",
    fontWeight: "400",
    letterSpacing: 0.8,
    textTransform: "capitalize",
    marginBottom: screenHeight * 0.002,
    textShadowColor: "rgba(255, 215, 0, 0.4)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },


  headerUnderlineWrapper: {
    width: 80,
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 2,
  },
  headerUnderlineGradient: {
    flex: 1,
    backgroundColor: "linear-gradient(90deg, #FFD700, #FFECB3)", // this won’t render directly; RN needs workaround
  },
  timestampText: {
    fontSize: screenHeight < 700 ? 12 : 14,
    color: "#FFD700",
  },

  forwardHeading: {
    fontSize: screenHeight < 700 ? 14 : 18,
    fontWeight: "600",
    color: "#FFD700",
    flex: 1,
    textTransform: "uppercase", // ✅ Make it all caps
  },

  forwardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    paddingVertical: screenHeight * 0.001,
  },
  forwardBuy: {
    fontSize: screenHeight < 700 ? 16 : 22,
    fontWeight: "700",
    color: "#FFF",
    paddingHorizontal: 2,
    borderRadius: 6,
  },
  forwardSell: {
    fontSize: screenHeight < 700 ? 16 : 22,
    fontWeight: "700",
    color: "#FFF",
    paddingHorizontal: 2,
    borderRadius: 6,
  },

  percentageNetChangeContainer: {
    flex: 2,
    flexDirection: "column", // ✅ Force vertical alignment
    alignItems: "center", // center horizontally
    justifyContent: "center", // center vertically in the row space
    minWidth: screenWidth < 380 ? 90 : 120,
  },

  forwardChangeInline: {
    fontSize: screenHeight < 700 ? 10 : 14,
    fontWeight: "700",
    marginBottom: 2, // ✅ small gap between % and net change
  },

  netChangeValue: {
    fontSize: screenHeight < 700 ? 10 : 14,
    fontWeight: "500",
    marginTop: 1, // ✅ slight gap for readability
  },
  hlocContainer: {
    marginVertical: screenHeight * 0.002,
  },
  hlocTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: screenHeight * 0.001,
  },
  hlocBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: screenHeight * 0.001,
  },
  hlocLabel: {
    fontSize: screenHeight < 700 ? 10 : 12,
    color: "#AAA",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  homeButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 6,
    alignSelf: "center",
    marginTop: 10,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 0.4,
    borderColor: "#E6C200",
  },

  homeButtonText: {
    fontSize: 13,
    fontFamily: "Poppins-SemiBold",
    color: "#0C1C3C",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },


  rangeWrapper: {
    marginTop: 0,
    position: "relative",
    height: 20,
    justifyContent: "center",
  },
  baseLine: {
    height: 2,
    backgroundColor: "#3A3A3A",
    borderRadius: 1,
    width: "100%",
    position: "absolute",
    top: "40%",
  },
  coloredSegment: {
    position: "absolute",
    top: "40%",
    height: 2,
    borderRadius: 1,
    transform: [{ translateY: -1 }],
  },
  circlePointer: {
    position: "absolute",
    top: "45%",
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    transform: [{ translateX: -5 }],
  },
  trianglePointer: {
    position: "absolute",
    top: "40%",
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    transform: [{ translateX: -5 }, { translateY: 3 }],
  },
  commodityCard: {
    marginBottom: screenHeight * 0.005,
    paddingVertical: screenHeight * 0.003,
    paddingHorizontal: screenWidth < 400 ? 4 : 6,
    backgroundColor: "#23304F",
    borderRadius: 10,
  },
  moreButtonContainer: {
    position: "absolute",
    bottom: 20,
    left: 20, // move to bottom-left corner
    zIndex: 999,
  },
  morePill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0C1C3C", // same as your screen background            
    borderRadius: 25,           // makes it rounded
    paddingHorizontal: 15,
    paddingVertical: 10,
    shadowColor: "transparent", // no shadow
  },

  moreText: {
    color: "#FFD700", // golden text
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginLeft: 6,
  },

  moreSubText: {
    color: "#AAAAAA",
    fontSize: 11,
    fontWeight: "400",
    textTransform: "lowercase",
    marginTop: -2,
    textAlign: "center",
  },

  triangle: {
    width: 0,
    height: 0,
    marginLeft: 6,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#FFD700",
    transform: [{ rotate: "-90deg" }],
  },
  ltpHorizontalLine: {
    position: "absolute",
    width: 5,
    height: 4,
    top: 5,
    borderRadius: 0,
  },

  atpLabelContainer: {
    position: "absolute",
    top: 10,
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
    fontSize: 12,
    color: "#AAA"
  },
  expandedContainer: {
    marginTop: 8,
    padding: 14,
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
  groupHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFD700",
    marginVertical: 4,
    marginLeft: 2,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    borderLeftWidth: 3,
    borderLeftColor: "#FFD700",
    paddingLeft: 8,
  },
  ltpCenterText: {
    fontSize: screenHeight < 700 ? 10 : 12, color: "#AAA"
  },

});
