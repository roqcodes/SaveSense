import { SaveItem } from '@/types/kinetic';
import { ArrowUpRight, Compass } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { sheetEntering } from '@/lib/motion';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { CategoryHeaderRight, formatCategoryMeta, KineticCenterMetaHeader } from './KineticScreenHeader';
import { headerChrome } from './kinetic-header-chrome';
import { PressableRotate } from './PressableRotate';
import { PressableScale } from './PressableScale';
import { SaveMediaThumb } from './SaveMediaThumb';
import { charcoalSegmentTrack } from './kinetic-segment';
import { SlidingPill, slidingPillColors, useSlidingPill } from './SlidingPill';
import { StaggerItem } from './StaggerItem';

export function TravelView({
  items,
  onBack,
  onOpenDetail,
}: {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
}) {
  const travelItems = useMemo(() => items.filter((i) => i.category === 'Travel'), [items]);
  const destinations = useMemo(() => {
    const unique = Array.from(
      new Set(travelItems.map((item) => item.destination || item.city).filter(Boolean) as string[])
    );
    return unique.slice(0, 8);
  }, [travelItems]);

  const [destination, setDestination] = useState<string | 'all'>('all');
  const destPill = useSlidingPill(destination);

  const destinationItems = useMemo(() => {
    if (destination === 'all') return travelItems;
    return travelItems.filter((i) => (i.destination || i.city) === destination);
  }, [travelItems, destination]);

  const featuredStay = destinationItems.find((i) => i.imageUrl) || destinationItems[0];
  const extraGuides = destinationItems.filter((i) => i.id !== featuredStay?.id);

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterMetaHeader
        animateKey={`travel-${travelItems.length}-${destination}`}
        onBack={onBack}
        meta={formatCategoryMeta('Travel', travelItems.length)}
        right={
          <CategoryHeaderRight
            categoryScope="Travel"
            accessory={
              <PressableRotate degrees={25} onPress={() => setDestination('all')}>
                <View
                  style={[
                    headerChrome.iconRing,
                    destination === 'all' && { backgroundColor: '#F2EFE9', borderColor: '#F2EFE9' },
                  ]}
                >
                  <Compass
                    size={16}
                    color={destination === 'all' ? '#181817' : '#F2EFE9'}
                    strokeWidth={2}
                  />
                </View>
              </PressableRotate>
            }
          />
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-6 gap-5">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1 min-w-0">
            <Text className="text-2xl font-semibold text-stone leading-tight">Stays & Guides</Text>
            <Text className="text-xs text-ink-muted mt-1">
              {destinations.length} {destinations.length === 1 ? 'destination' : 'destinations'} · {travelItems.length}{' '}
              saved
            </Text>
          </View>
        </View>
        {destinations.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 px-5">
            <View style={[charcoalSegmentTrack.track, { alignSelf: 'flex-start' }]}>
              <SlidingPill color={slidingPillColors.stone} style={destPill.pillStyle} />
              <Pressable
                onPress={() => setDestination('all')}
                onLayout={destPill.register('all')}
                style={[charcoalSegmentTrack.tab, { flex: 0, paddingHorizontal: 14, minHeight: 34 }]}
              >
                <Text
                  style={
                    destination === 'all'
                      ? charcoalSegmentTrack.tabTextActive
                      : charcoalSegmentTrack.tabTextInactive
                  }
                >
                  All
                </Text>
              </Pressable>
              {destinations.map((dest) => (
                <Pressable
                  key={dest}
                  onPress={() => setDestination(dest)}
                  onLayout={destPill.register(dest)}
                  style={[charcoalSegmentTrack.tab, { flex: 0, paddingHorizontal: 14, minHeight: 34 }]}
                >
                  <Text
                    style={
                      destination === dest
                        ? charcoalSegmentTrack.tabTextActive
                        : charcoalSegmentTrack.tabTextInactive
                    }
                  >
                    {dest}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        )}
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
            {travelItems.length === 0 ? (
              <View className="rounded-[20px] bg-stone-card border border-stone-tint p-8 items-center">
                <Text className="text-sm font-semibold text-ink">No travel saves yet</Text>
                <Text className="text-xs text-ink-secondary mt-1 text-center">
                  Paste a hotel, guide, or itinerary link to fill this space.
                </Text>
              </View>
            ) : (
              <>
                {featuredStay && (
                  <Pressable
                    onPress={() => onOpenDetail(featuredStay.id)}
                    className="rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden"
                  >
                    <View className="h-56 overflow-hidden">
                      <SaveMediaThumb
                        imageUrl={featuredStay.imageUrl}
                        alt={featuredStay.imageAlt || featuredStay.title}
                        title={featuredStay.title}
                        category="Travel"
                        sourceDomain={featuredStay.sourceDomain}
                        className="w-full h-full"
                      />
                    </View>
                    <View className="p-4 gap-2">
                      <View className="flex-row items-center justify-between gap-2">
                        <Text className="font-mono text-xs text-ink-secondary flex-1" numberOfLines={1}>
                          {featuredStay.stayNeighborhood || featuredStay.destination || featuredStay.city || 'Stay'}
                        </Text>
                        <Text className="font-mono text-xs text-ink-secondary">
                          Stay · {featuredStay.sourceDomain}
                        </Text>
                      </View>
                      <Text className="text-lg font-semibold text-ink leading-snug">{featuredStay.title}</Text>
                      <Text className="text-xs text-ink-secondary leading-relaxed">{featuredStay.summary}</Text>
                    </View>
                  </Pressable>
                )}

                {extraGuides.length > 0 && (
                  <View className="gap-2.5">
                    <Text className="font-mono text-xs uppercase tracking-wider text-ink-secondary px-1">
                      Saved guides
                    </Text>
                    {extraGuides.map((guide, idx) => (
                      <StaggerItem key={guide.id} index={idx}>
                        <PressableScale
                          scaleTo={0.99}
                          onPress={() => onOpenDetail(guide.id)}
                          className="rounded-[18px] bg-stone-card border border-stone-tint p-3.5 flex-row items-center justify-between gap-3"
                        >
                          <View className="flex-1 min-w-0">
                            <Text className="font-mono text-[11px] text-ink-secondary" numberOfLines={1}>
                              {guide.stayNeighborhood || guide.destination || guide.sourceDomain}
                            </Text>
                            <Text className="text-sm font-semibold text-ink mt-0.5" numberOfLines={1}>
                              {guide.title}
                            </Text>
                          </View>
                          <ArrowUpRight size={16} color="#5E5C56" />
                        </PressableScale>
                      </StaggerItem>
                    ))}
                  </View>
                )}
              </>
            )}
          </View>
        </ScrollView>
      </Animated.View>
      </View>
    </View>
  );
}
