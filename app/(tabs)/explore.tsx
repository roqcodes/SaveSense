import CompactCard from '@/components/cards/CompactCard';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { Alert } from 'react-native';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';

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

export default function SavedScreen() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  const openSwipeableRef = React.useRef<any>(null);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('shared_entries')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id);

      if (error) {
        Alert.alert('Error', 'Failed to delete entry');
        return;
      }

      setEntries(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  const renderRightActions = (id: string) => {
    return (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => handleDeleteEntry(id)}
      >
        <Ionicons name="trash" size={24} color="#D93025" />
        <Text style={styles.deleteActionText}>Delete</Text>
      </TouchableOpacity>
    );
  };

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

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTopRow}>
        <Text style={styles.headerTitle}>Saved Content</Text>

      </View>
      <View style={styles.statsRow}>
        <View style={styles.statBadge}>
          <Text style={styles.statValue}>{analyzedEntries.length}</Text>
          <Text style={styles.statLabel}>Items</Text>
        </View>
        <Text style={styles.headerSubtitle}>Everything you've captured and analyzed</Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Ionicons name="bookmark-outline" size={32} color="#9AA0A6" />
      </View>
      <Text style={styles.emptyTitle}>Your library is empty</Text>
      <Text style={styles.emptySubtitle}>
        Share content from other apps to see AI-powered analysis here.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4285F4" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const content = item.metadata?.analysis ? (
              <View style={styles.cardWrapper}>
                <CompactCard
                  id={item.id}
                  data={item.metadata.analysis}
                  sourceUrl={item.value}
                  createdAt={item.created_at}
                />
              </View>
            ) : (
              <View style={styles.cardWrapper}>
                <View style={styles.pendingCard}>
                  <View style={styles.pendingThumb}>
                    <Ionicons name="time-outline" size={24} color="#9AA0A6" />
                  </View>
                  <View style={styles.pendingContent}>
                    <Text style={styles.pendingTitle} numberOfLines={1}>
                      {item.metadata?.title || item.metadata?.ogTitle || item.value}
                    </Text>
                    <Text style={styles.pendingBadge}>Processing analysis...</Text>
                  </View>
                </View>
              </View>
            );

            let swipeableRef: any = null;
            return (
              <Swipeable
                ref={ref => {
                  swipeableRef = ref;
                }}
                onSwipeableWillOpen={() => {
                  if (openSwipeableRef.current && openSwipeableRef.current !== swipeableRef) {
                    openSwipeableRef.current.close();
                  }
                  openSwipeableRef.current = swipeableRef;
                }}
                renderRightActions={() => renderRightActions(item.id)}
                friction={1.5}
                rightThreshold={30}
              >
                {content}
              </Swipeable>
            );
          }}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4285F4']} />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GestureHandlerRootView>
  );
}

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
  listContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  saveHeaderButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A1A2E',
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1A73E8',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
  },
  cardWrapper: {
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  pendingCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  pendingThumb: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pendingContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  pendingBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9AA0A6',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 120,
    paddingHorizontal: 50,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F1F3F4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9AA0A6',
    textAlign: 'center',
    lineHeight: 22,
  },
  deleteAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
    paddingRight: 20,
  },
  deleteActionText: {
    color: '#D93025',
    fontSize: 9,
    fontWeight: '700',
    marginTop: 2,
  },
});

