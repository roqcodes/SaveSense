import { KINETIC_CHARCOAL, KINETIC_STONE } from '@/lib/kinetic-theme';
import { SPRING_SNAPPY } from '@/lib/motion';
import React, { useEffect, useRef } from 'react';
import { LayoutChangeEvent, LayoutRectangle, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type AnimatedStyle,
} from 'react-native-reanimated';

export function useSlidingPill(activeKey: string, remeasureKey?: string | number) {
  const layouts = useRef(new Map<string, LayoutRectangle>());
  const activeKeyRef = useRef(activeKey);
  activeKeyRef.current = activeKey;

  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const w = useSharedValue(0);
  const h = useSharedValue(0);
  const ready = useSharedValue(0);

  const apply = (layout: LayoutRectangle, animated: boolean) => {
    if (layout.width <= 0 || layout.height <= 0) return;
    if (animated && ready.value === 1) {
      x.value = withSpring(layout.x, SPRING_SNAPPY);
      y.value = withSpring(layout.y, SPRING_SNAPPY);
      w.value = withSpring(layout.width, SPRING_SNAPPY);
      h.value = withSpring(layout.height, SPRING_SNAPPY);
    } else {
      x.value = layout.x;
      y.value = layout.y;
      w.value = layout.width;
      h.value = layout.height;
      ready.value = 1;
    }
  };

  const snapActive = (animated: boolean) => {
    const layout = layouts.current.get(activeKeyRef.current);
    if (layout) apply(layout, animated);
  };

  const register = (key: string) => (event: LayoutChangeEvent) => {
    const layout = event.nativeEvent.layout;
    layouts.current.set(key, layout);
    if (key === activeKeyRef.current) {
      apply(layout, ready.value === 1);
    }
  };

  useEffect(() => {
    snapActive(true);
  }, [activeKey]);

  useEffect(() => {
    snapActive(false);
  }, [remeasureKey]);

  const pillStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    zIndex: 0,
    left: x.value,
    top: y.value,
    width: w.value,
    height: h.value,
    opacity: ready.value > 0 && w.value > 0 ? 1 : 0,
  }));

  return { register, pillStyle };
}

export function SlidingPill({
  style,
  color = KINETIC_STONE,
  borderRadius = 9999,
}: {
  style: AnimatedStyle<ViewStyle>;
  /** NativeWind does not apply on Reanimated views — set fill explicitly */
  color?: string;
  borderRadius?: number;
}) {
  return (
    <Animated.View pointerEvents="none" style={[style, { overflow: 'hidden', borderRadius }]}>
      <View
        style={[StyleSheet.absoluteFillObject, { backgroundColor: color, borderRadius }]}
      />
    </Animated.View>
  );
}

export const slidingPillColors = {
  stone: KINETIC_STONE,
  charcoal: KINETIC_CHARCOAL,
  charcoalSoft: '#242422',
} as const;

export function PillTrack({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <View className={`relative ${className ?? ''}`}>{children}</View>;
}