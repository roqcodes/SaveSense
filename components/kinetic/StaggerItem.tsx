import { itemEntering, itemExiting, layoutSpring } from '@/lib/motion';
import { cssInterop } from 'nativewind';
import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

const AnimatedView = Animated.View;
cssInterop(AnimatedView, { className: 'style' });

export function StaggerItem({
  index,
  children,
  className,
  style,
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <AnimatedView
      entering={itemEntering(index)}
      exiting={itemExiting}
      layout={layoutSpring}
      className={className}
      style={style}
    >
      {children}
    </AnimatedView>
  );
}
