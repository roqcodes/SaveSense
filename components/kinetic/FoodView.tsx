import { SaveItem } from '@/types/kinetic';
import { Coffee, Croissant, Map as MapIcon, Navigation, Soup, Utensils } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { sheetEntering } from '@/lib/motion';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { CategoryHeaderRight, formatCategoryMeta, KineticCenterMetaHeader } from './KineticScreenHeader';
import { headerChrome } from './kinetic-header-chrome';
import { PressableScale } from './PressableScale';
import { SaveMediaThumb } from './SaveMediaThumb';
import { charcoalSegmentTrack, segmentColors } from './kinetic-segment';
import { SlidingPill, slidingPillColors, useSlidingPill } from './SlidingPill';
import { StaggerItem } from './StaggerItem';

type FoodFilter = string;

function FoodKindIcon({ kind }: { kind?: string }) {
  const props = { size: 16, color: '#5E5C56', strokeWidth: 1.75 };
  if (kind === 'ramen') return <Soup {...props} />;
  if (kind === 'bakery') return <Croissant {...props} />;
  if (kind === 'coffee') return <Coffee {...props} />;
  return <Utensils {...props} />;
}

export function FoodView({
  items,
  onBack,
  onOpenDetail,
}: {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<FoodFilter>('All');
  const [mapNotice, setMapNotice] = useState(false);
  const { register, pillStyle } = useSlidingPill(activeFilter);

  const foodItems = useMemo(() => items.filter((i) => i.category === 'Food'), [items]);
  const cities = useMemo(() => {
    return Array.from(new Set(foodItems.map((i) => i.city).filter(Boolean) as string[])).slice(0, 6);
  }, [foodItems]);
  const hasRecipes = foodItems.some((i) => i.foodKind === 'recipe' || i.tags.some((t) => t.toLowerCase().includes('recipe')));
  const filteredFood = useMemo(() => {
    if (activeFilter === 'All') return foodItems;
    if (activeFilter === 'Recipes') {
      return foodItems.filter((i) => i.foodKind === 'recipe' || i.tags.some((t) => t.toLowerCase().includes('recipe')));
    }
    return foodItems.filter((i) => i.city === activeFilter);
  }, [foodItems, activeFilter]);

  const heroFood = filteredFood.find((i) => i.imageUrl) || filteredFood[0];
  const gridItems = filteredFood.filter((i) => i.id !== heroFood?.id);

  const filters: { id: FoodFilter; label: string }[] = [
    { id: 'All', label: `All (${foodItems.length})` },
    ...cities.map((city) => ({ id: city, label: city })),
    ...(hasRecipes ? [{ id: 'Recipes', label: 'Recipes' }] : []),
  ];

  const getCityShortTag = (item: SaveItem) => {
    if (item.foodKind === 'recipe') return { text: 'Recipe', warm: false };
    const cityShort = item.city || 'Spot';
    return {
      text: `${cityShort}${item.priceTier ? ` · ${item.priceTier}` : ''}`,
      warm: Boolean(item.priceTier),
    };
  };

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterMetaHeader
        animateKey={`food-${foodItems.length}-${mapNotice}`}
        onBack={onBack}
        meta={formatCategoryMeta('Food', foodItems.length)}
        right={
          <CategoryHeaderRight
            categoryScope="Food"
            accessory={
              <PressableScale
                scaleTo={0.92}
                onPress={() => setMapNotice((p) => !p)}
                accessibilityLabel="Map notice"
              >
                <View
                  style={[
                    headerChrome.iconRing,
                    mapNotice && { backgroundColor: '#F2EFE9', borderColor: '#F2EFE9' },
                  ]}
                >
                  <MapIcon size={16} color={mapNotice ? '#181817' : '#F2EFE9'} />
                </View>
              </PressableScale>
            }
          />
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-5 gap-4">
        <Text className="text-2xl font-semibold text-stone">Spots & Recipes</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 px-5">
          <View className="relative flex-row gap-2">
            <SlidingPill color={slidingPillColors.stone} style={pillStyle} />
            {filters.map((f) => {
              const active = activeFilter === f.id;
              return (
                <PressableScale
                  key={f.id}
                  scaleTo={0.95}
                  onPress={() => setActiveFilter(f.id)}
                  onLayout={register(f.id)}
                  style={[
                    charcoalSegmentTrack.tab,
                    { flex: 0, paddingHorizontal: 14, minHeight: 36 },
                    !active && {
                      backgroundColor: segmentColors.trackBg,
                      borderWidth: 1,
                      borderColor: segmentColors.trackBorder,
                    },
                  ]}
                >
                  <Text
                    style={
                      active ? charcoalSegmentTrack.tabTextActive : charcoalSegmentTrack.tabTextInactive
                    }
                  >
                    {f.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </ScrollView>
      </View>
      </View>

      <Animated.View entering={sheetEntering} style={stoneSheetShellStyle}>
      <ScrollView
        className="flex-1 pb-28"
        style={stoneSurfaceStyle}
        contentContainerStyle={stoneScrollContentStyle}
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-[430px] w-full self-center px-5 pt-5 gap-4">
          {mapNotice && (
            <Animated.View
              entering={FadeInDown.duration(220)}
              exiting={FadeOutUp.duration(160)}
              className="rounded-[20px] bg-charcoal p-4 flex-row items-center justify-between gap-3"
            >
              <View className="flex-1">
                <Text className="text-xs font-semibold text-stone">Saved dining pins</Text>
                <Text className="font-mono text-xs text-ink-muted mt-0.5">
                  {cities.length > 0
                    ? cities
                        .map((city) => `${city} (${foodItems.filter((i) => i.city === city).length})`)
                        .join(' · ')
                    : `${foodItems.length} spots`}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  Linking.openURL(
                    heroFood?.mapsLink ||
                      `https://maps.google.com/?q=${encodeURIComponent(heroFood?.venueQuery || heroFood?.title || 'restaurants')}`
                  )
                }
                className="rounded-full bg-stone px-3.5 py-2"
              >
                <Text className="text-xs font-semibold text-ink">Open Maps</Text>
              </Pressable>
            </Animated.View>
          )}
          {filteredFood.length === 0 ? (
            <View className="rounded-[20px] bg-stone-card border border-stone-tint p-8 items-center">
              <Text className="text-sm font-semibold text-ink">No spots in this filter</Text>
            </View>
          ) : (
            <>
              {heroFood && (
                <View className="rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden">
                  <Pressable onPress={() => onOpenDetail(heroFood.id)}>
                    <View className="h-48 overflow-hidden">
                      <SaveMediaThumb
                        imageUrl={heroFood.imageUrl}
                        alt={heroFood.title}
                        title={heroFood.title}
                        category="Food"
                        sourceDomain={heroFood.sourceDomain}
                        className="w-full h-full"
                      />
                    </View>
                  </Pressable>
                  <View className="p-4 flex-row items-center justify-between">
                    <Pressable onPress={() => onOpenDetail(heroFood.id)} className="flex-1">
                      <Text className="text-lg font-semibold text-ink">{heroFood.title}</Text>
                      <Text className="text-xs text-ink-secondary mt-0.5" numberOfLines={1}>
                        {heroFood.foodFooterNote || heroFood.summary}
                      </Text>
                    </Pressable>
                    {(heroFood.mapsLink || heroFood.venueQuery) && (
                      <Pressable
                        onPress={() =>
                          Linking.openURL(
                            heroFood.mapsLink ||
                              `https://maps.google.com/?q=${encodeURIComponent(heroFood.venueQuery || heroFood.title)}`
                          )
                        }
                        className="w-10 h-10 rounded-full bg-stone border border-stone-tint items-center justify-center"
                      >
                        <Navigation size={16} color="#181817" />
                      </Pressable>
                    )}
                  </View>
                </View>
              )}
              <View className="flex-row flex-wrap gap-3.5">
                {gridItems.map((item, idx) => {
                  const tag = getCityShortTag(item);
                  return (
                    <StaggerItem key={item.id} index={idx} className="w-[47%]">
                    <PressableScale
                      scaleTo={0.98}
                      onPress={() => onOpenDetail(item.id)}
                      className="rounded-[20px] bg-stone-card border border-stone-tint p-4 min-h-[156px] justify-between"
                    >
                      <View className="gap-2">
                        <View className="flex-row justify-between items-center">
                          <Text
                            className={`font-mono text-[11px] px-2 py-0.5 rounded-md ${
                              tag.warm ? 'bg-terracotta-soft text-terracotta' : 'bg-stone text-ink-secondary'
                            }`}
                          >
                            {tag.text}
                          </Text>
                          <FoodKindIcon kind={item.foodKind} />
                        </View>
                        <Text className="text-sm font-semibold text-ink">{item.title}</Text>
                        <Text className="text-xs text-ink-secondary" numberOfLines={2}>
                          {item.summary}
                        </Text>
                      </View>
                      <Text className="font-mono text-[11px] text-ink-secondary mt-2" numberOfLines={1}>
                        {item.foodFooterNote || item.sourceDomain}
                      </Text>
                    </PressableScale>
                    </StaggerItem>
                  );
                })}
              </View>
            </>
          )}
        </View>
      </ScrollView>
      </Animated.View>
      </View>
    </View>
  );
}