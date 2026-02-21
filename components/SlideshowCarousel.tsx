import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface SlideshowItem {
    analysis: AnalysisResult;
    sourceUrl: string;
    createdAt: string;
}

interface SlideshowCarouselProps {
    items: SlideshowItem[];
    autoPlayInterval?: number;
}

const INTENT_COLORS: Record<string, string> = {
    product: '#1A73E8',
    event: '#0F9D58',
    food: '#EA8600',
    travel: '#009688',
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

const PLATFORM_ICONS: Record<string, string> = {
    instagram: 'logo-instagram',
    twitter: 'logo-twitter',
    reddit: 'logo-reddit',
    youtube: 'logo-youtube',
};

const SlideshowCarousel: React.FC<SlideshowCarouselProps> = ({
    items,
    autoPlayInterval = 4000,
}) => {
    const router = useRouter();
    const [currentIndex, setCurrentIndex] = useState(0);
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isPaused = useRef(false);

    const goToSlide = useCallback(
        (nextIndex: number) => {
            // Fade out
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start(() => {
                setCurrentIndex(nextIndex);
                // Fade in
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }).start();
            });
        },
        [fadeAnim]
    );

    // Auto-play timer
    useEffect(() => {
        if (items.length <= 1) return;

        timerRef.current = setInterval(() => {
            if (!isPaused.current) {
                const next = (currentIndex + 1) % items.length;
                goToSlide(next);
            }
        }, autoPlayInterval);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [currentIndex, items.length, autoPlayInterval, goToSlide]);

    const handlePressIn = () => {
        isPaused.current = true;
    };

    const handlePressOut = () => {
        isPaused.current = false;
    };

    const handleTap = () => {
        const item = items[currentIndex];
        if (!item) return;
        router.push({
            pathname: '/detail',
            params: {
                analysis: JSON.stringify(item.analysis),
                sourceUrl: item.sourceUrl,
            },
        });
    };

    if (items.length === 0) return null;

    const current = items[currentIndex];
    const { analysis } = current;
    const anyData = analysis as any;

    const imageUrl =
        analysis.media?.image_url ||
        analysis.media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const intentColor = INTENT_COLORS[analysis.intent_type] || '#5F6368';
    const intentIcon = INTENT_ICONS[analysis.intent_type] || 'document-text';

    // Detect platform from sourceUrl
    const getPlatformIcon = (url: string) => {
        const lower = url.toLowerCase();
        if (lower.includes('instagram')) return PLATFORM_ICONS.instagram;
        if (lower.includes('twitter') || lower.includes('x.com')) return PLATFORM_ICONS.twitter;
        if (lower.includes('reddit')) return PLATFORM_ICONS.reddit;
        if (lower.includes('youtube') || lower.includes('youtu.be')) return PLATFORM_ICONS.youtube;
        return null;
    };

    const platformIcon = getPlatformIcon(current.sourceUrl || '');

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={handleTap}
            >
                <Animated.View style={[styles.slideContent, { opacity: fadeAnim }]}>
                    {/* Image area */}
                    <View style={styles.imageSection}>
                        {imageUrl ? (
                            <Image
                                source={{ uri: imageUrl }}
                                style={styles.image}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={[styles.image, styles.placeholderImage]}>
                                <Ionicons
                                    name={intentIcon as any}
                                    size={36}
                                    color={intentColor + '40'}
                                />
                            </View>
                        )}
                        {/* Gradient overlay at bottom of image */}
                        <View style={styles.imageOverlay} />
                    </View>

                    {/* Content area */}
                    <View style={styles.contentArea}>
                        {/* Top row: intent tag + platform */}
                        <View style={styles.metaRow}>
                            <View
                                style={[
                                    styles.intentTag,
                                    { backgroundColor: intentColor + '12' },
                                ]}
                            >
                                <Ionicons
                                    name={intentIcon as any}
                                    size={10}
                                    color={intentColor}
                                />
                                <Text style={[styles.intentTagText, { color: intentColor }]}>
                                    {analysis.intent_type.replace('_', ' ')}
                                </Text>
                            </View>

                            {platformIcon && (
                                <Ionicons
                                    name={platformIcon as any}
                                    size={14}
                                    color="#9AA0A6"
                                />
                            )}
                        </View>

                        {/* Title */}
                        <Text style={styles.title} numberOfLines={1}>
                            {analysis.product_details?.product_name || analysis.title}
                        </Text>

                        {/* Summary */}
                        <Text style={styles.summary} numberOfLines={2}>
                            {analysis.summary}
                        </Text>

                        {/* Tags */}
                        {analysis.tags && analysis.tags.length > 0 && (
                            <View style={styles.tagsRow}>
                                {analysis.tags.slice(0, 3).map((tag, i) => (
                                    <Text key={i} style={styles.tagText}>
                                        #{tag}
                                    </Text>
                                ))}
                            </View>
                        )}
                    </View>
                </Animated.View>
            </TouchableOpacity>

            {/* Pagination dots */}
            {items.length > 1 && (
                <View style={styles.dotsContainer}>
                    {items.map((_, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => {
                                if (index !== currentIndex) goToSlide(index);
                            }}
                        >
                            <View
                                style={[
                                    styles.dot,
                                    index === currentIndex && styles.dotActive,
                                ]}
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        paddingHorizontal: 20,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 2,
    },
    slideContent: {
        flexDirection: 'row',
        height: 140,
    },
    imageSection: {
        width: 130,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        backgroundColor: '#F3F4F6',
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageOverlay: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: 20,
        backgroundColor: 'transparent',
    },
    contentArea: {
        flex: 1,
        padding: 14,
        justifyContent: 'center',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    intentTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 5,
        gap: 3,
    },
    intentTagText: {
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'capitalize',
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 4,
    },
    summary: {
        fontSize: 12,
        color: '#6B7280',
        lineHeight: 17,
        marginBottom: 8,
    },
    tagsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    tagText: {
        fontSize: 11,
        color: '#9AA0A6',
        fontWeight: '600',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        gap: 6,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#D1D5DB',
    },
    dotActive: {
        width: 18,
        borderRadius: 4,
        backgroundColor: '#4285F4',
    },
});

export default SlideshowCarousel;
