import { shareEventIcs } from '@/lib/calendar';
import {
  kineticShellStyle,
  stoneScrollContentStyle,
  stoneSheetShellStyle,
  stoneSurfaceStyle,
} from '@/lib/kinetic-theme';
import { SaveCategory, SaveItem } from '@/types/kinetic';
import {
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MoreHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  formatDetailMeta,
  HeaderIconButton,
  KineticCenterMetaHeader,
} from './KineticScreenHeader';
import { SaveMediaThumb } from './SaveMediaThumb';

const ALL_CATEGORIES: SaveCategory[] = [
  'Events',
  'Food',
  'Travel',
  'Watchlist',
  'Products',
  'General',
];

export function SaveDetailView({
  item,
  onBack,
  onToggleCalendar,
  onToggleWatched,
  onChangeCategory,
  onDelete,
}: {
  item: SaveItem;
  onBack: () => void;
  onToggleCalendar: (id: string) => void;
  onToggleWatched: (id: string) => void;
  onChangeCategory: (id: string, category: SaveCategory) => void;
  onDelete: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const [calendarFeedback, setCalendarFeedback] = useState(false);

  const handlePrimaryAction = () => {
    if (item.category === 'Events') {
      void shareEventIcs(item);
      onToggleCalendar(item.id);
      setCalendarFeedback(true);
      setTimeout(() => setCalendarFeedback(false), 2500);
      return;
    }
    if (item.category === 'Watchlist') {
      onToggleWatched(item.id);
      return;
    }
    Linking.openURL(item.sourceUrl).catch(() => undefined);
  };

  return (
    <View className="flex-1 bg-charcoal" style={kineticShellStyle}>
      <KineticCenterMetaHeader
        animateKey={`detail-${item.id}-${item.category}`}
        onBack={onBack}
        meta={formatDetailMeta(item.category, item.matchScore)}
        right={
          <HeaderIconButton onPress={() => setMenuOpen(true)} label="More actions">
            <MoreHorizontal size={16} color="#F2EFE9" strokeWidth={2} />
          </HeaderIconButton>
        }
      />
      <View className="flex-1 min-h-0">
      <View className="bg-charcoal w-full shrink-0">
      <View className="max-w-[430px] w-full self-center px-5 pt-2 pb-6 gap-4">
        <View className="rounded-[20px] overflow-hidden border border-charcoal-border h-48">
          <SaveMediaThumb
            imageUrl={item.imageUrl}
            alt={item.imageAlt || item.title}
            title={item.title}
            category={item.category}
            sourceDomain={item.sourceDomain}
            className="w-full h-full"
          />
        </View>
      </View>
      </View>

      <View className="flex-1 min-h-0" style={stoneSheetShellStyle}>
      <ScrollView
        className="flex-1 pb-32"
        style={stoneSurfaceStyle}
        contentContainerStyle={stoneScrollContentStyle}
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-[430px] w-full self-center px-5 pt-6 gap-6">
          <View className="gap-2.5">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <Calendar size={14} color="#9A2F10" />
                <Text className="font-mono text-xs font-medium text-terracotta">
                  {item.countdownLabel || item.relativeTime}
                </Text>
              </View>
              <Text className="font-mono text-xs text-ink-secondary">{item.sourceDomain}</Text>
            </View>
            <Text className="text-2xl font-semibold text-ink leading-tight">{item.title}</Text>
            <Text className="text-sm text-ink-secondary leading-relaxed">{item.summary}</Text>
            {item.tags.length > 0 && (
              <Text className="font-mono text-xs text-ink-secondary pt-1">
                {item.tags.map((t) => `#${t}`).join(' · ')}
              </Text>
            )}
          </View>

          {item.details.length > 0 && (
          <View className="rounded-[20px] bg-stone-card border border-stone-tint p-4 gap-3">
            <View className="flex-row items-center gap-2">
              <Calendar size={16} color="#181817" />
              <Text className="text-sm font-semibold text-ink">{item.detailsTitle}</Text>
            </View>
            {item.details.map((field) => (
              <View
                key={field.label}
                className="flex-row items-baseline justify-between gap-4 border-t border-stone-tint pt-2.5"
              >
                <Text className="text-sm text-ink-secondary">{field.label}</Text>
                <Text
                  className={`text-xs text-ink text-right flex-shrink ${
                    field.tabular ? 'font-mono' : 'font-semibold'
                  }`}
                >
                  {field.value}
                </Text>
              </View>
            ))}
          </View>
          )}

          {item.insights.length > 0 && (
          <View className="rounded-[20px] bg-stone-card border border-stone-tint p-4 gap-3">
            <View className="flex-row items-center gap-2">
              <Sparkles size={16} color="#181817" />
              <Text className="text-sm font-semibold text-ink">Key insights</Text>
            </View>
            {item.insights.map((insight, idx) => (
              <Text key={idx} className="text-xs text-ink-secondary leading-relaxed">
                — {insight}
              </Text>
            ))}
          </View>
          )}
          {calendarFeedback && (
            <View className="rounded-[16px] bg-terracotta-soft px-4 py-3 flex-row items-center gap-2">
              <CheckCircle2 size={16} color="#9A2F10" />
              <Text className="text-xs font-medium text-terracotta flex-1">
                Added to your calendar.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View
        className="absolute left-5 right-5"
        style={{ bottom: Math.max(insets.bottom, 16) }}
      >
        <View className="max-w-[350px] w-full self-center rounded-full bg-charcoal/95 border border-charcoal-border p-1.5 flex-row items-center gap-1.5">
          <Pressable
            onPress={handlePrimaryAction}
            style={detailActionStyles.primary}
          >
            {item.category === 'Events' ? (
              item.calendarAdded ? (
                <CheckCircle2 size={16} color="#9A2F10" />
              ) : (
                <CalendarPlus size={16} color="#181817" />
              )
            ) : item.category === 'Watchlist' ? (
              <CheckCircle2 size={16} color="#181817" />
            ) : (
              <ExternalLink size={16} color="#181817" />
            )}
            <Text className="text-xs font-semibold text-ink">
              {item.category === 'Events'
                ? item.calendarAdded
                  ? 'Added to calendar'
                  : 'Add to calendar'
                : item.category === 'Watchlist'
                ? item.watched
                  ? 'Watched ✓'
                  : 'Mark watched'
                : 'Open source'}
            </Text>
          </Pressable>
          {(item.mapsLink || item.venueQuery) && (
            <Pressable
              onPress={() =>
                Linking.openURL(
                  item.mapsLink || `https://maps.google.com/?q=${encodeURIComponent(item.venueQuery!)}`
                )
              }
              className="w-11 h-11 rounded-full bg-charcoal-soft items-center justify-center"
            >
              <MapPin size={16} color="#F2EFE9" />
            </Pressable>
          )}
          <Pressable
            onPress={() => Linking.openURL(item.sourceUrl)}
            className="w-11 h-11 rounded-full bg-charcoal-soft items-center justify-center"
          >
            <ExternalLink size={16} color="#F2EFE9" />
          </Pressable>
        </View>
      </View>
      </View>
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable className="flex-1 bg-charcoal/50 justify-start items-end p-5" onPress={() => setMenuOpen(false)}>
          <Pressable className="w-52 rounded-[18px] bg-stone-card border border-stone-tint p-2 mt-16">
            <Text className="px-2.5 py-1 font-mono text-[11px] uppercase text-ink-secondary">
              Move to category
            </Text>
            {ALL_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => {
                  onChangeCategory(item.id, cat);
                  setMenuOpen(false);
                }}
                className="px-2.5 py-2 rounded-xl flex-row justify-between items-center"
              >
                <Text className={`text-xs ${item.category === cat ? 'font-semibold text-ink' : 'text-ink-secondary'}`}>
                  {cat}
                </Text>
                {item.category === cat && <Check size={14} color="#181817" />}
              </Pressable>
            ))}
            <View className="my-1 border-t border-stone-tint" />
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                onDelete(item.id);
                onBack();
              }}
              className="px-2.5 py-2 rounded-xl flex-row items-center gap-2"
            >
              <Trash2 size={14} color="#9A2F10" />
              <Text className="text-xs font-medium text-terracotta">Remove from stack</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const detailActionStyles = StyleSheet.create({
  primary: {
    flex: 1,
    borderRadius: 9999,
    backgroundColor: '#F2EFE9',
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 16,
  },
});