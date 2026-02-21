import AnalysisDashboard from '@/components/analysis/AnalysisDashboard';
import { useAuth } from '@/contexts/auth-context';
import { analyzeContent } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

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

export default function AnalysisScreen() {
  const { session, user } = useAuth();
  const [entries, setEntries] = useState<DbEntry[]>([]);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const [refreshing, setRefreshing] = useState(false);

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

  // AUTO-ANALYZE when app opens
  const hasAutotriggered = React.useRef(false);
  useEffect(() => {
    if (!loading && entries.length > 0 && !isAnalyzing && !hasAutotriggered.current) {
      const pending = entries.filter(e => !e.is_processed || !e.metadata?.analysis);
      if (pending.length > 0) {
        console.log('[AutoAnalyze] Found pending entries, starting analysis...');
        hasAutotriggered.current = true;
        handleAnalyze();
      }
    }
  }, [loading, entries.length, isAnalyzing]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const getDisplayName = () => {
    if (user?.user_metadata?.full_name) return user.user_metadata.full_name;
    if (user?.user_metadata?.name) return user.user_metadata.name;
    if (user?.email) return user.email.split('@')[0];
    return 'User';
  };

  const getAvatarUrl = () => {
    return user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;
  };

  // Auto-analyze unprocessed entries when they are available
  const handleAnalyze = async () => {
    // TREAT entries without analysis data as unprocessed, regardless of flag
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
        console.log(`Analyzing entry ${i + 1}/${unprocessed.length}: ${entry.value.substring(0, 50)}...`);

        const result = await analyzeContent(
          entry.value,
          entry.metadata,
          entry.content_type
        );

        // Mark as processed and save analysis in Supabase
        const updatedMetadata = {
          ...(entry.metadata || {}),
          analysis: result
        };

        const { error } = await supabase
          .from('shared_entries')
          .update({
            is_processed: true,
            metadata: updatedMetadata
          })
          .eq('id', entry.id);

        if (error) {
          console.error('Error updating entry:', error);
        }
      } catch (err) {
        console.error(`Error analyzing entry ${entry.id}:`, err);
      }
    }

    setIsAnalyzing(false);

    // Refresh entries to get updated data from DB
    fetchEntries();
  };

  // Load analyzed results from entries that have metadata.analysis
  useEffect(() => {
    const loadExistingAnalysis = () => {
      const existingResults: AnalysisResult[] = [];
      entries.forEach(entry => {
        if (entry.metadata?.analysis) {
          existingResults.push(entry.metadata.analysis as AnalysisResult);
        }
      });
      console.log('Detected analyzed results:', existingResults.length);
      setAnalysisResults(existingResults);
    };

    loadExistingAnalysis();
  }, [entries]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4285F4" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  // Count entries that don't have analysis yet
  const unprocessedCount = entries.filter(e => !e.is_processed || !e.metadata?.analysis).length;

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={styles.headerContainer}>
        <View style={styles.profileRow}>
          <View style={styles.profileInfo}>
            {getAvatarUrl() ? (
              <Image source={{ uri: getAvatarUrl()! }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={24} color="#fff" />
              </View>
            )}
            <View style={styles.greetingContainer}>
              <Text style={styles.greetingText}>Insights for</Text>
              <Text style={styles.nameText}>{getDisplayName()}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={22} color="#D93025" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{entries.length}</Text>
            <Text style={styles.statLabel}>Captured</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{analysisResults.length}</Text>
            <Text style={styles.statLabel}>Analyzed</Text>
          </View>
          <View style={[styles.statCard, unprocessedCount > 0 && styles.statCardPending]}>
            <Text style={[styles.statNumber, unprocessedCount > 0 && styles.statNumberPending]}>
              {unprocessedCount}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      </View>

      {/* Dashboard Section with Scroll/Refresh */}
      <View style={{ flex: 1 }}>
        {/* Analyze Button */}
        {unprocessedCount > 0 && !isAnalyzing && (
          <TouchableOpacity style={styles.analyzeButton} onPress={handleAnalyze}>
            <Ionicons name="sparkles" size={20} color="#fff" />
            <Text style={styles.analyzeButtonText}>
              Analyze {unprocessedCount} New {unprocessedCount === 1 ? 'Entry' : 'Entries'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Analyzing Progress */}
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

        {/* Dashboard */}
        {analysisResults.length > 0 ? (
          <View style={{ flex: 1 }}>
            <AnalysisDashboard
              data={analysisResults}
              onRefresh={onRefresh}
              refreshing={refreshing}
            />
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="analytics-outline" size={64} color="#DADCE0" />
            <Text style={styles.emptyTitle}>Insights Dashboard</Text>
            <Text style={styles.emptySubtitle}>
              {unprocessedCount > 0
                ? `You have ${unprocessedCount} entries waiting for AI analysis.`
                : 'Share content from other apps to see AI-powered insights here.'}
            </Text>
            <TouchableOpacity style={{ marginTop: 20 }} onPress={onRefresh}>
              <Text style={{ color: '#4285F4', fontWeight: '600' }}>Check for local updates</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F8FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#5F6368',
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingContainer: {
    marginLeft: 12,
  },
  greetingText: {
    fontSize: 14,
    color: '#5F6368',
  },
  nameText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#202124',
  },
  logoutButton: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#FCE8E6',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statCardPending: {
    backgroundColor: '#FFF8E1',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#202124',
  },
  statNumberPending: {
    color: '#F9AB00',
  },
  statLabel: {
    fontSize: 12,
    color: '#5F6368',
    marginTop: 4,
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 16,
    gap: 8,
    shadowColor: '#4285F4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  progressContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#5F6368',
    fontWeight: '600',
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#E8EAED',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4285F4',
    borderRadius: 3,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3C4043',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9AA0A6',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
