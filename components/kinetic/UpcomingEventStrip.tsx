import {
  formatUpcomingEventDay,
  formatUpcomingEventMonth,
  formatUpcomingEventSubtitle,
} from '@/lib/upcoming-event';
import { SaveItem } from '@/types/kinetic';
import { ArrowRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { compactListCardStyles, COMPACT_LEADING_BADGE, COMPACT_LEADING_RADIUS } from './compactListCardStyles';
import { PressableScale } from './PressableScale';

const styles = StyleSheet.create({
  section: {
    width: '100%',
    gap: 12,
  },
  sectionLabel: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C56',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  dateBadge: {
    width: COMPACT_LEADING_BADGE,
    height: COMPACT_LEADING_BADGE,
    borderRadius: COMPACT_LEADING_RADIUS,
    backgroundColor: '#F8E3DC',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  day: {
    fontFamily: 'JetBrainsMono_500Medium',
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '600',
    color: '#9A2F10',
    fontVariant: ['tabular-nums'],
  },
  month: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 10,
    lineHeight: 12,
    marginTop: 4,
    fontWeight: '500',
    color: '#9A2F10',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});

interface UpcomingEventStripProps {
  item: SaveItem;
  onPress: () => void;
}

export function UpcomingEventStrip({ item, onPress }: UpcomingEventStripProps) {
  const day = formatUpcomingEventDay(item);
  const month = formatUpcomingEventMonth(item);
  const subtitle = formatUpcomingEventSubtitle(item);

  return (
    <View style={styles.section} accessibilityRole="none">
      <Text style={styles.sectionLabel} accessibilityRole="header">
        Upcoming
      </Text>
      <PressableScale
        scaleTo={0.985}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Upcoming event, ${item.title}, ${subtitle}`}
      >
        <View style={[compactListCardStyles.card, { justifyContent: 'space-between' }]}>
          <View style={compactListCardStyles.leading}>
            <View style={styles.dateBadge} accessibilityElementsHidden>
              <Text style={styles.day}>{day}</Text>
              <Text style={styles.month}>{month}</Text>
            </View>
            <View style={compactListCardStyles.copy}>
              <Text style={compactListCardStyles.title} numberOfLines={1} ellipsizeMode="tail">
                {item.title}
              </Text>
              <Text style={compactListCardStyles.subtitle} numberOfLines={1} ellipsizeMode="tail">
                {subtitle}
              </Text>
            </View>
          </View>
          <View style={compactListCardStyles.arrowCircle} importantForAccessibility="no-hide-descendants">
            <ArrowRight size={16} color="#181817" strokeWidth={2} />
          </View>
        </View>
      </PressableScale>
    </View>
  );
}