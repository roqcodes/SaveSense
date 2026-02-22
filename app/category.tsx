import CompactCard from '@/components/cards/CompactCard';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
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

const CATEGORY_META: Record<string, { label: string; icon: string; color: string }> = {
    product: { label: 'Products', icon: 'cart', color: '#1A73E8' },
    event: { label: 'Events', icon: 'calendar', color: '#4285F4' },
    food: { label: 'Food & Recipes', icon: 'restaurant', color: '#EA8600' },
    travel: { label: 'Travel', icon: 'airplane', color: '#0F9D58' },
    watchlist: { label: 'Watchlist', icon: 'film', color: '#7C4DFF' },
    general: { label: 'General', icon: 'document-text', color: '#5F6368' },
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_SPACING = 12;
const GRID_ITEM_WIDTH = (SCREEN_WIDTH - (16 * 2) - GRID_SPACING) / 2;

export default function CategoryScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const { type } = useLocalSearchParams<{ type: string }>();
    const meta = CATEGORY_META[type || ''] || CATEGORY_META.general;

    const [items, setItems] = useState<{ id: string; analysis: AnalysisResult; sourceUrl: string; createdAt: string }[]>([]);
    const [activeTab, setActiveTab] = useState<'to-watch' | 'watched'>('to-watch');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const isProductView = type === 'product';

    const fetchData = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from('shared_entries')
                .select('*')
                .eq('user_id', user?.id)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Category fetch error:', error);
                return;
            }

            const results: { id: string; analysis: AnalysisResult; sourceUrl: string; createdAt: string }[] = [];
            (data || []).forEach((entry: DbEntry) => {
                if (entry.metadata?.analysis) {
                    const analysis = entry.metadata.analysis as AnalysisResult;
                    if (analysis.intent_type === type) {
                        results.push({
                            id: entry.id,
                            analysis,
                            sourceUrl: entry.value,
                            createdAt: entry.created_at,
                        });
                    }
                }
            });
            setItems(results);
        } catch (err) {
            console.error('Error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [type]);

    useFocusEffect(
        useCallback(() => {
            if (user?.id) {
                fetchData();
            }
        }, [fetchData, user?.id])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleToggleWatched = async (id: string, currentAnalysis: AnalysisResult) => {
        try {
            const anyAnalysis = currentAnalysis as any;
            const currentIsWatched = anyAnalysis.user_state?.is_watched === true;
            const nextState = !currentIsWatched;

            // Get current entry to preserve other metadata
            const { data: entry, error: fetchError } = await supabase
                .from('shared_entries')
                .select('metadata')
                .eq('id', id)
                .single();

            if (fetchError) throw fetchError;

            const updatedMetadata = {
                ...(entry.metadata || {}),
                analysis: {
                    ...(entry.metadata.analysis || {}),
                    user_state: {
                        ...(entry.metadata.analysis?.user_state || {}),
                        is_watched: nextState
                    }
                }
            };

            const { error: updateError } = await supabase
                .from('shared_entries')
                .update({ metadata: updatedMetadata })
                .eq('id', id);

            if (updateError) throw updateError;

            // Re-fetch to update UI
            fetchData();
        } catch (err) {
            console.error('Toggle watched error in category:', err);
        }
    };

    const renderItem = ({ item }: { item: any }) => {
        if (isProductView) {
            const anyData = item.analysis as any;
            const imageUrl =
                item.analysis.media?.image_url ||
                item.analysis.media?.thumbnail_url ||
                anyData.metadata?.image;

            return (
                <TouchableOpacity
                    style={styles.productCard}
                    onPress={() => router.push({
                        pathname: '/detail',
                        params: {
                            id: item.id,
                            analysis: JSON.stringify(item.analysis),
                            sourceUrl: item.sourceUrl
                        }
                    })}
                    activeOpacity={0.8}
                >
                    <View style={styles.productImageContainer}>
                        {imageUrl ? (
                            <Image source={{ uri: imageUrl }} style={styles.productImage} />
                        ) : (
                            <View style={styles.productImagePlaceholder}>
                                <Ionicons name="cart-outline" size={32} color="#D1D5DB" />
                            </View>
                        )}
                        {item.analysis.product_details?.price && (
                            <View style={styles.priceBadge}>
                                <Text style={styles.priceBadgeText}>{item.analysis.product_details.price}</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.productInfo}>
                        {item.analysis.product_details?.brand && (
                            <Text style={styles.brandText} numberOfLines={1}>{item.analysis.product_details.brand}</Text>
                        )}
                        <Text style={styles.productTitle} numberOfLines={2}>
                            {item.analysis.product_details?.product_name || item.analysis.title}
                        </Text>
                    </View>
                </TouchableOpacity>
            );
        }

        return (
            <CompactCard
                id={item.id}
                data={item.analysis}
                sourceUrl={item.sourceUrl}
                createdAt={item.createdAt}
                onToggleWatched={() => handleToggleWatched(item.id, item.analysis)}
                hideBadge={true}
            />
        );
    };

    const filteredItems = useMemo(() => {
        if (type !== 'watchlist') return items;
        return items.filter(item => {
            const isWatched = (item.analysis as any).user_state?.is_watched === true;
            return activeTab === 'watched' ? isWatched : !isWatched;
        });
    }, [items, activeTab, type]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={meta.color} />
            </View>
        );
    }


    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={20} color="#1A1A2E" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <View style={[styles.headerIconContainer, { backgroundColor: meta.color + '15' }]}>
                        <Ionicons name={meta.icon as any} size={18} color={meta.color} />
                    </View>
                    <View>
                        <Text style={styles.headerTitle}>{meta.label}</Text>
                        <Text style={styles.countText}>{items.length} items collected</Text>
                    </View>
                </View>
                <View style={{ width: 40 }} />
            </View>
            {/* Watchlist Tabs */}
            {type === 'watchlist' && (
                <View style={styles.tabContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'to-watch' && styles.activeTab]}
                        onPress={() => setActiveTab('to-watch')}
                    >
                        <Text style={[styles.tabText, activeTab === 'to-watch' && styles.activeTabText]}>To Watch</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'watched' && styles.activeTab]}
                        onPress={() => setActiveTab('watched')}
                    >
                        <Text style={[styles.tabText, activeTab === 'watched' && styles.activeTabText]}>Watched</Text>
                    </TouchableOpacity>
                </View>
            )}

            {filteredItems.length > 0 ? (
                <FlatList
                    data={filteredItems}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={renderItem}
                    numColumns={isProductView ? 2 : 1}
                    key={isProductView ? 'grid' : 'list'}
                    columnWrapperStyle={isProductView ? styles.columnWrapper : null}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[meta.color]}
                        />
                    }
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <View style={styles.emptyIconCircle}>
                        <Ionicons name={meta.icon as any} size={32} color="#9AA0A6" />
                    </View>
                    <Text style={styles.emptyTitle}>No {meta.label.toLowerCase()} yet</Text>
                    <Text style={styles.emptySubtitle}>
                        Your collected {meta.label.toLowerCase()} will appear here after AI analysis.
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 16,
        gap: 12,
    },
    tab: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    activeTab: {
        backgroundColor: '#7C4DFF',
        borderColor: '#7C4DFF',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    activeTabText: {
        color: '#fff',
    },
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingBottom: 16,
        paddingHorizontal: 20,
        backgroundColor: '#F8F9FB',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    headerCenter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1A1A2E',
    },
    countText: {
        fontSize: 12,
        color: '#9AA0A6',
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 40,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: GRID_SPACING,
    },
    productCard: {
        width: GRID_ITEM_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    productImageContainer: {
        width: '100%',
        height: GRID_ITEM_WIDTH,
        backgroundColor: '#F3F4F6',
        position: 'relative',
    },
    productImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    productImagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    priceBadge: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    priceBadgeText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#1A73E8',
    },
    productInfo: {
        padding: 12,
    },
    brandText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#9AA0A6',
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    productTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1A1A2E',
        lineHeight: 18,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingBottom: 100,
    },
    emptyIconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#F1F3F4',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#9AA0A6',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },
});
