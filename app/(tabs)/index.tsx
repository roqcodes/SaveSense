import CompactCard from '@/components/cards/CompactCard';
import HeroCarousel from '@/components/HeroCarousel';
import { useAuth } from '@/contexts/auth-context';
import { analyzeContent } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';

import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();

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

  // ── Auto-analyze ──

  const hasAutotriggered = React.useRef(false);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('onNewShareSaved', () => {
      hasAutotriggered.current = false;
      fetchEntries();
    });
    return () => sub.remove();
  }, [fetchEntries]);

  useEffect(() => {
    if (!loading && entries.length > 0 && !isAnalyzing && !hasAutotriggered.current) {
      const pending = entries.filter(e =>
        !e.is_processed ||
        !e.metadata?.analysis ||
        e.metadata?.analysis?.intent_type === 'content_cluster' ||
        e.metadata?.analysis?.intent_type === 'cluster'
      );
      if (pending.length > 0) {
        hasAutotriggered.current = true;
        handleAnalyze();
      }
    }
  }, [loading, entries.length, isAnalyzing]);

  const handleAnalyze = async () => {
    const unprocessed = entries.filter(e =>
      !e.is_processed ||
      !e.metadata?.analysis ||
      e.metadata?.analysis?.intent_type === 'content_cluster' ||
      e.metadata?.analysis?.intent_type === 'cluster'
    );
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
          .eq('id', entry.id)
          .eq('user_id', user?.id);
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
      <BlurView
        intensity={90}
        tint="light"
        style={[styles.searchHeader, { paddingTop: insets.top }]}
      >
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#1A1A2E" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search resources, events..."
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
      </BlurView>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4285F4']}
            progressViewOffset={20}
          />
        }
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        <View style={[styles.heroWrapper, { paddingTop: insets.top + 70 }]}>
          <View style={styles.heroBackground}>
            <Image
              source={require('@/assets/images/background.png')}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={300}
            />
            {/* Logout button removed per request */}

            <Text style={styles.welcomeSub}>Welcome Back</Text>
            <Text style={styles.welcomeName}>{getDisplayName()}</Text>

            <TouchableOpacity style={styles.analyseBarWrapper} onPress={handleAnalyze} disabled={isAnalyzing || unprocessedCount === 0}>
              <BlurView intensity={20} tint="systemMaterialLight" style={styles.analyseBar}>
                <View style={styles.analyseBadge}>
                  {isAnalyzing ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.analyseBadgeText}>{unprocessedCount}</Text>
                  )}
                </View>
                <Text style={styles.analyseText}>
                  {isAnalyzing ? 'Analyzing...' : `${unprocessedCount} New saves`}
                </Text>
                {!isAnalyzing && (
                  <View style={styles.analyseActionBtnWrapper}>
                    <BlurView intensity={30} tint="light" style={styles.analyseActionBtnBlur}>
                      <Text style={styles.analyseActionBtnText}>Analyse Now</Text>
                    </BlurView>
                  </View>
                )}
              </BlurView>
            </TouchableOpacity>

            <HeroCarousel items={recentItems} />
          </View>
        </View>

        {/* ─── Bento Categories ─── */}
        <View style={styles.bentoGrid}>
          {BENTO_CATEGORIES.map(cat => {
            const count = analyzedEntries.filter(
              e => e.analysis.intent_type === cat.id
            ).length;
            return (
              <TouchableOpacity
                key={cat.id}
                style={styles.bentoItem}
                onPress={() => router.push({ pathname: '/category', params: { type: cat.id } })}
                activeOpacity={0.7}
              >
                <View style={styles.bentoItemInner}>
                  <LinearGradient
                    colors={[cat.color, '#FFFFFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={[styles.bentoIconWrapper, { backgroundColor: 'rgba(255,255,255,0.8)' }]}>
                    <Ionicons name={cat.icon as any} size={24} color={cat.accent} />
                  </View>
                  <Text style={styles.bentoLabel}>{cat.label}</Text>
                </View>
                {count > 0 && (
                  <View style={styles.bentoBadge}>
                    <Text style={styles.bentoBadgeText}>{count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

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
                      {formatShortDate(upcomingEvent.analysis.time_sensitive.start_date || '')}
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
                        upcomingEvent.analysis.time_sensitive.deadline || ''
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
      </ScrollView>

      {/* ─── Search Overlay ─── */}
      {searchQuery.trim().length > 0 && (
        <Animated.View
          entering={FadeIn.duration(400)}
          exiting={FadeOut.duration(300)}
          style={[styles.searchOverlay, { paddingTop: insets.top + 72 }]}
        >
          <BlurView intensity={100} tint="light" style={StyleSheet.absoluteFill} />
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.searchOverlayScroll}
          >
            <Animated.Text
              entering={FadeIn.delay(100)}
              style={styles.sectionTitle}
            >
              Search Results ({filteredEntries.length})
            </Animated.Text>
            {filteredEntries.length > 0 ? (
              filteredEntries.map((item, idx) => (
                <Animated.View
                  key={item.id}
                  entering={FadeIn.delay(150 + idx * 40).duration(400)}
                  layout={LinearTransition}
                >
                  <CompactCard
                    id={item.id}
                    data={item.analysis}
                    sourceUrl={item.sourceUrl}
                    createdAt={item.createdAt}
                  />
                </Animated.View>
              ))
            ) : (
              <Animated.View
                entering={FadeIn.delay(200)}
                style={styles.noResultsContainer}
              >
                <Ionicons name="search" size={48} color="#D1D5DB" />
                <Text style={styles.noResultsText}>No results for "{searchQuery}"</Text>
                <Text style={styles.noResultsSub}>Try different keywords or tags</Text>
              </Animated.View>
            )}
          </ScrollView>
        </Animated.View>
      )}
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

  // Hero Section
  heroWrapper: {
    paddingHorizontal: 10,
  },
  heroBackground: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingTop: 80, // Slightly reduced to compensate for being lower
    paddingBottom: 10, // Exactly match left and right horizontal visual margin of slider
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  heroBackgroundImage: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  heroTopBar: {
    alignItems: 'flex-end',
    marginBottom: 8,
    paddingHorizontal: 24, // 14 inner + 10 margin
  },
  logoutIconBtn: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: 8,
    borderRadius: 24,
  },
  welcomeSub: {
    marginTop: 24,
    paddingHorizontal: 24,
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '300', // Elegance profile match
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: 1.5,
    opacity: 0.9,
  },
  welcomeName: {
    paddingHorizontal: 24,
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '400', // Sleek modern balance
    textAlign: 'center',
    marginBottom: 72,
    letterSpacing: 0.5,
  },
  analyseBarWrapper: {
    borderRadius: 30,
    marginBottom: 10,
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
    backgroundColor: 'transparent',
  },
  analyseBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  analyseBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  analyseBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  analyseText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  analyseActionBtnWrapper: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  analyseActionBtnBlur: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    overflow: 'hidden',
  },
  analyseActionBtnText: {
    color: '#1A1A1A',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },


  searchHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginHorizontal: 20,
    marginVertical: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F8F9FB',
    zIndex: 90,
  },
  searchOverlayScroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 10,
  },
  noResultsSub: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A2E',
    fontWeight: '500',
    padding: 0,
  },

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
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  bentoItemInner: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bentoIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bentoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1A1A2E',
    letterSpacing: 0.3,
  },
  bentoBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    zIndex: 10,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#D93025',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    shadowColor: '#D93025',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  bentoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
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
