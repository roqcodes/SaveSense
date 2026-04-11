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
  View,
} from 'react-native';

import { Image } from 'expo-image';


import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import { Alert, Linking } from 'react-native';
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
  const insets = useSafeAreaInsets();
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

  const renderHeader = () => {
    const avatar = getAvatarUrl();
    const pendingCount = entries.length - analyzedEntries.length;

    return (
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.profileCardWrapper}>
          <View style={styles.profileCard}>
            <Image
              source={require('@/assets/images/background.png')}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={300}
            />
            <View style={styles.profileBanner} />
            
            <TouchableOpacity style={styles.settingsIconTop} onPress={() => Alert.alert('Settings', 'Settings screen coming soon!')}>
              <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.profileContent}>
              <View style={styles.avatarWrapper}>
                {avatar ? (
                  <Image 
                    source={avatar} 
                    style={styles.avatarImgLg} 
                    contentFit="cover" 
                    transition={300} 
                  />
                ) : (
                  <View style={styles.avatarPlaceholderLg}>
                    <Ionicons name="person" size={32} color="#1A1A2E" />
                  </View>
                )}
              </View>

              <Text style={styles.profileNameLg}>{getDisplayName()}</Text>
              <Text style={styles.profileEmailLg}>{user?.email}</Text>

              <BlurView intensity={30} tint="light" style={styles.profileStatsRow}>
                <View style={styles.profileStatItem}>
                  <Text style={styles.profileStatNum}>{analyzedEntries.length}</Text>
                  <Text style={styles.profileStatLabel}>Analyzed</Text>
                </View>
                <View style={styles.profileStatDivider} />
                <View style={styles.profileStatItem}>
                  <Text style={styles.profileStatNum}>{pendingCount}</Text>
                  <Text style={styles.profileStatLabel}>Pending</Text>
                </View>
                <View style={styles.profileStatDivider} />
                <View style={styles.profileStatItem}>
                  <Text style={styles.profileStatNum}>{entries.length}</Text>
                  <Text style={styles.profileStatLabel}>Total Saves</Text>
                </View>
              </BlurView>

              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionBtnWrapper} onPress={() => Alert.alert('Edit', 'Edit profile coming soon!')}>
                  <BlurView intensity={40} tint="light" style={styles.actionBtnBlur}>
                    <Ionicons name="pencil-outline" size={16} color="#1A1A1A" />
                    <Text style={styles.actionBtnText}>Edit Profile</Text>
                  </BlurView>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtnWrapper} onPress={handleSignOut}>
                  <BlurView intensity={40} tint="light" style={[styles.actionBtnBlur, { borderColor: 'rgba(255, 255, 255, 0.8)' }]}>
                    <Ionicons name="log-out-outline" size={16} color="#D93025" />
                    <Text style={[styles.actionBtnText, { color: '#D93025' }]}>Sign Out</Text>
                  </BlurView>
                </TouchableOpacity>
              </View>

              <View style={styles.legalRow}>
                 <TouchableOpacity onPress={() => Linking.openURL('https://roqcodes.in/savesense/privacy-policy')}>
                     <Text style={styles.legalText}>Privacy Policy</Text>
                 </TouchableOpacity>
                 <Text style={styles.legalDot}>•</Text>
                 <TouchableOpacity onPress={() => Linking.openURL('https://roqcodes.in/savesense/terms-conditions')}>
                     <Text style={styles.legalText}>Terms of Service</Text>
                 </TouchableOpacity>
              </View>
              <Text style={styles.versionText}>SaveSense v1.0.0</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>Saved Collection</Text>
          <Text style={styles.headerSubtitleTop}>Your AI-curated hub</Text>
        </View>
      </View>
    );
  };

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
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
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
    paddingBottom: 24,
  },
  profileCardWrapper: {
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  profileCard: {
    borderTopLeftRadius: 52,
    borderTopRightRadius: 52,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  profileCardImage: {
    borderTopLeftRadius: 52,
    borderTopRightRadius: 52,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  profileBanner: {
    height: 80,
    width: '100%',
  },
  profileContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    alignItems: 'center',
  },
  avatarWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -44, // pulls it half-way up into the banner
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  avatarImgLg: {
    width: '100%',
    height: '100%',
    borderRadius: 44,
  },
  avatarPlaceholderLg: {
    width: '100%',
    height: '100%',
    borderRadius: 44,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIconTop: {
    position: 'absolute',
    top: 16,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileNameLg: {
    fontSize: 26,
    fontWeight: '300', // Elegance profile name matching hero
    color: '#FFFFFF',
    marginTop: 16,
    letterSpacing: 0.5,
  },
  profileEmailLg: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '400',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  profileStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.6)', // Frosted acrylic base
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    overflow: 'hidden',
  },
  profileStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  profileStatNum: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  profileStatLabel: {
    fontSize: 11,
    color: '#555',
    fontWeight: '700',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profileStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 12,
    width: '100%',
  },
  actionBtnWrapper: {
    flex: 1,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    backgroundColor: 'transparent',
  },
  actionBtnBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    gap: 8,
    overflow: 'hidden',
  },
  actionBtnText: {
    color: '#1A1A1A',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 8,
  },
  legalText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    textDecorationLine: 'underline',
  },
  legalDot: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  versionText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  headerTopRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#1A1A2E',
    letterSpacing: 0.5,
  },
  headerSubtitleTop: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginTop: 6,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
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

