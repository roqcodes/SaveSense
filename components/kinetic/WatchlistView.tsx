import { SaveItem } from '@/types/kinetic';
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
import { CategoryHeaderRight, KineticCenterTitleHeader } from './KineticScreenHeader';
import { SaveMediaThumb } from './SaveMediaThumb';
import { CharcoalSlidingSegment } from './CharcoalSlidingSegment';
import { WatchlistCardFooter } from './WatchlistCardFooter';
import { WatchlistFormatPills, type WatchlistFormatFilter } from './WatchlistFormatPills';
import { StaggerItem } from './StaggerItem';

export function WatchlistView({
  items,
  onBack,
  onOpenDetail,
  onToggleWatched,
}: {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onToggleWatched: (id: string) => void;
}) {
  const [statusTab, setStatusTab] = useState<'to_watch' | 'watched'>('to_watch');
  const [formatFilter, setFormatFilter] = useState<WatchlistFormatFilter>('All');
  const watchlistItems = useMemo(
    () => items.filter((i) => i.category === 'Watchlist'),
    [items]
  );
  const toWatchCount = watchlistItems.filter((i) => !i.watched).length;
  const watchedCount = watchlistItems.filter((i) => i.watched).length;
  const filteredItems = useMemo(() => {
    return watchlistItems.filter((item) => {
      const matchesTab = statusTab === 'to_watch' ? !item.watched : Boolean(item.watched);
      if (!matchesTab) return false;
      const fmt = item.mediaFormat;
      if (formatFilter === 'Films' && fmt !== 'Film') return false;
      if (formatFilter === 'Series' && fmt !== 'Series') return false;
      if (formatFilter === 'Essays' && fmt !== 'Essay') return false;
      return true;
    });
  }, [watchlistItems, statusTab, formatFilter]);

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterTitleHeader
        animateKey={`watchlist-${watchlistItems.length}`}
        title="Watchlist"
        count={String(watchlistItems.length).padStart(2, '0')}
        onBack={onBack}
        right={<CategoryHeaderRight categoryScope="Watchlist" />}
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-5 gap-4">
        <CharcoalSlidingSegment
          value={statusTab}
          onChange={setStatusTab}
          segments={[
            { id: 'to_watch', label: `To watch (${toWatchCount})` },
            { id: 'watched', label: `Watched (${watchedCount})` },
          ]}
        />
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
            <View className="-mx-5">
              <WatchlistFormatPills value={formatFilter} onChange={setFormatFilter} />
            </View>

            {filteredItems.length === 0 ? (
              <View className="rounded-[20px] bg-stone-card border border-stone-tint p-8 items-center">
                <Text className="text-sm font-semibold text-ink">
                  {statusTab === 'to_watch'
                    ? 'Nothing waiting in this filter'
                    : 'No watched titles here'}
                </Text>
                <Text className="text-xs text-ink-secondary mt-1">
                  Try switching format filters.
                </Text>
              </View>
            ) : (
              filteredItems.map((item, idx) => {
                const hasPoster = Boolean(item.imageUrl);
                return (
                  <StaggerItem
                    key={item.id}
                    index={idx}
                    className="rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden"
                  >
                    <Pressable
                      onPress={() => onOpenDetail(item.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${item.title}`}
                      android_ripple={{ color: 'rgba(24, 24, 23, 0.06)' }}
                    >
                    {hasPoster ? (
                      <View className="p-4 flex-row gap-3.5">
                        <View className="w-24 h-32 rounded-xl overflow-hidden border border-stone-tint">
                          <SaveMediaThumb
                            imageUrl={item.imageUrl}
                            alt={item.imageAlt || item.title}
                            title={item.title}
                            category={item.category}
                            sourceDomain={item.sourceDomain}
                            className="w-full h-full"
                          />
                        </View>
                        <View className="flex-1 min-w-0 justify-between">
                          <View>
                            <View className="flex-row items-center justify-between gap-2">
                              <Text className="font-mono text-xs uppercase text-ink-secondary flex-1" numberOfLines={1}>
                                {item.mediaFormat || 'Film'} · {item.platform || item.sourceDomain}
                              </Text>
                              <Text className="font-mono text-xs text-ink-secondary">
                                {item.duration || '1h 30m'}
                              </Text>
                            </View>
                            <Text className="text-base font-semibold text-ink mt-1 leading-snug">
                              {item.title}
                            </Text>
                            <Text className="text-xs text-ink-secondary mt-1 leading-relaxed" numberOfLines={3}>
                              {item.summary}
                            </Text>
                          </View>
                          {item.tags.length > 0 && (
                            <Text className="font-mono text-xs text-ink-secondary mt-2" numberOfLines={1}>
                              {item.tags.map((t) => `#${t}`).join(' · ')}
                            </Text>
                          )}
                        </View>
                      </View>
                    ) : (
                      <View className="p-4 gap-2.5">
                        <View className="flex-row items-center justify-between gap-2">
                          <Text className="font-mono text-xs uppercase text-ink-secondary">
                            {item.mediaFormat || 'Film'} · {item.platform || item.sourceDomain}
                          </Text>
                          <Text className="font-mono text-xs text-ink-secondary">
                            {item.duration || '30m'}
                          </Text>
                        </View>
                        <Text className="text-base font-semibold text-ink">{item.title}</Text>
                        <Text className="text-xs text-ink-secondary leading-relaxed">{item.summary}</Text>
                        {item.tags.length > 0 && (
                          <Text className="font-mono text-xs text-ink-secondary">
                            {item.tags.map((t) => `#${t}`).join(' · ')}
                          </Text>
                        )}
                      </View>
                    )}
                    </Pressable>
                    <WatchlistCardFooter
                      watched={Boolean(item.watched)}
                      onOpenDetail={() => onOpenDetail(item.id)}
                      onToggleWatched={() => onToggleWatched(item.id)}
                    />
                  </StaggerItem>
                );
              })
            )}
          </View>
        </ScrollView>
      </Animated.View>
      </View>
    </View>
  );
}