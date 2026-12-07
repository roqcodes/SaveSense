import { shareEventIcs } from '@/lib/calendar';
import { SaveItem } from '@/types/kinetic';
import { Calendar, Check } from 'lucide-react-native';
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
import { PressableScale } from './PressableScale';
import { SaveMediaThumb } from './SaveMediaThumb';
import { StaggerItem } from './StaggerItem';

interface EventsViewProps {
  items: SaveItem[];
  onBack: () => void;
  onOpenDetail: (id: string) => void;
  onToggleCalendar: (id: string) => void;
}

export function EventsView({
  items,
  onBack,
  onOpenDetail,
  onToggleCalendar,
}: EventsViewProps) {
  const [onlyAdded, setOnlyAdded] = useState(false);

  const eventItems = useMemo(() => {
    const allEvents = items.filter((item) => item.category === 'Events');
    if (onlyAdded) return allEvents.filter((item) => item.calendarAdded);
    return allEvents;
  }, [items, onlyAdded]);

  const totalEventsCount = items.filter((item) => item.category === 'Events').length;
  const heroEvent = eventItems[0];
  const restEvents = eventItems.slice(1);

  const handleToggleAndDownload = (eventItem: SaveItem) => {
    if (!eventItem.calendarAdded) {
      void shareEventIcs(eventItem);
    }
    onToggleCalendar(eventItem.id);
  };

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterMetaHeader
        animateKey={`events-${totalEventsCount}-${onlyAdded}`}
        onBack={onBack}
        meta={formatCategoryMeta('Events', totalEventsCount)}
        right={
          <CategoryHeaderRight
            categoryScope="Events"
            accessory={
              <PressableScale
                scaleTo={0.92}
                onPress={() => setOnlyAdded((p) => !p)}
                accessibilityLabel="Filter calendar events"
              >
                <View
                  style={[
                    headerChrome.iconRing,
                    onlyAdded && { backgroundColor: '#9A2F10', borderColor: '#9A2F10' },
                  ]}
                >
                  <Calendar size={16} color="#F2EFE9" strokeWidth={2} />
                </View>
              </PressableScale>
            }
          />
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-6 gap-5">
        <View className="gap-2">
          <View className="self-start rounded-full bg-terracotta px-3 py-1">
            <Text className="text-xs font-medium text-stone">
              {heroEvent?.countdownLabel
                ? `Next ${heroEvent.countdownLabel.toLowerCase()}`
                : 'Agenda'}
            </Text>
          </View>
          <View className="flex-row items-end justify-between gap-4">
            <View className="flex-1">
              <Text className="text-2xl font-semibold text-stone leading-tight">Upcoming Agenda</Text>
              <Text className="text-xs text-ink-muted mt-1">
                {onlyAdded
                  ? 'Showing events added to your calendar'
                  : 'Dates & venues extracted automatically'}
              </Text>
            </View>
            <Text className="font-mono text-xs text-ink-muted">
              {heroEvent?.eventMonth || 'Agenda'}
            </Text>
          </View>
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
          <View className="max-w-[430px] w-full self-center px-5 pt-6">
            {eventItems.length === 0 ? (
              <View className="rounded-[20px] bg-stone-card border border-stone-tint p-8 items-center">
                <Text className="text-sm font-semibold text-ink">No matching events</Text>
                <Text className="text-xs text-ink-secondary mt-1 text-center">
                  {onlyAdded
                    ? 'Tap the calendar icon above to see all upcoming events.'
                    : 'Paste an exhibition, concert, or market link to populate your agenda.'}
                </Text>
              </View>
            ) : (
              <View className="relative gap-5">
                <View className="absolute left-[22px] top-12 bottom-8 w-px bg-stone-tint" />
                {heroEvent && (
                  <View className="flex-row items-start gap-3.5">
                    <View className="z-10 w-11 h-11 rounded-full bg-terracotta items-center justify-center">
                      <Text className="font-mono text-xs font-semibold text-stone leading-none">
                        {heroEvent.eventDay || '—'}
                      </Text>
                      <Text className="font-mono text-[9px] uppercase text-stone mt-0.5 tracking-wider">
                        {heroEvent.eventMonth || ''}
                      </Text>
                    </View>
                    <View className="flex-1 rounded-[20px] bg-stone-card border border-stone-tint overflow-hidden">
                      <Pressable onPress={() => onOpenDetail(heroEvent.id)}>
                        <View className="h-44 overflow-hidden">
                          <SaveMediaThumb
                            imageUrl={heroEvent.imageUrl}
                            alt={heroEvent.imageAlt || heroEvent.title}
                            title={heroEvent.title}
                            category="Events"
                            sourceDomain={heroEvent.sourceDomain}
                            className="w-full h-full"
                          />
                        </View>
                        <View className="p-4 pb-3 gap-1.5">
                          <View className="flex-row items-center justify-between gap-2">
                            <Text className="font-mono text-xs text-ink-secondary flex-1" numberOfLines={1}>
                              {[heroEvent.eventTime, heroEvent.eventVenue || heroEvent.sourceDomain]
                                .filter(Boolean)
                                .join(' · ')}
                            </Text>
                            <Text className="font-mono text-xs font-semibold text-terracotta">
                              {heroEvent.countdownLabel || ''}
                            </Text>
                          </View>
                          <Text className="text-lg font-semibold text-ink leading-snug">
                            {heroEvent.title}
                          </Text>
                          <Text className="text-xs text-ink-secondary leading-relaxed">
                            {heroEvent.summary}
                          </Text>
                        </View>
                      </Pressable>
                      <View className="px-4 pb-4 pt-1 flex-row items-center gap-2">
                        <PressableScale
                          scaleTo={0.96}
                          onPress={() => handleToggleAndDownload(heroEvent)}
                          className="flex-1 rounded-full bg-charcoal min-h-[42px] items-center justify-center flex-row gap-1.5"
                        >
                          {heroEvent.calendarAdded ? (
                            <>
                              <Text className="text-xs font-semibold text-stone">Added</Text>
                              <Check size={14} color="#F2EFE9" />
                            </>
                          ) : (
                            <Text className="text-xs font-semibold text-stone">Add to calendar</Text>
                          )}
                        </PressableScale>
                        <PressableScale
                          scaleTo={0.95}
                          onPress={() => onOpenDetail(heroEvent.id)}
                          className="rounded-full bg-stone border border-stone-tint min-h-[42px] px-4 justify-center"
                        >
                          <Text className="text-xs font-semibold text-ink">Details</Text>
                        </PressableScale>
                      </View>
                    </View>
                  </View>
                )}
                {restEvents.map((ev, idx) => (
                  <StaggerItem key={ev.id} index={idx} className="flex-row items-start gap-3.5">
                    <View className="z-10 w-11 h-11 rounded-full bg-stone-card border border-stone-tint items-center justify-center">
                      <Text className="font-mono text-xs font-semibold text-ink leading-none">
                        {ev.eventDay || '—'}
                      </Text>
                      <Text className="font-mono text-[9px] uppercase text-ink-secondary mt-0.5 tracking-wider">
                        {ev.eventMonth || ''}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => onOpenDetail(ev.id)}
                      className="flex-1 rounded-[20px] bg-stone-card border border-stone-tint p-4 gap-1.5"
                    >
                      <View className="flex-row items-center justify-between gap-2">
                        <Text className="font-mono text-xs text-ink-secondary flex-1" numberOfLines={1}>
                          {[ev.eventTime, ev.eventVenue || ev.sourceDomain].filter(Boolean).join(' · ')}
                        </Text>
                        <Text className="font-mono text-xs text-ink-secondary">
                          {ev.eventType || 'Event'}
                        </Text>
                      </View>
                      <Text className="text-base font-semibold text-ink leading-snug">{ev.title}</Text>
                      <Text className="text-xs text-ink-secondary leading-relaxed">{ev.summary}</Text>
                    </Pressable>
                  </StaggerItem>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>
      </View>
    </View>
  );
}