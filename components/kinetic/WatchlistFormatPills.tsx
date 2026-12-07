import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableScale } from './PressableScale';

export type WatchlistFormatFilter = 'All' | 'Films' | 'Series' | 'Essays';

const FILTERS: WatchlistFormatFilter[] = ['All', 'Films', 'Series', 'Essays'];

const CHARCOAL = '#181817';
const STONE = '#F2EFE9';
const STONE_TINT = '#E6E1D8';
const INK_SECONDARY = '#5E5C56';

interface WatchlistFormatPillsProps {
  value: WatchlistFormatFilter;
  onChange: (value: WatchlistFormatFilter) => void;
}

/** All / Films / Series / Essays — white idle pills, charcoal selected */
export function WatchlistFormatPills({ value, onChange }: WatchlistFormatPillsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.track} accessibilityRole="tablist">
        {FILTERS.map((fmt, index) => {
          const active = value === fmt;
          const isLast = index === FILTERS.length - 1;
          return (
            <PressableScale
              key={fmt}
              scaleTo={0.95}
              onPress={() => onChange(fmt)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={fmt}
              style={!isLast ? styles.chipSpacing : undefined}
            >
              <View style={[styles.chip, active ? styles.chipActive : styles.chipIdle]}>
                <Text style={active ? styles.labelActive : styles.labelIdle}>{fmt}</Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 2,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipSpacing: {
    marginRight: 8,
  },
  chip: {
    borderRadius: 9999,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: CHARCOAL,
    borderWidth: 1,
    borderColor: CHARCOAL,
  },
  chipIdle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: STONE_TINT,
  },
  labelActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    color: STONE,
  },
  labelIdle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
    color: INK_SECONDARY,
  },
});