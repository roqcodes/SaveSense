import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CompactCardProps {
    id: string;
    data: AnalysisResult;
    sourceUrl?: string;
    createdAt?: string;
    onToggleWatched?: () => void;
    hideBadge?: boolean;
}

const INTENT_COLORS: Record<string, string> = {
    product: '#1A73E8',
    event: '#4285F4',
    food: '#EA8600',
    travel: '#0F9D58',
    watchlist: '#7C4DFF',
    general: '#5F6368',
};

const INTENT_ICONS: Record<string, string> = {
    product: 'cart',
    event: 'calendar',
    food: 'restaurant',
    travel: 'airplane',
    watchlist: 'film',
    general: 'document-text',
};

const CompactCard: React.FC<CompactCardProps> = ({ id, data, sourceUrl, createdAt, onToggleWatched, hideBadge }) => {
    const router = useRouter();
    const anyData = data as any;

    const imageUrl =
        data.media?.image_url ||
        data.media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const intentColor = INTENT_COLORS[data.intent_type] || '#5F6368';
    const intentIcon = INTENT_ICONS[data.intent_type] || 'document-text';

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / 86400000);
        if (diffDays < 1) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const handleViewMore = () => {
        router.push({
            pathname: '/detail',
            params: {
                id,
                analysis: JSON.stringify(data),
                sourceUrl: sourceUrl || '',
            },
        });
    };

    return (
        <TouchableOpacity style={styles.card} onPress={handleViewMore} activeOpacity={0.7}>
            {/* Image / Placeholder */}
            {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.thumb} resizeMode="cover" />
            ) : (
                <View style={[styles.thumb, styles.placeholderThumb]}>
                    <Ionicons name={intentIcon as any} size={24} color={intentColor + '60'} />
                </View>
            )}

            {/* Content */}
            <View style={styles.content}>
                {/* Top row: intent badge + date */}
                <View style={styles.topRow}>
                    {!hideBadge && (
                        <View style={[styles.intentBadge, { backgroundColor: intentColor + '15' }]}>
                            <Ionicons name={intentIcon as any} size={10} color={intentColor} />
                            <Text style={[styles.intentText, { color: intentColor }]}>
                                {data.intent_type.replace('_', ' ').toUpperCase()}
                            </Text>
                        </View>
                    )}
                    {createdAt && (
                        <Text style={styles.dateText}>{formatDate(createdAt)}</Text>
                    )}
                </View>

                {/* Title */}
                <Text style={styles.title} numberOfLines={1}>
                    {data.product_details?.product_name || data.title}
                </Text>

                {/* Product Meta (Brand & Price) */}
                {data.intent_type === 'product' && (data.product_details?.brand || data.product_details?.price) && (
                    <View style={styles.productMetaRow}>
                        {data.product_details.brand && (
                            <View style={styles.brandBadge}>
                                <Text style={styles.brandText}>{data.product_details.brand}</Text>
                            </View>
                        )}
                        {data.product_details.price && (
                            <Text style={styles.priceText}>{data.product_details.price}</Text>
                        )}
                    </View>
                )}

                {/* Summary */}
                <Text style={styles.summary} numberOfLines={data.intent_type === 'product' ? 1 : 2}>
                    {data.summary}
                </Text>

                {/* Watchlist Quick Action */}
                {data.intent_type === 'watchlist' && onToggleWatched && (
                    <TouchableOpacity
                        style={[
                            styles.watchedToggle,
                            anyData.user_state?.is_watched ? styles.watchedToggleActive : styles.watchedToggleInactive
                        ]}
                        onPress={(e) => {
                            e.stopPropagation();
                            onToggleWatched();
                        }}
                        activeOpacity={0.6}
                    >
                        <Ionicons
                            name={anyData.user_state?.is_watched ? "checkmark-done-circle" : "checkmark-circle-outline"}
                            size={14}
                            color={anyData.user_state?.is_watched ? "#7C4DFF" : "#9AA0A6"}
                        />
                        <Text style={[
                            styles.watchedToggleText,
                            { color: anyData.user_state?.is_watched ? "#7C4DFF" : "#6B7280" }
                        ]}>
                            {anyData.user_state?.is_watched ? 'Watched' : 'Mark as Watched'}
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Deadline Indicator for Events */}
                {data.intent_type === 'event' && data.time_sensitive?.deadline && (
                    <View style={styles.deadlineIndicator}>
                        <Ionicons name="alarm-outline" size={12} color="#D93025" />
                        <Text style={styles.deadlineIndicatorText}>
                            Deadline: {new Date(data.time_sensitive.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 14,
        marginBottom: 10,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    thumb: {
        width: 72,
        height: 72,
        borderRadius: 10,
        backgroundColor: '#f0f1f3',
    },
    placeholderThumb: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'center',
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    intentBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        gap: 3,
    },
    intentText: {
        fontSize: 8,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    dateText: {
        fontSize: 11,
        color: '#9AA0A6',
        fontWeight: '500',
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 2,
    },
    summary: {
        fontSize: 12,
        color: '#6B7280',
        lineHeight: 16,
        marginBottom: 6,
    },
    tagsRow: {
        flexDirection: 'row',
        gap: 4,
    },
    productMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginVertical: 4,
    },
    brandBadge: {
        backgroundColor: '#F1F3F4',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    brandText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#5F6368',
        textTransform: 'uppercase',
    },
    priceText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1A73E8',
    },
    tagPill: {
        backgroundColor: '#F0F1F3',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    tagText: {
        fontSize: 10,
        color: '#5F6368',
        fontWeight: '600',
    },
    watchedToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 8,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        alignSelf: 'flex-start',
        borderWidth: 1,
    },
    watchedToggleInactive: {
        backgroundColor: '#F9FAFB',
        borderColor: '#E5E7EB',
    },
    watchedToggleActive: {
        backgroundColor: '#F3E5F5',
        borderColor: '#EDE7F6',
    },
    watchedToggleText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.1,
    },
    deadlineIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 6,
        backgroundColor: '#FCE8E6',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        alignSelf: 'flex-start',
    },
    deadlineIndicatorText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#D93025',
    },
});

export default CompactCard;
