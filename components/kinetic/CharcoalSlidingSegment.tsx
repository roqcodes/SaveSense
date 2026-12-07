import { KINETIC_STONE } from '@/lib/kinetic-theme';
import { SPRING_SNAPPY } from '@/lib/motion';
import React, { useEffect } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { charcoalSegmentTrack } from './kinetic-segment';

const TRACK_INSET = 4;

type Segment<T extends string> = { id: T; label: string };

/**
 * Equal-width charcoal track with a spring-animated stone (#F2EFE9) pill.
 * Uses index-based layout so the pill always moves reliably on native.
 */
export function CharcoalSlidingSegment<T extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Segment<T>[];
  value: T;
  onChange: (id: T) => void;
}) {
  const count = segments.length;
  const activeIndex = Math.max(
    0,
    segments.findIndex((s) => s.id === value)
  );

  const index = useSharedValue(activeIndex);
  const trackW = useSharedValue(0);
  const trackH = useSharedValue(0);

  useEffect(() => {
    index.value = withSpring(activeIndex, SPRING_SNAPPY);
  }, [activeIndex, index]);

  const onTrackLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    trackW.value = width;
    trackH.value = height;
  };

  const pillStyle = useAnimatedStyle(() => {
    if (count < 1 || trackW.value <= 0 || trackH.value <= 0) {
      return { opacity: 0, width: 0, height: 0 };
    }
    const innerW = trackW.value - TRACK_INSET * 2;
    const segW = innerW / count;
    const pillH = trackH.value - TRACK_INSET * 2;
    return {
      opacity: 1,
      position: 'absolute',
      zIndex: 1,
      top: TRACK_INSET,
      left: TRACK_INSET + index.value * segW,
      width: segW,
      height: pillH,
      borderRadius: pillH / 2,
      backgroundColor: KINETIC_STONE,
    };
  });

  return (
    <View
      style={charcoalSegmentTrack.track}
      onLayout={onTrackLayout}
      accessibilityRole="tablist"
    >
      <Animated.View pointerEvents="none" style={[pillStyle, styles.pill]} />
      {segments.map((seg) => {
        const active = value === seg.id;
        return (
          <Pressable
            key={seg.id}
            onPress={() => onChange(seg.id)}
            style={[charcoalSegmentTrack.tabSlot, styles.tabLayer]}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            android_ripple={{ color: 'rgba(242, 239, 233, 0.2)' }}
          >
            <View style={charcoalSegmentTrack.tab}>
              <Text
                style={
                  active
                    ? charcoalSegmentTrack.tabTextActive
                    : charcoalSegmentTrack.tabTextInactive
                }
              >
                {seg.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    elevation: 0,
  },
  tabLayer: {
    zIndex: 2,
    elevation: 2,
    backgroundColor: 'transparent',
  },
});