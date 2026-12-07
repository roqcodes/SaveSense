import React from 'react';
import { Text, View } from 'react-native';
import { KINETIC_STONE, stoneSheetShellStyle } from '@/lib/kinetic-theme';
import { sheetEntering } from '@/lib/motion';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KineticHeaderBack } from './KineticScreenHeader';

/** @deprecated Use `KineticHeaderBack` from `KineticScreenHeader` */
export function KineticBackButton({
  onPress,
  label = 'Back to Stack',
}: {
  onPress: () => void;
  label?: string;
}) {
  return <KineticHeaderBack onPress={onPress} label={label} />;
}

export function KineticHeaderMeta({ label }: { label: string }) {
  return (
    <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted">{label}</Text>
  );
}

export function KineticStoneSheet({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Animated.View
      entering={sheetEntering}
      className={`pb-28 ${className}`}
      style={stoneSheetShellStyle}
    >
      <View className="max-w-[430px] w-full self-center px-5 pt-6">{children}</View>
    </Animated.View>
  );
}

export function KineticScreen({
  children,
  header,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-stone" style={{ paddingTop: insets.top, backgroundColor: KINETIC_STONE }}>
      <View className="max-w-[430px] w-full self-center px-5">{header}</View>
      {children}
    </View>
  );
}