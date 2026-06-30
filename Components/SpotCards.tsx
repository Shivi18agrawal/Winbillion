import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
import FAIcon from 'react-native-vector-icons/FontAwesome';
import { useLiveFetcher } from '../screens/AnotherViewScreen';
const { width } = Dimensions.get('window');
// Use 380 as the standard base width (approx iPhone 12/13/14)
const scale = (size: number) => Math.round((width / 380) * size);

interface Commodity {
  companyName: string;
  ask: number;
  exchange: string;
  high?: number;
  low?: number;
}

const SpotCards = () => {
  const [data, setData] = useState<Commodity[]>([]);
  const [loading, setLoading] = useState(true);
  const [highlightedPrices, setHighlightedPrices] = useState<Record<string, "up" | "down">>({});
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchSpotData = useCallback(async () => {
    try {
      const response = await fetch('https://api.dycone.com/api/Commodity/CommodityList?range=spot&exchange=FOREX');
      const json = await response.json();

      if (Array.isArray(json)) {
        // Filter where exchange is 'forex' (case-insensitive)
        const filtered = json.filter(item =>
          item.exchange && item.exchange.toLowerCase() === 'forex'
        );

        setData((prev) => {
          const newHigh: Record<string, "up" | "down"> = {};

          filtered.forEach(newItem => {
            const old = prev.find(p => p.companyName === newItem.companyName);
            if (old && old.ask !== newItem.ask) {
              newHigh[newItem.companyName] = newItem.ask > old.ask ? "up" : "down";
            }
          });

          if (Object.keys(newHigh).length > 0) {
            setHighlightedPrices(newHigh);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
              setHighlightedPrices({});
            }, 1000);
          }

          return filtered;
        });
      }
    } catch (error) {
      console.error('Error fetching SpotCards data:', error);
    } finally {
      if (loading) setLoading(false);
    }
  }, [loading]);

  useLiveFetcher(fetchSpotData, [fetchSpotData]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="small" color="#D4AF37" />
      </View>
    );
  }

  if (data.length === 0) {
    return null;
  }

  const getBgColor = (type?: "up" | "down", fallback = "transparent") => {
    return type === "up" ? "#43A047" : type === "down" ? "#E53935" : fallback;
  };

  const getCommodityIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('gold')) return { name: 'circle', color: '#D4AF37' }; // Gold
    if (lower.includes('silver')) return { name: 'circle', color: '#C0C0C0' }; // Silver
    if (lower.includes('copper')) return { name: 'circle', color: '#B87333' }; // Copper
    if (lower.includes('crude') || lower.includes('oil')) return { name: 'tint', color: '#E59866' }; // Lighter Brown for visibility
    return { name: 'circle', color: '#FFFFFF' };
  };

  return (
    <View style={styles.container}>
      {data.map((item, index) => {
        const highlight = highlightedPrices[item.companyName];
        const iconInfo = getCommodityIcon(item.companyName);

        return (
          <View key={index} style={styles.card}>
            <View style={styles.titleWrapper}>
              <FAIcon name={iconInfo.name} size={scale(12)} color={iconInfo.color} style={{ marginRight: scale(4) }} />
              <Text 
                style={[styles.heading, { color: iconInfo.color }]} 
                numberOfLines={1} 
                adjustsFontSizeToFit
              >
                {item.companyName}
              </Text>
            </View>

            {/* Value wrapper for highlighted background */}
            <View style={[styles.valueContainer, { backgroundColor: getBgColor(highlight) }]}>
              <Text style={[styles.value, highlight ? { color: "#FFF" } : {}]}>
                 {Number.isInteger(item.ask) ? item.ask.toFixed(2) : item.ask}
              </Text>
            </View>

            {/* High/Low */}
            {(item.high !== undefined && item.low !== undefined) && (
              <View style={styles.highLowWrapper}>
                <Text style={styles.highLowText} numberOfLines={1}>
                  {item.high} | {item.low}
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: scale(5),
    paddingVertical: scale(5),
    backgroundColor: '#000',
  },
  card: {
    flex: 1,
    backgroundColor: '#1C253B',
    borderRadius: 8,
    padding: scale(6),
    marginHorizontal: scale(4),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2D3748',
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(4),
  },
  heading: {
    fontSize: scale(14),
    fontWeight: '700',
    textTransform: 'capitalize',
    textAlign: 'center',
    flexShrink: 1,
  },
  valueContainer: {
    paddingHorizontal: scale(3),
    paddingVertical: scale(2),
    borderRadius: 4,
    minHeight: scale(15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    color: '#FFF',
    fontSize: scale(18),
    fontWeight: '500',
    textAlign: 'center',
  },
  highLowWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: scale(2),
  },
  highLowText: {
    color: '#DDD',
    fontSize: scale(13),
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default SpotCards;
