import CompactCard from '@/components/cards/CompactCard';
import SlideshowCarousel from '@/components/SlideshowCarousel';
import { useAuth } from '@/contexts/auth-context';
import { analyzeContent } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BENTO_ITEM_SIZE = (SCREEN_WIDTH - 40 - 20) / 3; // pad 20*2, gap 10*2

// ──── Types ────

interface DbEntry {
  id: string;
  user_id: string;
  created_at: string;
  content_type: string;
  value: string;
  platform: string | null;
  metadata: any;
  is_processed: boolean;
}

interface AnalyzedEntry {
  id: string;
  analysis: AnalysisResult;
  sourceUrl: string;
  createdAt: string;
}

// ──── Constants ────

const BENTO_CATEGORIES = [
  { id: 'product', label: 'Products', icon: 'cart-outline', color: '#E8F0FE', accent: '#1A73E8' },
  { id: 'event', label: 'Events', icon: 'calendar-outline', color: '#E8F5E9', accent: '#0F9D58' },
  { id: 'food', label: 'Food', icon: 'restaurant-outline', color: '#FFF3E0', accent: '#EA8600' },
  { id: 'travel', label: 'Travel', icon: 'airplane-outline', color: '#E0F2F1', accent: '#009688' },
  { id: 'watchlist', label: 'Watchlist', icon: 'film-outline', color: '#EDE7F6', accent: '#7C4DFF' },
  { id: 'general', label: 'General', icon: 'reader-outline', color: '#F1F3F4', accent: '#5F6368' },
];

const INTENT_COLORS: Record<string, string> = {
  product: '#1A73E8',
  event: '#0F9D58',
  food: '#EA8600',
  travel: '#009688',
  watchlist: '#7C4DFF',
  general: '#5F6368',
};

