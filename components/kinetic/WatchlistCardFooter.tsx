import { CheckCircle2, RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PressableScale } from './PressableScale';

const INK = '#181817';
const STONE_TINT = '#E6E1D8';
const CARD_WHITE = '#FFFFFF';

interface WatchlistCardFooterProps {
  watched: boolean;
  onOpenDetail: () => void;
  onToggleWatched: () => void;
}

/** Card footer — matches kinetic zip / design reference */
export function WatchlistCardFooter({
  watched,
  onOpenDetail,
  onToggleWatched,
}: WatchlistCardFooterProps) {
  return (
    <View style={styles.bar}>
      <Pressable
        onPress={onOpenDetail}
        style={styles.detailHit}
        hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        accessibilityRole="button"
        accessibilityLabel="Open detail"
      >
        <Text style={styles.detailText}>Open detail →</Text>
      </Pressable>

      <PressableScale
        scaleTo={0.93}
        onPress={onToggleWatched}
        accessibilityRole="button"
        accessibilityLabel={watched ? 'Move back to watch queue' : 'Mark as watched'}
      >
        <View style={styles.watchedPill}>
          {watched ? (
            <>
              <RotateCcw size={14} color={INK} strokeWidth={2} />
              <Text style={styles.watchedLabel} numberOfLines={1}>
                Move to queue
              </Text>
            </>
          ) : (
            <>
              <CheckCircle2 size={14} color={INK} strokeWidth={2} />
              <Text style={styles.watchedLabel} numberOfLines={1}>
                Mark watched
              </Text>
            </>
          )}
        </View>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: STONE_TINT,
    backgroundColor: 'rgba(242, 239, 233, 0.6)',
  },
  detailHit: {
    minHeight: 36,
    justifyContent: 'center',
    flexShrink: 1,
    paddingRight: 4,
  },
  detailText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    color: INK,
  },
  watchedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 9999,
    backgroundColor: CARD_WHITE,
    borderWidth: 1,
    borderColor: STONE_TINT,
  },
  watchedLabel: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    color: INK,
    flexShrink: 0,
  },
});