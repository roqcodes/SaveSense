import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CompactCardProps {
    data: AnalysisResult;
    sourceUrl?: string;
    createdAt?: string;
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

const CompactCard: React.FC<CompactCardProps> = ({ data, sourceUrl, createdAt }) => {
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
                    <View style={[styles.intentBadge, { backgroundColor: intentColor + '15' }]}>
                        <Ionicons name={intentIcon as any} size={10} color={intentColor} />
                        <Text style={[styles.intentText, { color: intentColor }]}>
                            {data.intent_type.replace('_', ' ').toUpperCase()}
                        </Text>
                    </View>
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

                {/* Tags */}
                {data.tags && data.tags.length > 0 && (
                    <View style={styles.tagsRow}>
                        {data.tags.slice(0, 3).map((tag, index) => (
                            <View key={index} style={styles.tagPill}>
                                <Text style={styles.tagText}>#{tag}</Text>
                            </View>
                        ))}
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
});

export default CompactCard;