// ──── Component ────

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [entries, setEntries] = useState<DbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [searchQuery, setSearchQuery] = useState('');

  // ── Data fetching ──

  const fetchEntries = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('shared_entries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching entries:', error);
        return;
      }
      setEntries(data || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // ── Auto-analyze ──

  const hasAutotriggered = React.useRef(false);
  useEffect(() => {
    if (!loading && entries.length > 0 && !isAnalyzing && !hasAutotriggered.current) {
      const pending = entries.filter(e => !e.is_processed || !e.metadata?.analysis);
      if (pending.length > 0) {
        hasAutotriggered.current = true;
        handleAnalyze();
      }
    }
  }, [loading, entries.length, isAnalyzing]);

  const handleAnalyze = async () => {
    const unprocessed = entries.filter(e => !e.is_processed || !e.metadata?.analysis);
    if (unprocessed.length === 0) {
      Alert.alert('All Done', 'All entries have already been analyzed!');
      return;
    }

    setIsAnalyzing(true);
    setProgress({ current: 0, total: unprocessed.length });

    for (let i = 0; i < unprocessed.length; i++) {
      const entry = unprocessed[i];
      setProgress({ current: i + 1, total: unprocessed.length });
      try {
        const result = await analyzeContent(entry.value, entry.metadata, entry.content_type);
        const updatedMetadata = { ...(entry.metadata || {}), analysis: result };
        await supabase
          .from('shared_entries')
          .update({ is_processed: true, metadata: updatedMetadata })
          .eq('id', entry.id);
      } catch (err) {
        console.error(`Error analyzing entry ${entry.id}:`, err);
      }
    }

    setIsAnalyzing(false);
    fetchEntries();
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  // ── Derived data ──

  const analyzedEntries: AnalyzedEntry[] = useMemo(() => {
    return entries
      .filter(e => e.metadata?.analysis)
      .map(e => ({
        id: e.id,
        analysis: e.metadata.analysis as AnalysisResult,
        sourceUrl: e.value,
        createdAt: e.created_at,
      }));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return analyzedEntries;
    const q = searchQuery.toLowerCase().trim();
    return analyzedEntries.filter(item => {
      const { analysis } = item;
      if (analysis.tags?.some(t => t.toLowerCase().includes(q))) return true;
      if (analysis.title?.toLowerCase().includes(q)) return true;
      if (analysis.summary?.toLowerCase().includes(q)) return true;
      return false;
    });
  }, [analyzedEntries, searchQuery]);

  const recentItems = useMemo(() => analyzedEntries.slice(0, 8), [analyzedEntries]);

  const upcomingEvent = useMemo(() => {
    const now = new Date();
    const events = analyzedEntries
      .filter(item => {
        if (item.analysis.intent_type !== 'event') return false;
        const dateStr = item.analysis.time_sensitive?.start_date || item.analysis.time_sensitive?.deadline;
        if (!dateStr) return false;
        return new Date(dateStr) > now;
      })
      .sort((a, b) => {
        const dA = a.analysis.time_sensitive?.start_date || a.analysis.time_sensitive?.deadline || '';
        const dB = b.analysis.time_sensitive?.start_date || b.analysis.time_sensitive?.deadline || '';
        return new Date(dA).getTime() - new Date(dB).getTime();
      });
    return events[0] || null;
  }, [analyzedEntries]);

  const unprocessedCount = entries.filter(e => !e.is_processed || !e.metadata?.analysis).length;

  // ── Helpers ──

  const getDisplayName = () => {
    if (user?.user_metadata?.full_name) return user.user_metadata.full_name;
    if (user?.user_metadata?.name) return user.user_metadata.name;
    if (user?.email) return user.email.split('@')[0];
    return 'User';
  };

  const getAvatarUrl = () => {
    return user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const getCountdown = (dateStr: string) => {
    const now = new Date();
    const target = new Date(dateStr);
    const diff = target.getTime() - now.getTime();
    if (diff <= 0) return 'Now';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    if (days > 0) return `${days}d ${hours}h left`;
    const mins = Math.floor((diff % 3600000) / 60000);
    return `${hours}h ${mins}m left`;
  };

  const formatShortDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ── Loading state ──

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4285F4" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // ── Render ──

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4285F4']} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* ─── Header ─── */}
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.profileInfo}>
              {getAvatarUrl() ? (
                <Image source={{ uri: getAvatarUrl()! }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Ionicons name="person" size={20} color="#fff" />
                </View>
              )}
              <View style={styles.greetingContainer}>
                <Text style={styles.greetingText}>Welcome back</Text>
                <Text style={styles.nameText}>{getDisplayName()}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
              <Ionicons name="log-out-outline" size={20} color="#D93025" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Search Bar ─── */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color="#9AA0A6" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by tags, topics..."
            placeholderTextColor="#9AA0A6"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#9AA0A6" />
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Search Results Mode ─── */}
        {searchQuery.trim().length > 0 ? (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>
              Search Results ({filteredEntries.length})
            </Text>
            {filteredEntries.length > 0 ? (
              filteredEntries.map((item, index) => (
                <CompactCard
                  key={item.id}
                  id={item.id}
                  data={item.analysis}
                  sourceUrl={item.sourceUrl}
                  createdAt={item.createdAt}
                />
              ))
            ) : (
              <View style={styles.noResultsContainer}>
                <Ionicons name="search" size={32} color="#D1D5DB" />
                <Text style={styles.noResultsText}>No results for "{searchQuery}"</Text>
              </View>
            )}
          </View>
        ) : (
          <>
            {/* ─── Bento Categories ─── */}
            <View style={styles.bentoGrid}>
              {BENTO_CATEGORIES.map(cat => {
                const count = analyzedEntries.filter(
                  e => e.analysis.intent_type === cat.id
                ).length;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.bentoItem, { backgroundColor: cat.color }]}
                    onPress={() => router.push({ pathname: '/category', params: { type: cat.id } })}
                    activeOpacity={0.7}
                  >
                    <Ionicons name={cat.icon as any} size={26} color={cat.accent} />
                    <Text style={[styles.bentoLabel, { color: cat.accent }]}>{cat.label}</Text>
                    {count > 0 && (
                      <View style={[styles.bentoBadge, { backgroundColor: cat.accent + '20' }]}>
                        <Text style={[styles.bentoBadgeText, { color: cat.accent }]}>{count}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* ─── Analyze Button ─── */}
            {unprocessedCount > 0 && !isAnalyzing && (
              <TouchableOpacity style={styles.analyzeButton} onPress={handleAnalyze}>
                <Ionicons name="sparkles" size={18} color="#fff" />
                <Text style={styles.analyzeButtonText}>
                  Analyze {unprocessedCount} New {unprocessedCount === 1 ? 'Entry' : 'Entries'}
                </Text>
              </TouchableOpacity>
            )}

            {isAnalyzing && (
              <View style={styles.progressContainer}>
                <ActivityIndicator size="small" color="#4285F4" />
                <Text style={styles.progressText}>
                  Analyzing {progress.current}/{progress.total}...
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${(progress.current / progress.total) * 100}%` },
                    ]}
                  />
                </View>
              </View>
            )}

            {/* ─── Recently Added Slideshow ─── */}
            {recentItems.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Recently Added</Text>
                <SlideshowCarousel items={recentItems} />
              </View>
            )}

            {/* ─── Upcoming Event Highlight ─── */}
            {upcomingEvent && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Upcoming</Text>
                <TouchableOpacity
                  style={styles.eventCard}
                  activeOpacity={0.7}
                  onPress={() =>
                    router.push({
                      pathname: '/detail',
                      params: {
                        analysis: JSON.stringify(upcomingEvent.analysis),
                        sourceUrl: upcomingEvent.sourceUrl,
                      },
                    })
                  }
                >
                  <View style={styles.eventCardTop}>
                    <View>
                      <Text style={styles.eventTitle} numberOfLines={2}>
                        {upcomingEvent.analysis.title}
                      </Text>
                      {upcomingEvent.analysis.time_sensitive?.start_date && (
                        <Text style={styles.eventDate}>
                          <Ionicons name="calendar-outline" size={12} color="#6B7280" />{' '}
                          {formatShortDate(upcomingEvent.analysis.time_sensitive.start_date)}
                        </Text>
                      )}
                    </View>
                    {(upcomingEvent.analysis.time_sensitive?.start_date ||
                      upcomingEvent.analysis.time_sensitive?.deadline) && (
                        <View style={styles.countdownBadge}>
                          <Ionicons name="time-outline" size={12} color="#D93025" />
                          <Text style={styles.countdownText}>
                            {getCountdown(
                              upcomingEvent.analysis.time_sensitive.start_date ||
                              upcomingEvent.analysis.time_sensitive.deadline!
                            )}
                          </Text>
                        </View>
                      )}
                  </View>
                  <View style={styles.eventCardBottom}>
                    {upcomingEvent.analysis.location?.venue_name && (
                      <View style={styles.eventLocationRow}>
                        <Ionicons name="location-outline" size={13} color="#6B7280" />
                        <Text style={styles.eventLocationText} numberOfLines={1}>
                          {upcomingEvent.analysis.location.venue_name}
                        </Text>
                      </View>
                    )}
                    <View style={styles.eventRsvpBtn}>
                      <Text style={styles.eventRsvpText}>View Details</Text>
                      <Ionicons name="chevron-forward" size={14} color="#fff" />
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* ─── All Content ─── */}
            {analyzedEntries.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>All Saved ({analyzedEntries.length})</Text>
                {analyzedEntries.map((item, index) => (
                  <CompactCard
                    key={item.id}
                    id={item.id}
                    data={item.analysis}
                    sourceUrl={item.sourceUrl}
                    createdAt={item.createdAt}
                  />
                ))}
              </View>
            )}

            {/* ─── Empty State ─── */}
            {analyzedEntries.length === 0 && !isAnalyzing && (
              <View style={styles.emptyContainer}>
                <Ionicons name="sparkles-outline" size={56} color="#D1D5DB" />
                <Text style={styles.emptyTitle}>Your smart dashboard</Text>
                <Text style={styles.emptySubtitle}>
                  {unprocessedCount > 0
                    ? `${unprocessedCount} entries waiting for AI analysis.`
                    : 'Share content from other apps to see AI-powered insights here.'}
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

// ──── Styles ────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Header
  header: {
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  avatarPlaceholder: {
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingContainer: {
    marginLeft: 12,
  },
  greetingText: {
    fontSize: 12,
    color: '#9AA0A6',
    fontWeight: '500',
  },
  nameText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  logoutButton: {
    padding: 9,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A2E',
    padding: 0,
  },

  // Bento Grid
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  bentoItem: {
    width: BENTO_ITEM_SIZE,
    height: BENTO_ITEM_SIZE,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  bentoLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  bentoBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  bentoBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },

  // Sections
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  // Analyze button
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    marginHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
    shadowColor: '#4285F4',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  analyzeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  // Progress
  progressContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 6,
  },
  progressText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4285F4',
    borderRadius: 2,
  },



  // Upcoming Event
  eventCard: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4285F4',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  eventCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
    maxWidth: 200,
    lineHeight: 22,
  },
  eventDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  countdownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  countdownText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D93025',
  },
  eventCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  eventLocationText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  eventRsvpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4285F4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  eventRsvpText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },

  // No results
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 14,
    color: '#9AA0A6',
    marginTop: 8,
  },

  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9AA0A6',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
});
