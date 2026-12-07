import { toastEntering, toastExiting } from '@/lib/motion';
import React from 'react';
import { Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function KineticToast({ message }: { message: string }) {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={toastEntering}
      exiting={toastExiting}
      className="absolute left-5 right-5 z-50 rounded-full bg-charcoal-soft/95 border border-charcoal-border px-4 py-2 items-center"
      style={{ top: insets.top + 8 }}
    >
      <Text className="text-xs font-medium text-stone text-center" numberOfLines={2}>
        {message}
      </Text>
    </Animated.View>
  );
}