import { SaveCategory, SaveItem } from '@/types/kinetic';
import { ArrowRight, Inbox, ListFilter } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { sheetEntering } from '@/lib/motion';
import Animated from 'react-native-reanimated';
import { CategoryHeaderRight, formatCategoryMeta, KineticCenterMetaHeader } from './KineticScreenHeader';
import { headerChrome } from './kinetic-header-chrome';
import { PressableScale } from './PressableScale';
import { StaggerItem } from './StaggerItem';

const TARGET_CATEGORIES: SaveCategory[] = ['Events', 'Food', 'Travel', 'Watchlist', 'Products'];

export function GeneralView({
  items,
  onBack,
  onOpenDetail,
  onChangeCategory,
}: {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onChangeCategory: (id: string, category: SaveCategory) => void;
}) {
  const [retaggingId, setRetaggingId] = useState<string | null>(null);
  const [reverseOrder, setReverseOrder] = useState(false);

  const generalItems = useMemo(() => {
    const filtered = items.filter((i) => i.category === 'General');
    return reverseOrder ? [...filtered].reverse() : filtered;
  }, [items, reverseOrder]);

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterMetaHeader
        animateKey={`general-${generalItems.length}-${reverseOrder}`}
        onBack={onBack}
        meta={formatCategoryMeta('General', generalItems.length)}
        right={
          <CategoryHeaderRight
            categoryScope="General"
            accessory={
              <PressableScale
                scaleTo={0.92}
                onPress={() => setReverseOrder((p) => !p)}
                accessibilityLabel="Reverse order"
              >
                <View
                  style={[
                    headerChrome.iconRing,
                    reverseOrder && { backgroundColor: '#F2EFE9', borderColor: '#F2EFE9' },
                  ]}
                >
                  <ListFilter size={16} color={reverseOrder ? '#181817' : '#F2EFE9'} />
                </View>
              </PressableScale>
            }
          />
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-6 gap-5">
        <View>
          <Text className="text-2xl font-semibold text-stone leading-tight">Notes & Links</Text>
          <Text className="text-xs text-ink-muted mt-1">
            Articles, threads & uncategorized references
          </Text>
        </View>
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
            {generalItems.map((item, idx) => {
              const isRetagging = retaggingId === item.id;
              return (
                <StaggerItem
                  key={item.id}
                  index={idx}
                  className="rounded-[20px] bg-stone-card border border-stone-tint p-4 gap-3"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="font-mono text-xs px-2.5 py-1 rounded-md bg-stone text-ink-secondary">
                      {item.generalKind || 'Note'}
                      {item.readTime ? ` · ${item.readTime}` : ''}
                    </Text>
                    <Text className="font-mono text-xs text-ink-secondary">{item.relativeTime}</Text>
                  </View>
                  <Pressable onPress={() => onOpenDetail(item.id)}>
                    <Text className="text-base font-semibold text-ink leading-snug">{item.title}</Text>
                    <Text className="text-xs text-ink-secondary leading-relaxed mt-1.5">{item.summary}</Text>
                  </Pressable>
                  <View className="pt-3 border-t border-stone-tint flex-row items-center justify-between gap-3">
                    <Text className="font-mono text-xs text-ink-secondary flex-1" numberOfLines={1}>
                      {item.sourceDomain}
                    </Text>
                    <View className="flex-row items-center gap-3">
                      <Pressable onPress={() => setRetaggingId(isRetagging ? null : item.id)}>
                        <Text
                          className={`text-xs font-medium ${
                            isRetagging ? 'text-terracotta font-semibold' : 'text-ink-secondary'
                          }`}
                        >
                          {isRetagging ? 'Cancel' : 'Re-tag'}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => onOpenDetail(item.id)}
                        className="flex-row items-center gap-1 min-h-[34px]"
                      >
                        <Text className="text-xs font-semibold text-ink">Open link</Text>
                        <ArrowRight size={14} color="#181817" />
                      </Pressable>
                    </View>
                  </View>
                  {isRetagging && (
                    <View className="pt-2 border-t border-stone-tint flex-row flex-wrap items-center gap-1.5">
                      <Text className="font-mono text-[11px] text-ink-secondary mr-1">Move to:</Text>
                      {TARGET_CATEGORIES.map((cat) => (
                        <PressableScale
                          key={cat}
                          scaleTo={0.94}
                          onPress={() => {
                            setRetaggingId(null);
                            onChangeCategory(item.id, cat);
                          }}
                          className="rounded-full bg-stone border border-stone-tint px-2.5 py-1"
                        >
                          <Text className="text-xs font-medium text-ink">{cat}</Text>
                        </PressableScale>
                      ))}
                    </View>
                  )}
                </StaggerItem>
              );
            })}

            <View className="rounded-[20px] border border-dashed border-stone-tint bg-stone/60 p-7 items-center min-h-[168px] justify-center">
              <View className="w-10 h-10 rounded-xl bg-stone-card border border-stone-tint items-center justify-center">
                <Inbox size={16} color="#5E5C56" strokeWidth={1.75} />
              </View>
              <Text className="text-sm font-semibold text-ink mt-3">Everything else is auto-sorted</Text>
              <Text className="text-xs text-ink-secondary leading-relaxed text-center max-w-[260px] mt-1">
                Links that don’t fit Events, Food, Travel, Watchlist, or Products land here.
              </Text>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
      </View>
    </View>
  );
}