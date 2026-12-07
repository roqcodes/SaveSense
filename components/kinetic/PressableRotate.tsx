import { SPRING_SNAPPY } from '@/lib/motion';
import { cssInterop } from 'nativewind';
import React from 'react';
import { Pressable, type PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: 'style' });

export function PressableRotate({
  degrees = 25,
  children,
  onPress,
  ...rest
}: PressableProps & { degrees?: number; children: React.ReactNode }) {
  const rotate = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value}deg` }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      style={[style, rest.style]}
      onPress={(e) => {
        rotate.value = withSequence(
          withSpring(degrees, SPRING_SNAPPY),
          withSpring(0, SPRING_SNAPPY)
        );
        onPress?.(e);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}