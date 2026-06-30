import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated, Dimensions, Easing } from "react-native";
import LinearGradient from "react-native-linear-gradient";

const { width } = Dimensions.get("window");

const Marquee = () => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [contentWidth, setContentWidth] = useState(0);

  const messages = [
    "⚠️ कृपया किसी भी सौदे से पहले फोन कॉल द्वारा कीमत की पुष्टि करें।",
    "⚠️ Due to high market volatility, prices may change before reflecting in the app.",
  ];

  const fullText = messages.join("   |   ") + "   |   ";

  useEffect(() => {
    // जब तक contentWidth कैलकुलेट न हो जाए, तब तक एनीमेशन शुरू न करें
    if (contentWidth <= 0) return;

    const duration = contentWidth * 20; 

    const startAnimation = () => {
      translateX.setValue(0);
      Animated.timing(translateX, {
        toValue: -contentWidth,
        duration: duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => startAnimation()); // लूप के लिए रिकर्सन बेहतर काम करता है
    };

    startAnimation();

    return () => translateX.stopAnimation();
  }, [contentWidth]);

  return (
    <LinearGradient
      colors={["#0B1E3D", "#132B55", "#0B1E3D"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      <View style={styles.clip}>
        <Animated.View
          style={[
            styles.animatedContainer,
            { transform: [{ translateX }] }
          ]}
        >
          {/* Main Text Block */}
          <View
            onLayout={(e) => {
              const { width } = e.nativeEvent.layout;
              if (width > 0) setContentWidth(width);
            }}
            style={styles.row}
          >
            <Text style={styles.text}>{fullText}</Text>
          </View>

          {/* Duplicate Block for Seamless Loop */}
          <View style={styles.row}>
            <Text style={styles.text}>{fullText}</Text>
          </View>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#C9A227",
    marginHorizontal: -16,
  },
 clip: {
  overflow: "hidden",
  width: "100%",
},
  animatedContainer: {
    flexDirection: "row", // दोनों ब्लॉक्स को एक लाइन में रखने के लिए
    width: 5000, // एक बड़ी विड्थ देना जरूरी है ताकि टेक्स्ट रैप न हो
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    color: "#FFD700",
    fontSize: 12,
    fontWeight: "500",
    // यहाँ wrap होने से रोकने के लिए कुछ नहीं चाहिए क्योंकि पेरेंट की विड्थ बड़ी है
  },
});

export default Marquee;