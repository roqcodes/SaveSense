import CompactCard from '@/components/cards/CompactCard';
import SlideshowCarousel from '@/components/SlideshowCarousel';
import { useAuth } from '@/contexts/auth-context';
import { analyzeContent } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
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
  View,
} from 'react-native';
import Animated, { useSharedValue, withRepeat, withTiming, useAnimatedStyle, withSequence, Easing } from 'react-native-reanimated';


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
  { id: 'event', label: 'Events', icon: 'calendar-outline', color: '#E8F5E9', accent: '#0F9D58' },
  { id: 'food', label: 'Food', icon: 'restaurant-outline', color: '#FFF3E0', accent: '#EA8600' },
  { id: 'travel', label: 'Travel', icon: 'airplane-outline', color: '#E0F2F1', accent: '#009688' },
  { id: 'watchlist', label: 'Watchlist', icon: 'film-outline', color: '#EDE7F6', accent: '#7C4DFF' },
  { id: 'product', label: 'Products', icon: 'cart-outline', color: '#E8F0FE', accent: '#1A73E8' },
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

  // ── Animation ──
  const glowOpacity = useSharedValue(0.4);
  const glowScale = useSharedValue(0.98);

  useEffect(() => {
    if (isAnalyzing) {
      glowOpacity.value = withRepeat(
        withSequence(withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }), withTiming(0.4, { duration: 1000, easing: Easing.inOut(Easing.ease) })),
        -1,
        true
      );
      glowScale.value = withRepeat(
        withSequence(withTiming(1.02, { duration: 1000, easing: Easing.inOut(Easing.ease) }), withTiming(0.98, { duration: 1000, easing: Easing.inOut(Easing.ease) })),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0.4);
      glowScale.value = withTiming(0.98);
    }
  }, [isAnalyzing]);

  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      opacity: glowOpacity.value,
      transform: [{ scale: glowScale.value }],
    };
  });


  // ── Data fetching ──

  const fetchEntries = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('shared_entries')
        .select('*')
        .eq('user_id', user?.id)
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
    if (user?.id) {
      fetchEntries();
    }
  }, [fetchEntries, user?.id]);

  // Re-fetch when the tab regains focus (e.g. after adding a link)
  useFocusEffect(
    useCallback(() => {
      if (user?.id && !loading) {
        fetchEntries();
      }
    }, [user?.id, loading])
  );

  // ── Auto-analyze ──

  const attemptedIds = React.useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!loading && entries.length > 0 && !isAnalyzing) {
      const pending = entries.filter(e =>
        (!e.is_processed ||
        !e.metadata?.analysis ||
        e.metadata?.analysis?.intent_type === 'content_cluster' ||
        e.metadata?.analysis?.intent_type === 'cluster') &&
        !attemptedIds.current.has(e.id)
      );
      if (pending.length > 0) {
        handleAnalyze(pending, false);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, entries, isAnalyzing]);

  const handleAnalyze = async (pendingItems?: DbEntry[], isManual = true) => {
    const rawUnprocessed = pendingItems || entries.filter(e =>
      !e.is_processed ||
      !e.metadata?.analysis ||
      e.metadata?.analysis?.intent_type === 'content_cluster' ||
      e.metadata?.analysis?.intent_type === 'cluster'
    );
    
    // Filter out already attempted IDs if this is an automatic trigger
    const unprocessed = isManual ? rawUnprocessed : rawUnprocessed.filter(e => !attemptedIds.current.has(e.id));

    if (unprocessed.length === 0) {
      if (isManual) Alert.alert('All Done', 'All entries have already been analyzed!');
      return;
    }

    setIsAnalyzing(true);
    setProgress({ current: 0, total: unprocessed.length });

    for (let i = 0; i < unprocessed.length; i++) {
      const entry = unprocessed[i];
      attemptedIds.current.add(entry.id);
      setProgress({ current: i + 1, total: unprocessed.length });
      try {
        const result = await analyzeContent(entry.value, entry.metadata, entry.content_type);
        const updatedMetadata = { ...(entry.metadata || {}), analysis: result };
        await supabase
          .from('shared_entries')
          .update({ is_processed: true, metadata: updatedMetadata })
          .eq('id', entry.id)
          .eq('user_id', user?.id);
      } catch (err) {
        console.error(`Error analyzing entry ${entry.id}:`, err);
        // Auto-resolve failed queries to prevent them from getting stuck in a ghost-queue
        const fallbackAnalysis = {
           intent_type: 'general',
           title: entry.metadata?.title || 'Saved Link',
           summary: 'Analysis failed. The link was saved but AI categorization could not complete.',
           tags: ['uncategorized']
        };
        const updatedMetadata = { ...(entry.metadata || {}), analysis: fallbackAnalysis };
        await supabase
          .from('shared_entries')
          .update({ is_processed: true, metadata: updatedMetadata })
          .eq('id', entry.id)
          .eq('user_id', user?.id);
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

  const recentItems = useMemo(() => analyzedEntries.slice(0, 4), [analyzedEntries]);

  const upcomingEvent = useMemo(() => {
    const now = new Date();
    // Start of "today" (midnight)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const events = analyzedEntries
      .filter(item => {
        if (item.analysis.intent_type !== 'event') return false;
        const dateStr = item.analysis.time_sensitive?.start_date || item.analysis.time_sensitive?.deadline;
        if (!dateStr) return false;

        // Show if it's today or in the future
        return new Date(dateStr) >= today;
      })
      .sort((a, b) => {
        const dA = a.analysis.time_sensitive?.start_date || a.analysis.time_sensitive?.deadline || '';
        const dB = b.analysis.time_sensitive?.start_date || b.analysis.time_sensitive?.deadline || '';
        return new Date(dA).getTime() - new Date(dB).getTime();
      });
    return events[0] || null;
  }, [analyzedEntries]);

  const unprocessedCount = entries.filter(e =>
    !e.is_processed ||
    !e.metadata?.analysis ||
    e.metadata?.analysis?.intent_type === 'content_cluster' ||
    e.metadata?.analysis?.intent_type === 'cluster'
  ).length;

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
        <Image
          source={require('@/assets/images/logo.png')}
          style={{ width: 100, height: 100, marginBottom: 20 }}
          resizeMode="contain"
        />
        <ActivityIndicator size="large" color="#4285F4" />
        <Text style={styles.loadingText}>Loading SaveSense...</Text>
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
              filteredEntries.map((item, idx) => (
                <CompactCard
                  key={idx}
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

            {/* (Analyze Button has been removed to ensure seamless automation) */}

            {/* ─── AI Analysis Banner ─── */}
            {isAnalyzing && (
              <Animated.View style={[styles.aiBannerContainer, animatedGlowStyle]}>
                 <View style={styles.aiBannerContent}>
                    <Ionicons name="sparkles" size={20} color="#7C4DFF" style={styles.aiBannerIcon} />
                    <View style={styles.aiBannerTextCol}>
                      <Text style={styles.aiBannerTitle}>
                        Smart Analysis in Progress
                      </Text>
                      <Text style={styles.aiBannerSubtitle}>
                        Categorizing {progress.current} of {progress.total} link{progress.total !== 1 ? 's' : ''}...
                      </Text>
                    </View>
                    <ActivityIndicator size="small" color="#7C4DFF" />
                 </View>
                 <View style={styles.aiProgressBarBg}>
                   <View style={[styles.aiProgressBarFill, { width: `${(progress.current / progress.total) * 100}%` }]} />
                 </View>
              </Animated.View>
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
                    <Text style={styles.eventTitle} numberOfLines={1}>
                      {upcomingEvent.analysis.title}
                    </Text>
                    <View style={styles.eventInfoCol}>
                      {upcomingEvent.analysis.time_sensitive?.start_date && (
                        <Text style={styles.eventDate}>
                          <Ionicons name="calendar-outline" size={12} color="#6B7280" />{' '}
                          {formatShortDate(upcomingEvent.analysis.time_sensitive.start_date)}
                        </Text>
                      )}
                      {upcomingEvent.analysis.location?.venue_name && (
                        <View style={styles.eventLocationRow}>
                          <Ionicons name="location-outline" size={12} color="#6B7280" />
                          <Text style={styles.eventLocationText} numberOfLines={1}>
                            {upcomingEvent.analysis.location.venue_name}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.eventCardBottom}>
                    {(upcomingEvent.analysis.time_sensitive?.start_date ||
                      upcomingEvent.analysis.time_sensitive?.deadline) ? (
                      <View style={styles.countdownBadge}>
                        <Ionicons name="time-outline" size={12} color="#D93025" />
                        <Text style={styles.countdownText}>
                          {getCountdown(
                            upcomingEvent.analysis.time_sensitive.start_date ||
                            upcomingEvent.analysis.time_sensitive.deadline!
                          )}
                        </Text>
                      </View>
                    ) : null}

                    <View style={styles.eventRsvpBtn}>
                      <Text style={styles.eventRsvpText}>View Details</Text>
                      <Ionicons name="chevron-forward" size={14} color="#fff" />
                    </View>
                  </View>
                </TouchableOpacity>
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
    width: '100%',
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
    marginTop: 20,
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

  // AI Banner
  aiBannerContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#F3E8FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    overflow: 'hidden',
    shadowColor: '#7C4DFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  aiBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  aiBannerIcon: {
    marginRight: 12,
  },
  aiBannerTextCol: {
    flex: 1,
  },
  aiBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4C1D95',
    marginBottom: 2,
  },
  aiBannerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6D28D9',
    opacity: 0.8,
  },
  aiProgressBarBg: {
    height: 4,
    backgroundColor: '#E9D5FF',
    width: '100%',
  },
  aiProgressBarFill: {
    height: '100%',
    backgroundColor: '#7C4DFF',
    borderRadius: 2,
  },

  // Upcoming Event
  eventCard: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  eventCardTop: {
    marginBottom: 10,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
    lineHeight: 22,
    marginBottom: 4,
  },
  eventInfoCol: {
    gap: 4,
  },
  eventDate: {
    fontSize: 12,
    color: '#6B7280',
    flexDirection: 'row',
    alignItems: 'center',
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
    marginTop: 4,
  },
  eventLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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

  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9AA0A6',
    textAlign: 'center',
    lineHeight: 22,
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
});
