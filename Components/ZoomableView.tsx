import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';

type ZoomableViewProps = {
  children: React.ReactNode;
};

const ZoomableView: React.FC<ZoomableViewProps> = ({ children }) => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const newScale = savedScale.value * e.scale;
      scale.value = Math.min(Math.max(newScale, 1), 3); // clamp between 1x and 3x
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={pinchGesture}>
      <Animated.View style={[styles.zoomContainer, animatedStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

export default ZoomableView;

const styles = StyleSheet.create({
  zoomContainer: {
    flex: 1,
  },
});
