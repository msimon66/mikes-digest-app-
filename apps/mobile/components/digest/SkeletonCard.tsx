import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

function SkeletonBlock({ width, height = 14 }: { width: string | number; height?: number }) {
  return (
    <View
      style={{
        width,
        height,
        borderRadius: 6,
        backgroundColor: '#E5E7EB',
        marginBottom: 8,
      }}
    />
  );
}

export function SkeletonCard() {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        opacity,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      {/* Pillar badge */}
      <SkeletonBlock width={80} height={20} />

      {/* Headline */}
      <SkeletonBlock width="90%" height={20} />
      <SkeletonBlock width="70%" height={20} />

      <View style={{ height: 8 }} />

      {/* Sources */}
      <SkeletonBlock width={120} height={12} />

      <View style={{ height: 8 }} />

      {/* Bullets */}
      <SkeletonBlock width="95%" />
      <SkeletonBlock width="85%" />
      <SkeletonBlock width="90%" />

      <View style={{ height: 8 }} />

      {/* Summary */}
      <SkeletonBlock width="100%" />
      <SkeletonBlock width="80%" />

      <View style={{ height: 8 }} />

      {/* Perspective cards */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1, height: 60, borderRadius: 12, backgroundColor: '#E5E7EB' }} />
        <View style={{ flex: 1, height: 60, borderRadius: 12, backgroundColor: '#E5E7EB' }} />
      </View>
    </Animated.View>
  );
}
