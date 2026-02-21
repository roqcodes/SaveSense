import CompactCard from '@/components/cards/CompactCard';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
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

export default function CategoryScreen() {
    const router = useRouter();
    const { type } = useLocalSearchParams<{ type: string }>();
    const meta = CATEGORY_META[type || ''] || CATEGORY_META.general;

    const [items, setItems] = useState<{ id: string; analysis: AnalysisResult; sourceUrl: string; createdAt: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from('shared_entries')
                .select('*')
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

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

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
                    <Ionicons name="arrow-back" size={22} color="#1A1A2E" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Ionicons name={meta.icon as any} size={20} color={meta.color} />
                    <Text style={styles.headerTitle}>{meta.label}</Text>
                </View>
                <Text style={styles.countText}>{items.length} items</Text>
            </View>

            {items.length > 0 ? (
                <FlatList
                    data={items}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={({ item }) => (
                        <CompactCard
                            id={item.id}
                            data={item.analysis}
                            sourceUrl={item.sourceUrl}
                            createdAt={item.createdAt}
                        />
                    )}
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
                    <Ionicons name={meta.icon as any} size={56} color="#D1D5DB" />
                    <Text style={styles.emptyTitle}>No {meta.label.toLowerCase()} yet</Text>
                    <Text style={styles.emptySubtitle}>
                        Share content from other apps and it will appear here after analysis.
                    </Text>
                </View>
            )}
        </View>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 56,
        paddingBottom: 12,
        paddingHorizontal: 16,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerCenter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    countText: {
        fontSize: 13,
        color: '#9AA0A6',
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 40,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingBottom: 100,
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
