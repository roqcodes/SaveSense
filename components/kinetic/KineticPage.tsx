import { kineticShellStyle } from '@/lib/kinetic-theme';
import { pageEntering, pageExiting } from '@/lib/motion';
import { cssInterop } from 'nativewind';
import React from 'react';
import Animated from 'react-native-reanimated';

const AnimatedView = Animated.View;
cssInterop(AnimatedView, { className: 'style' });

export function KineticPage({ children }: { children: React.ReactNode }) {
  return (
    <AnimatedView
      entering={pageEntering}
      exiting={pageExiting}
      className="flex-1 bg-charcoal"
      style={kineticShellStyle}
    >
      {children}
    </AnimatedView>
  );
}