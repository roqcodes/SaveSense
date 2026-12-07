import { KINETIC_CHARCOAL, KINETIC_STONE } from '@/lib/kinetic-theme';
import { sheetEntering } from '@/lib/motion';
import { SaveCategory, SaveItem } from '@/types/kinetic';
import { ArrowRight, Search, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HEADER_ACTION_SIZE, headerChrome } from './kinetic-header-chrome';
import { headerContentStyle } from './KineticScreenHeader';
import { PressableScale } from './PressableScale';
import { SaveMediaThumb } from './SaveMediaThumb';

/** Home header gap between search and avatar (`gap-2.5`) */
const HOME_SEARCH_AVATAR_GAP = 10;

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  items: SaveItem[];
  scopeCategory: SaveCategory | null;
  onSelectItem: (id: string) => void;
}

const HOME_FILTERS: (SaveCategory | 'All')[] = [
  'All',
  'Events',
  'Food',
  'Travel',
  'Watchlist',
  'Products',
  'General',
];

const PLACEHOLDERS: Record<SaveCategory | 'All', string> = {
  All: 'Search your stack…',
  Events: 'Search events, venues, dates…',
  Food: 'Search spots, recipes, cities…',
  Travel: 'Search stays, guides, destinations…',
  Watchlist: 'Search films, series, essays…',
  Products: 'Search gear, objects, brands…',
  General: 'Search notes and links…',
};

function matchesQuery(item: SaveItem, q: string): boolean {
  return (
    item.title.toLowerCase().includes(q) ||
    item.summary.toLowerCase().includes(q) ||
    item.sourceDomain.toLowerCase().includes(q) ||
    item.tags.some((t) => t.toLowerCase().includes(q))
  );
}

export function SearchOverlay({
  open,
  onClose,
  items,
  scopeCategory,
  onSelectItem,
}: SearchOverlayProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [homeFilter, setHomeFilter] = useState<SaveCategory | 'All'>('All');

  const lockedCategory = scopeCategory;
  const activeCategory = lockedCategory ?? homeFilter;

  useEffect(() => {
    if (!open) {
      setQuery('');
      setHomeFilter('All');
    }
  }, [open]);

  const pool = useMemo(() => {
    if (lockedCategory) {
      return items.filter((item) => item.category === lockedCategory);
    }
    if (homeFilter === 'All') return items;
    return items.filter((item) => item.category === homeFilter);
  }, [items, lockedCategory, homeFilter]);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return [];
    return pool.filter((item) => matchesQuery(item, q)).slice(0, 24);
  }, [pool, q]);

  const placeholder = PLACEHOLDERS[lockedCategory ?? 'All'];

  if (!open) return null;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
      statusBarTranslucent
    >
      <View style={styles.modalRoot}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <View style={styles.backdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close search" />

            <Animated.View entering={sheetEntering} style={styles.panel}>
              <View style={[headerChrome.safeBar, { paddingTop: insets.top }]}>
                <View style={[headerChrome.inner, headerContentStyle(width)]}>
                  <View style={headerChrome.row}>
                    <View style={headerChrome.sideLeft} />
                    <View style={styles.searchCenter}>
                      <View style={styles.inputShell}>
                        <Search size={16} color="#A6A49E" strokeWidth={2} />
                        <TextInput
                          value={query}
                          onChangeText={setQuery}
                          placeholder={placeholder}
                          placeholderTextColor="#5E5C56"
                          autoFocus
                          autoCorrect={false}
                          autoCapitalize="none"
                          returnKeyType="search"
                          style={styles.input}
                        />
                      </View>
                    </View>
                    <View style={[headerChrome.sideActions, styles.searchHeaderActions]}>
                      <PressableScale
                        scaleTo={0.92}
                        onPress={onClose}
                        hitSlop={4}
                        accessibilityRole="button"
                        accessibilityLabel="Close search"
                      >
                        <View style={styles.closeHit}>
                          <X size={16} color={KINETIC_STONE} strokeWidth={2} />
                        </View>
                      </PressableScale>
                      {lockedCategory == null ? (
                        <View
                          style={styles.homeAvatarSlot}
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                        />
                      ) : null}
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.sheet}>
            {lockedCategory ? (
              <View style={styles.scopeBar}>
                <Text style={styles.scopeLabel}>{lockedCategory.toUpperCase()} ONLY</Text>
                <Text style={styles.scopeHint}>{pool.length} saves</Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterScroll}
              >
                {HOME_FILTERS.map((cat) => {
                  const active = homeFilter === cat;
                  return (
                    <PressableScale
                      key={cat}
                      scaleTo={0.95}
                      onPress={() => setHomeFilter(cat)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <View style={[styles.filterChip, active && styles.filterChipActive]}>
                        <Text style={[styles.filterText, active && styles.filterTextActive]}>
                          {cat}
                        </Text>
                      </View>
                    </PressableScale>
                  );
                })}
              </ScrollView>
            )}

            <ScrollView
              style={styles.resultsScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {!q ? (
                <View style={styles.emptyBlock}>
                  <Text style={styles.emptyTitle}>
                    {lockedCategory
                      ? `Find something in ${lockedCategory}`
                      : 'Search your curated stack'}
                  </Text>
                  <Text style={styles.emptyBody}>
                    {lockedCategory
                      ? 'Titles, summaries, tags, and sources in this category.'
                      : 'Pick a category chip or search across everything.'}
                  </Text>
                </View>
              ) : results.length === 0 ? (
                <View style={styles.emptyBlock}>
                  <Text style={styles.emptyTitle}>No matches</Text>
                  <Text style={styles.emptyBody}>Try a shorter keyword or different spelling.</Text>
                </View>
              ) : (
                <View style={styles.resultsList}>
                  <Text style={styles.resultsMeta}>
                    {results.length} result{results.length === 1 ? '' : 's'}
                    {activeCategory !== 'All' ? ` · ${activeCategory}` : ''}
                  </Text>
                  {results.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        onSelectItem(item.id);
                        onClose();
                      }}
                      style={styles.resultRow}
                    >
                      <View style={styles.thumb}>
                        <SaveMediaThumb
                          imageUrl={item.imageUrl}
                          alt={item.imageAlt || item.title}
                          title={item.title}
                          category={item.category}
                          sourceDomain={item.sourceDomain}
                          className="w-full h-full"
                          compact
                        />
                      </View>
                      <View style={styles.resultCopy}>
                        <Text style={styles.resultMeta} numberOfLines={1}>
                          {item.category} · {item.sourceDomain}
                        </Text>
                        <Text style={styles.resultTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                      </View>
                      <ArrowRight size={16} color="#5E5C56" strokeWidth={2} />
                    </Pressable>
                  ))}
                </View>
              )}
            </ScrollView>
              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const MODAL_SCRIM = 'rgba(24, 24, 23, 0.88)';

