import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  RefreshControl,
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

export default function SavedScreen() {
  const [entries, setEntries] = useState<DbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEntries = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('shared_entries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching entries:', error);
        Alert.alert('Error', 'Failed to load entries');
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

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getContentIcon = (contentType: string) => {
    switch (contentType) {
      case 'weburl': return 'link-outline';
      case 'image': return 'image-outline';
      case 'text': return 'document-text-outline';
      default: return 'ellipse-outline';
    }
  };

  const getContentColor = (contentType: string) => {
    switch (contentType) {
      case 'weburl': return '#4285F4';
      case 'image': return '#0F9D58';
      case 'text': return '#F4B400';
      default: return '#5F6368';
    }
  };

  const handleOpenUrl = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };

  const renderEntry = ({ item }: { item: DbEntry }) => {
    const metadata = item.metadata || {};
    const title = metadata.title || metadata.ogTitle || item.value;
    const description = metadata.description || metadata.ogDescription || '';
    const imageUrl = metadata.imageUrl || metadata.ogImage || metadata.image || null;
    const isUrl = item.content_type === 'weburl';

    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => isUrl ? handleOpenUrl(item.value) : null}
        activeOpacity={isUrl ? 0.7 : 1}
      >
        {imageUrl && (
          <Image source={{ uri: imageUrl }} style={styles.entryImage} resizeMode="cover" />
        )}
        <View style={styles.entryContent}>
          <View style={styles.entryHeader}>
            <View style={[styles.typeBadge, { backgroundColor: getContentColor(item.content_type) + '20' }]}>
              <Ionicons
                name={getContentIcon(item.content_type) as any}
                size={12}
                color={getContentColor(item.content_type)}
              />
              <Text style={[styles.typeText, { color: getContentColor(item.content_type) }]}>
                {item.content_type.toUpperCase()}
              </Text>
            </View>
            {item.platform && (
              <Text style={styles.platformText}>{item.platform}</Text>
            )}
            <Text style={styles.timeText}>{formatDate(item.created_at)}</Text>
          </View>

          <Text style={styles.entryTitle} numberOfLines={2}>
            {title}
          </Text>

          {description ? (
            <Text style={styles.entryDescription} numberOfLines={2}>
              {description}
            </Text>
          ) : null}

          {item.is_processed && (
            <View style={styles.processedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#0F9D58" />
              <Text style={styles.processedText}>Analyzed</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Saved Content</Text>
      <Text style={styles.headerSubtitle}>{entries.length} items captured</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="bookmark-outline" size={64} color="#DADCE0" />
      <Text style={styles.emptyTitle}>Nothing saved yet</Text>
      <Text style={styles.emptySubtitle}>
        Recent saves from other apps will appear here automatically.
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
    <View style={styles.container}>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4285F4']} />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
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
  },
  listContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#202124',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#5F6368',
    marginTop: 4,
  },
  entryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  entryImage: {
    width: '100%',
    height: 160,
    backgroundColor: '#f0f0f0',
  },
  entryContent: {
    padding: 16,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  platformText: {
    fontSize: 11,
    color: '#9AA0A6',
    fontWeight: '600',
  },
  timeText: {
    fontSize: 11,
    color: '#9AA0A6',
    marginLeft: 'auto',
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#202124',
    marginBottom: 4,
  },
  entryDescription: {
    fontSize: 13,
    color: '#5F6368',
    lineHeight: 18,
  },
  processedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  processedText: {
    fontSize: 12,
    color: '#0F9D58',
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 40,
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
}) as any;
