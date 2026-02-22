import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    NativeScrollEvent,
    NativeSyntheticEvent,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_PADDING = 20;
const ITEM_GAP = 20;
const ITEM_WIDTH = SCREEN_WIDTH - (CAROUSEL_PADDING * 2);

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
    const flatListRef = useRef<FlatList>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isPaused = useRef(false);

    const goToSlide = useCallback((index: number) => {
        flatListRef.current?.scrollToIndex({
            index,
            animated: true,
        });
        setCurrentIndex(index);
    }, []);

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

    const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const x = event.nativeEvent.contentOffset.x;
        const index = Math.round(x / (ITEM_WIDTH + ITEM_GAP));
        if (index !== currentIndex) {
            setCurrentIndex(index);
        }
    };

    const handleScrollBeginDrag = () => {
        isPaused.current = true;
    };

    const handleScrollEndDrag = () => {
        isPaused.current = false;
    };

    const renderItem = ({ item }: { item: SlideshowItem }) => {
        const { analysis } = item;
        const anyData = analysis as any;
        const imageUrl =
            analysis.media?.image_url ||
            analysis.media?.thumbnail_url ||
            anyData.metadata?.image ||
            anyData.metadata?.mediaUrl;

        const intentColor = INTENT_COLORS[analysis.intent_type] || '#5F6368';
        const intentIcon = INTENT_ICONS[analysis.intent_type] || 'document-text';

        const getPlatformIcon = (url: string) => {
            const lower = url.toLowerCase();
            if (lower.includes('instagram')) return PLATFORM_ICONS.instagram;
            if (lower.includes('twitter') || lower.includes('x.com')) return PLATFORM_ICONS.twitter;
            if (lower.includes('reddit')) return PLATFORM_ICONS.reddit;
            if (lower.includes('youtube') || lower.includes('youtu.be')) return PLATFORM_ICONS.youtube;
            return null;
        };

        const platformIcon = getPlatformIcon(item.sourceUrl || '');

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => {
                    router.push({
                        pathname: '/detail',
                        params: {
                            analysis: JSON.stringify(item.analysis),
                            sourceUrl: item.sourceUrl,
                        },
                    });
                }}
            >
                <View style={styles.slideContent}>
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

                        <Text style={styles.summary} numberOfLines={2}>
                            {analysis.summary}
                        </Text>

                        {/* Deadline Indicator for Events */}
                        {analysis.intent_type === 'event' && analysis.time_sensitive?.deadline && (
                            <View style={styles.deadlineIndicator}>
                                <Ionicons name="alarm-outline" size={12} color="#D93025" />
                                <Text style={styles.deadlineIndicatorText}>
                                    Deadline: {new Date(analysis.time_sensitive.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    if (items.length === 0) return null;

    return (
        <View style={styles.mainContainer}>
            <FlatList
                ref={flatListRef}
                data={items}
                renderItem={renderItem}
                horizontal
                pagingEnabled={false}
                snapToInterval={ITEM_WIDTH + ITEM_GAP}
                snapToAlignment="start"
                decelerationRate="fast"
                disableIntervalMomentum
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onMomentumScrollEnd}
                onScrollBeginDrag={handleScrollBeginDrag}
                onScrollEndDrag={handleScrollEndDrag}
                keyExtractor={(_, index) => index.toString()}
                ItemSeparatorComponent={() => <View style={{ width: ITEM_GAP }} />}
                getItemLayout={(_, index) => ({
                    length: ITEM_WIDTH + ITEM_GAP,
                    offset: (ITEM_WIDTH + ITEM_GAP) * index,
                    index,
                })}
                style={styles.flatList}
                contentContainerStyle={styles.flatListContent}
            />

            {/* Pagination dots */}
            {items.length > 1 && (
                <View style={styles.dotsContainer}>
                    {items.map((_, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => goToSlide(index)}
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
    mainContainer: {
        width: '100%',
        paddingBottom: 8, // Ensure shadow isn't clipped
    },
    flatList: {
        width: '100%',
    },
    flatListContent: {
        paddingHorizontal: CAROUSEL_PADDING,
        paddingBottom: 12, // Space for shadow
    },
    card: {
        width: ITEM_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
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
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 0,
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
    deadlineIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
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

export default SlideshowCarousel;

