import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { sheetEntering, SPRING_GENTLE } from '@/lib/motion';
import { PendingLink, SaveCategory, SaveItem, UserProfile } from '@/types/kinetic';
import { ArrowRight, Sparkles } from 'lucide-react-native';
import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { KineticHomeHeader } from './KineticHomeHeader';
import { CategorySpacesGrid } from './CategorySpacesGrid';
import { PressableScale } from './PressableScale';
import { UpcomingEventStrip } from './UpcomingEventStrip';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface KineticStackHomeProps {
  profile: UserProfile;
  saves: SaveItem[];
  pendingLinks: PendingLink[];
  analyzing: boolean;
  loading?: boolean;
  error?: string | null;
  onAnalysePending: () => void;
  onOpenDetail: (id: string) => void;
  onOpenLibrary: () => void;
  onOpenCategory: (category: SaveCategory) => void;
  onOpenSearch: () => void;
  onOpenQuickSave?: () => void;
}

export function KineticStackHome({
  profile,
  saves,
  pendingLinks,
  analyzing,
  loading,
  error,
  onAnalysePending,
  onOpenLibrary,
  onOpenCategory,
  onOpenSearch,
  onOpenQuickSave,
}: KineticStackHomeProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const isTablet = width >= 768;
  const isLarge = width >= 1024;
  const isCompact = width < 380;

  const categoryCounts = useMemo(() => {
    const counts: Record<SaveCategory, number> = {
      Events: 0,
      Food: 0,
      Travel: 0,
      Watchlist: 0,
      Products: 0,
      General: 0,
    };
    for (const item of saves) counts[item.category] += 1;
    return counts;
  }, [saves]);

  const upcomingEvent = useMemo(
    () => saves.find((s) => s.isUpcomingEvent) || saves.find((s) => s.category === 'Events'),
    [saves]
  );

  const pendingCount = pendingLinks.length;
  const totalCount = saves.length + pendingCount;
  const progressRatio = totalCount > 0 ? (totalCount - pendingCount) / totalCount : 1;
  const dashOffset = analyzing ? 0 : Math.round(289 * (1 - progressRatio));
  const dashAnim = useSharedValue(dashOffset);
  const sparkleSpin = useSharedValue(0);

  useEffect(() => {
    dashAnim.value = withSpring(dashOffset, SPRING_GENTLE);
  }, [dashOffset, dashAnim]);

  useEffect(() => {
    if (analyzing) {
      sparkleSpin.value = withRepeat(
        withTiming(360, { duration: 1100, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      sparkleSpin.value = withTiming(0, { duration: 200 });
    }
  }, [analyzing, sparkleSpin]);

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkleSpin.value}deg` }],
  }));

  const circleProps = useAnimatedProps(() => ({
    strokeDashoffset: dashAnim.value,
  }));

  const firstName = profile.name.split(' ')[0] || 'there';
  const stagePaddingClass = isTablet ? 'max-w-5xl px-8' : 'max-w-[430px] px-5';

  // Responsive column width calculation for Categories grid
  const horizontalPadding = isTablet ? 32 : isCompact ? 16 : 20;
  const maxContentWidth = isLarge ? 1024 : isTablet ? 840 : 430;
  const effectiveWidth = Math.min(width, maxContentWidth) - horizontalPadding * 2;

  const categoryCols = isLarge ? 3 : 2;
  const categoryGap = 14;
  const categoryCardWidth = Math.floor(
    (effectiveWidth - categoryGap * (categoryCols - 1)) / categoryCols
  );

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticHomeHeader
        profile={profile}
        isTablet={isTablet}
        contentClassName={stagePaddingClass}
        onOpenSearch={onOpenSearch}
        onOpenLibrary={onOpenLibrary}
        onOpenQuickSave={onOpenQuickSave}
      />
      <View className="flex-1 min-h-0">
        {/* Upper Charcoal Stage: Radial Dial */}
        <View className="bg-charcoal w-full shrink-0">
        <View
          className={`w-full self-center ${stagePaddingClass} ${isTablet ? 'pt-5 pb-7 gap-6' : 'pt-4 pb-6 gap-5'}`}
        >
          {/* Tactile Radial Dial + Greeting + Stats */}
          <View className="flex-row items-center justify-between gap-4 md:gap-8 py-1">
            <View className="flex-row items-center gap-4 sm:gap-6 flex-1 min-w-0">
              {/* Radial Dial */}
              <View className="relative w-28 h-28 shrink-0 items-center justify-center">
                <Svg width={112} height={112} style={{ transform: [{ rotate: '-90deg' }] }}>
                  <Circle
                    cx="56"
                    cy="56"
                    r="46"
                    fill="none"
                    stroke="#32322F"
                    strokeWidth="4"
                    strokeDasharray="3 5"
                  />
                  <AnimatedCircle
                    cx="56"
                    cy="56"
                    r="46"
                    fill="none"
                    stroke="#F2EFE9"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="289"
                    animatedProps={circleProps}
                  />
                </Svg>
                <View className="absolute inset-0 items-center justify-center text-center">
                  <Text className="text-2xl font-semibold text-stone tabular-nums leading-none">
                    {String(pendingCount).padStart(2, '0')}
                  </Text>
                  <Text className="font-mono text-xs text-ink-muted mt-1">pending</Text>
                </View>
              </View>

              {/* Greeting & Action */}
              <View className="flex-1 flex-col items-start gap-2.5 min-w-0">
                <View>
                  <Text className="text-lg sm:text-xl md:text-2xl font-semibold text-stone leading-snug">
                    Morning, {firstName}
                  </Text>
                  <Text className="text-sm text-ink-muted mt-0.5">
                    {analyzing
                      ? 'Sorting links into your curated stack…'
                      : pendingCount > 0
                      ? `${pendingCount} new ${pendingCount === 1 ? 'link' : 'links'} ready to sort into your stack.`
                      : `All ${saves.length} saves organized and searchable.`}
                  </Text>
                </View>

                <PressableScale
                  scaleTo={pendingCount > 0 && !analyzing ? 0.94 : 1}
                  onPress={onAnalysePending}
                  disabled={pendingCount === 0 || analyzing}
                  className={`self-start flex-row items-center gap-2 rounded-full px-4 min-h-[40px] ${
                    pendingCount > 0 || analyzing
                      ? 'bg-stone'
                      : 'bg-charcoal-soft border border-charcoal-border'
                  }`}
                >
                  <Animated.View style={sparkleStyle}>
                    <Sparkles
                      size={14}
                      color={pendingCount > 0 || analyzing ? '#181817' : '#A6A49E'}
                      strokeWidth={2}
                    />
                  </Animated.View>
                  <Text
                    className={`text-xs font-semibold ${
                      pendingCount > 0 || analyzing ? 'text-ink' : 'text-ink-muted'
                    }`}
                  >
                    {analyzing
                      ? 'Sorting…'
                      : pendingCount > 0
                      ? `Analyse ${pendingCount}`
                      : 'All sorted'}
                  </Text>
                </PressableScale>
              </View>
            </View>

            {/* Desktop / Tablet Quick Stats Strip */}
            {isTablet && (
              <View className="flex-row divide-x divide-charcoal-border rounded-[20px] bg-charcoal-soft border border-charcoal-border py-4 px-2 w-[340px] text-center shrink-0">
                <View className="flex-1 px-3 items-center">
                  <Text className="text-xl font-semibold text-stone tabular-nums">
                    {saves.length}
                  </Text>
                  <Text className="font-mono text-[11px] text-ink-muted uppercase mt-0.5">
                    Analyzed
                  </Text>
                </View>
                <View className="flex-1 px-3 items-center">
                  <Text className="text-xl font-semibold text-stone tabular-nums">
                    {String(pendingCount).padStart(2, '0')}
                  </Text>
                  <Text className="font-mono text-[11px] text-ink-muted uppercase mt-0.5">
                    Pending
                  </Text>
                </View>
                <View className="flex-1 px-3 items-center">
                  <Text className="text-xl font-semibold text-stone tabular-nums">{totalCount}</Text>
                  <Text className="font-mono text-[11px] text-ink-muted uppercase mt-0.5">Total</Text>
                </View>
              </View>
            )}
          </View>
        </View>
        </View>

        {error ? (
          <Text className="text-xs text-terracotta px-5 pb-2 text-center">{error}</Text>
        ) : null}
        {loading ? (
          <View className="px-5 pb-4 items-center">
            <ActivityIndicator color="#F2EFE9" />
          </View>
        ) : null}

        {/* Lower Warm Stone Sheet — flex-1 so stone reaches the bottom */}
        <Animated.View entering={sheetEntering} style={stoneSheetShellStyle}>
          <ScrollView
            className="flex-1"
            style={stoneSurfaceStyle}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              ...stoneScrollContentStyle,
              paddingBottom: Math.max(insets.bottom + 88, 120),
            }}
          >
            <View
              className={`w-full self-center ${isTablet ? 'max-w-5xl px-8 pt-8' : 'max-w-[430px] px-5 pt-6'}`}
            >
              <View className="flex-col gap-6">
                {upcomingEvent ? (
                  <UpcomingEventStrip
                    item={upcomingEvent}
                    onPress={() => onOpenCategory('Events')}
                  />
                ) : null}

                <CategorySpacesGrid
                  categoryCounts={categoryCounts}
                  onOpenCategory={onOpenCategory}
                  cardWidth={categoryCardWidth}
                />
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </View>
  );
}
