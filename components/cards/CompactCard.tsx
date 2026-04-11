import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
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
            {/* Image Section with Masked Fade */}
            <View style={styles.imageContainer}>
                <View style={styles.imageWrapper}>
                    <MaskedView
                        style={{ flex: 1 }}
                        maskElement={
                            <LinearGradient
                                colors={['rgba(0,0,0,1)', 'rgba(0,0,0,1)', 'rgba(0,0,0,0)']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={StyleSheet.absoluteFill}
                            />
                        }
                    >
                        {imageUrl ? (
                            <Image source={{ uri: imageUrl }} style={styles.thumb} resizeMode="cover" />
                        ) : (
                            <View style={[styles.thumb, styles.placeholderThumb]}>
                                <Ionicons name={intentIcon as any} size={24} color={intentColor + '60'} />
                            </View>
                        )}
                    </MaskedView>
                </View>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {/* Float Badge above Title */}
                <View style={styles.topRow}>
                    {!hideBadge && (
                        <View style={[styles.intentBadge, { backgroundColor: intentColor + '20' }]}>
                            <Text style={[styles.intentText, { color: intentColor }]}>
                                {data.intent_type.replace('_', ' & ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Title */}
                <Text style={styles.title} numberOfLines={1}>
                    {data.product_details?.product_name || data.title}
                </Text>

                {/* Subtitle Row with Icon */}
                <View style={styles.subtitleRow}>
                    <Ionicons 
                        name={(intentIcon + '-outline') as any} 
                        size={12} 
                        color="#9AA0A6" 
                    />
                    <Text style={styles.subtitleText} numberOfLines={1}>
                        {data.product_details?.brand || data.intent_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        {data.product_details?.price ? ` • ${data.product_details.price}` : ''}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 12,
        height: 100,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 4,
    },
    imageContainer: {
        width: 120,
        height: '100%',
        padding: 6,
    },
    imageWrapper: {
        flex: 1,
        borderLeftWidth: 1,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(0,0,0,0.08)',
        borderRadius: 14,
        overflow: 'hidden',
    },
    thumb: {
        width: '100%',
        height: '100%',
        borderRadius: 14, // Inner rounding
        backgroundColor: '#f0f1f3',
    },
    placeholderThumb: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        paddingLeft: 4, // More space for text to breathe near fade
        paddingRight: 16,
        justifyContent: 'center',
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    intentBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    intentText: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    title: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1A1A2E',
        lineHeight: 20,
    },
    subtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 4,
    },
    subtitleText: {
        fontSize: 13,
        color: '#6B7280',
        fontWeight: '500',
        flex: 1,
    },
});

export default CompactCard;
