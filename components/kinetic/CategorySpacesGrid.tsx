import { SaveCategory } from '@/types/kinetic';
import {
  Calendar,
  Compass,
  FileText,
  Film,
  Package,
  Utensils,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableScale } from './PressableScale';
import { StaggerItem } from './StaggerItem';

const CATEGORY_META: {
  id: SaveCategory;
  subtitle: string;
  Icon: typeof Calendar;
}[] = [
  { id: 'Events', subtitle: 'Upcoming Agenda', Icon: Calendar },
  { id: 'Food', subtitle: 'Spots & Recipes', Icon: Utensils },
  { id: 'Travel', subtitle: 'Stays & Guides', Icon: Compass },
  { id: 'Watchlist', subtitle: 'Films & Essays', Icon: Film },
  { id: 'Products', subtitle: 'Objects & Gear', Icon: Package },
  { id: 'General', subtitle: 'Notes & Links', Icon: FileText },
];

const GRID_GAP = 14;
const CARD_MIN_HEIGHT = 124;
const ICON_SIZE = 40;
const ICON_RADIUS = 12;

const styles = StyleSheet.create({
  section: {
    width: '100%',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  headerLabel: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C56',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  headerMeta: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C56',
    fontVariant: ['tabular-nums'],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  card: {
    minHeight: CARD_MIN_HEIGHT,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    padding: 16,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconTile: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_RADIUS,
    backgroundColor: '#F2EFE9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    fontFamily: 'JetBrainsMono_500Medium',
    fontSize: 12,
    lineHeight: 14,
    color: '#5E5C56',
    fontVariant: ['tabular-nums'],
  },
  cardBottom: {
    minWidth: 0,
  },
  title: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    lineHeight: 18,
    color: '#181817',
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C56',
    marginTop: 2,
  },
});

interface CategorySpacesGridProps {
  categoryCounts: Record<SaveCategory, number>;
  onOpenCategory: (category: SaveCategory) => void;
  cardWidth: number;
}

export function CategorySpacesGrid({
  categoryCounts,
  onOpenCategory,
  cardWidth,
}: CategorySpacesGridProps) {
  return (
    <View style={styles.section} accessibilityRole="none">
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Categories</Text>
        <Text style={styles.headerMeta}>6 spaces</Text>
      </View>

      <View style={styles.grid}>
        {CATEGORY_META.map(({ id, subtitle, Icon }, idx) => {
          const count = categoryCounts[id];
          return (
            <StaggerItem key={id} index={idx} style={{ width: cardWidth }}>
              <PressableScale
                scaleTo={0.97}
                onPress={() => onOpenCategory(id)}
                accessibilityRole="button"
                accessibilityLabel={`${id}, ${count} saved, ${subtitle}`}
              >
                <View style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.iconTile}>
                      <Icon size={16} color="#181817" strokeWidth={1.85} />
                    </View>
                    <Text style={styles.count}>{String(count).padStart(2, '0')}</Text>
                  </View>
                  <View style={styles.cardBottom}>
                    <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
                      {id}
                    </Text>
                    <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
                      {subtitle}
                    </Text>
                  </View>
                </View>
              </PressableScale>
            </StaggerItem>
          );
        })}
      </View>
    </View>
  );
}

export { CATEGORY_META };