import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { SaveCategory } from '@/types/kinetic';
import { ArrowLeft, Search } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HEADER_ACTION_SIZE,
  headerChrome,
  headerColors,
} from './kinetic-header-chrome';
import { PressableScale } from './PressableScale';

const contentPad = StyleSheet.create({
  phone: { maxWidth: 430, paddingHorizontal: 20 },
  tablet: { maxWidth: 840, paddingHorizontal: 32 },
  large: { maxWidth: 1024, paddingHorizontal: 32 },
});

export function headerContentStyle(width: number) {
  if (width >= 1024) return contentPad.large;
  if (width >= 768) return contentPad.tablet;
  return contentPad.phone;
}

export function HeaderSearchButton({
  label = 'Search saves',
  categoryScope,
}: {
  label?: string;
  categoryScope?: SaveCategory | null;
}) {
  const { openSearch } = useKineticShell();
  return (
    <HeaderIconButton onPress={() => openSearch(categoryScope ?? null)} label={label}>
      <Search size={16} color={headerColors.stone} strokeWidth={2} />
    </HeaderIconButton>
  );
}

/** Category screen header — optional filter/action, then search on the right */
export function CategoryHeaderRight({
  accessory,
  categoryScope,
}: {
  accessory?: React.ReactNode;
  categoryScope: SaveCategory;
}) {
  return (
    <>
      {accessory}
      <HeaderSearchButton categoryScope={categoryScope} label={`Search ${categoryScope}`} />
    </>
  );
}

export function HeaderIconButton({
  onPress,
  label,
  children,
  scaleTo = 0.92,
}: {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
  scaleTo?: number;
}) {
  return (
    <PressableScale
      scaleTo={scaleTo}
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={headerChrome.iconRing}>{children}</View>
    </PressableScale>
  );
}

export function KineticHeaderBack({ onPress, label = 'Back' }: { onPress: () => void; label?: string }) {
  return (
    <HeaderIconButton onPress={onPress} label={label}>
      <ArrowLeft size={16} color={headerColors.stone} strokeWidth={2} />
    </HeaderIconButton>
  );
}

function AnimatedCenter({ animateKey, children }: { animateKey: string; children: React.ReactNode }) {
  return (
    <View style={headerChrome.center}>
      <Animated.View
        key={animateKey}
        entering={FadeIn.duration(220)}
        exiting={FadeOut.duration(160)}
        style={{ alignItems: 'center', justifyContent: 'center', maxWidth: '100%' }}
      >
        {children}
      </Animated.View>
    </View>
  );
}

type BalancedHeaderProps = {
  animateKey: string;
  onBack?: () => void;
  backLabel?: string;
  center: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
};

/** Back | centered slot | action — equal 44px side columns */
export function KineticBalancedHeader({
  animateKey,
  onBack,
  backLabel,
  center,
  left,
  right,
}: BalancedHeaderProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const leftNode =
    left ??
    (onBack ? (
      <KineticHeaderBack onPress={onBack} label={backLabel} />
    ) : (
      <View style={headerChrome.sideLeft} />
    ));

  const rightNode = right ?? <HeaderSearchButton />;

  return (
    <View style={[headerChrome.safeBar, { paddingTop: insets.top }]} accessibilityRole="header">
      <View style={[headerChrome.inner, headerContentStyle(width)]}>
        <View style={headerChrome.row}>
          <View style={headerChrome.sideLeft}>{leftNode}</View>
          <AnimatedCenter animateKey={animateKey}>{center}</AnimatedCenter>
          <View style={headerChrome.sideActions}>{rightNode}</View>
        </View>
      </View>
    </View>
  );
}

export function KineticCenterTitleHeader({
  title,
  count,
  animateKey,
  onBack,
  right,
}: {
  title: string;
  count?: string;
  animateKey: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <KineticBalancedHeader
      animateKey={animateKey}
      onBack={onBack}
      right={right}
      center={
        <View style={headerChrome.titleRow}>
          <Text style={headerChrome.centerTitle} numberOfLines={1}>
            {title}
          </Text>
          {count ? (
            <Text style={headerChrome.centerCount} numberOfLines={1}>
              {count}
            </Text>
          ) : null}
        </View>
      }
    />
  );
}

export function KineticCenterMetaHeader({
  meta,
  animateKey,
  onBack,
  right,
}: {
  meta: string;
  animateKey: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <KineticBalancedHeader
      animateKey={animateKey}
      onBack={onBack}
      right={right}
      center={
        <Text style={headerChrome.centerMeta} numberOfLines={1}>
          {meta}
        </Text>
      }
    />
  );
}

/** Library — mono label left, action right (no back) */
export function KineticEdgeLabelHeader({
  label,
  animateKey,
  right,
}: {
  label: string;
  animateKey: string;
  right: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  return (
    <View style={[headerChrome.safeBar, { paddingTop: insets.top }]} accessibilityRole="header">
      <View style={[headerChrome.inner, headerContentStyle(width)]}>
        <View style={[headerChrome.row, { justifyContent: 'space-between' }]}>
          <Animated.View
            key={animateKey}
            entering={FadeIn.duration(220)}
            exiting={FadeOut.duration(160)}
            style={{ flex: 1, minWidth: 0, paddingRight: 12 }}
          >
            <Text style={headerChrome.edgeLabel} numberOfLines={1}>
              {label}
            </Text>
          </Animated.View>
          <View style={{ width: HEADER_ACTION_SIZE, height: HEADER_ACTION_SIZE, alignItems: 'flex-end' }}>
            {right}
          </View>
        </View>
      </View>
    </View>
  );
}

export function formatCategoryMeta(category: string, count: number) {
  return `${category.toUpperCase()} · ${String(count).padStart(2, '0')}`;
}

export function formatDetailMeta(category: string, matchScore?: number) {
  if (matchScore != null) {
    return `${category.toUpperCase()} · ${matchScore}% MATCH`;
  }
  return category.toUpperCase();
}