const styles = StyleSheet.create({
  flex: { flex: 1 },
  modalRoot: {
    flex: 1,
    backgroundColor: MODAL_SCRIM,
  },
  backdrop: {
    flex: 1,
    backgroundColor: MODAL_SCRIM,
  },
  panel: {
    flex: 1,
    maxHeight: '100%',
    overflow: 'hidden',
  },
  searchCenter: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  searchHeaderActions: {
    gap: 0,
  },
  homeAvatarSlot: {
    width: HEADER_ACTION_SIZE + HOME_SEARCH_AVATAR_GAP,
    height: HEADER_ACTION_SIZE,
  },
  sheet: {
    flex: 1,
    backgroundColor: KINETIC_STONE,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  inputShell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 9999,
    backgroundColor: '#242422',
  },
  closeHit: {
    width: HEADER_ACTION_SIZE,
    height: HEADER_ACTION_SIZE,
    borderRadius: HEADER_ACTION_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#242422',
  },
  input: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 18,
    color: KINETIC_STONE,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  scopeBar: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1D8',
  },
  scopeLabel: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    color: '#5E5C56',
  },
  scopeHint: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 11,
    lineHeight: 14,
    color: '#5E5C56',
    fontVariant: ['tabular-nums'],
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1D8',
  },
  filterChip: {
    borderRadius: 9999,
    paddingHorizontal: 12,
    minHeight: 32,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: KINETIC_CHARCOAL,
    borderColor: KINETIC_CHARCOAL,
  },
  filterText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C56',
  },
  filterTextActive: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    color: KINETIC_STONE,
  },
  resultsScroll: {
    flex: 1,
  },
  resultsList: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 8,
  },
  resultsMeta: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 11,
    lineHeight: 14,
    color: '#5E5C56',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E6E1D8',
  },
  resultCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  resultMeta: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 10,
    lineHeight: 12,
    color: '#5E5C56',
    textTransform: 'uppercase',
  },
  resultTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    lineHeight: 18,
    color: KINETIC_CHARCOAL,
  },
  emptyBlock: {
    paddingHorizontal: 24,
    paddingVertical: 36,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 15,
    lineHeight: 20,
    color: KINETIC_CHARCOAL,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: '#5E5C56',
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 280,
  },
});