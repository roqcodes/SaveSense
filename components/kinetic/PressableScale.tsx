import { SPRING_SNAPPY } from '@/lib/motion';
import { cssInterop } from 'nativewind';
import React from 'react';
import { Pressable, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: 'style' });

interface PressableScaleProps extends PressableProps {
  scaleTo?: number;
  children: React.ReactNode;
}

export function PressableScale({
  scaleTo = 0.94,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      style={[style, rest.style]}
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, SPRING_SNAPPY);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, SPRING_SNAPPY);
        onPressOut?.(e);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}