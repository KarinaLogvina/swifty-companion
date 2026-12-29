import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors } from '../theme';

/** A bar that fills up from empty to `percent` when it appears. */
export function ProgressBar({ percent, height = 8 }: { percent: number; height?: number }) {
  const [value] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(value, { toValue: percent, duration: 700, useNativeDriver: false }).start();
  }, [value, percent]);

  const width = value.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });

  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2 }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      <Animated.View style={[styles.bar, { width }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.track, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.primary },
});
