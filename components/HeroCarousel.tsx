import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import MaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    FlatList,
    NativeScrollEvent,
    NativeSyntheticEvent,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Image } from 'expo-image';


const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Total margin around card:
// outer wrap: 10 left + 10 right = 20
// inner pad visually: 10 left + 10 right = 20
// Total = 40
const CARD_WIDTH = SCREEN_WIDTH - 40;
// Slider width is the full width of the hero background container.
// It fills edge-to-edge of the hero (outer padding is 20).
const SLIDER_WIDTH = SCREEN_WIDTH - 20;

interface AnalyzedEntry {
    id: string;
    analysis: AnalysisResult;
    sourceUrl: string;
    createdAt: string;
}

const INTENT_ICONS: Record<string, string> = {
    product: 'cart',
    event: 'calendar',
    food: 'restaurant',
    travel: 'airplane',
    watchlist: 'film',
    general: 'document-text',
};

export default function HeroCarousel({ items }: { items: AnalyzedEntry[] }) {
    const router = useRouter();
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isPaused = useRef(false);

    useEffect(() => {
        if (items.length <= 1) return;
        timerRef.current = setInterval(() => {
            if (!isPaused.current) {
                const next = (currentIndex + 1) % items.length;
                flatListRef.current?.scrollToIndex({ index: next, animated: true });
                setCurrentIndex(next);
            }
        }, 4000);
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [currentIndex, items.length]);

    const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const x = event.nativeEvent.contentOffset.x;
        const index = Math.round(x / SLIDER_WIDTH);
        if (index !== currentIndex) setCurrentIndex(index);
    };

    const handleScrollBeginDrag = () => {
        isPaused.current = true;
    };

    const handleScrollEndDrag = () => {
        isPaused.current = false;
    };

    const formatShortDate = (dateStr: string) => {
        const d = new Date(dateStr);
        const diff = Date.now() - d.getTime();
        const hours = Math.floor(diff / 3600000);
        if (hours < 24) return `${hours || 1}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    if (items.length === 0) {
        return (
            <View style={{ width: SLIDER_WIDTH, alignItems: 'center' }}>
                <View style={[styles.card, { width: CARD_WIDTH }]}>
                    <View style={[StyleSheet.absoluteFill, styles.fallbackBackground]}>
                        <Ionicons name="document-text" size={84} color="#F3F4F6" style={styles.fallbackIcon} />
                        <LinearGradient
                            colors={['#FFFFFF', 'rgba(255,255,255,1)', 'rgba(255,255,255,0)']}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.7 }}
                            style={StyleSheet.absoluteFill}
                        />
                    </View>
                    <View style={styles.cardContentSection}>
                        <View style={styles.textContent}>
                            <Text style={styles.title}>Recent Uploads</Text>
                            <View style={styles.subtitleRow}>
                                <Ionicons name="time-outline" size={14} color="#9E9E9E" />
                                <Text style={styles.subtitle}>No uploads yet</Text>
                            </View>
                        </View>
                    </View>
                    <BlurView intensity={70} tint="light" style={styles.cardBottom}>
                        <View style={styles.priceWrapper}>
                            <Ionicons name="document-text" size={16} color="#1A1A1A" style={{ marginRight: 6 }} />
                            <Text style={styles.price}>Empty</Text>
                        </View>
                        <TouchableOpacity style={styles.textBtn}>
                            <Text style={styles.textBtnText}>Add items</Text>
                            <Ionicons name="chevron-forward" size={16} color="#1A1A1A" />
                        </TouchableOpacity>
                    </BlurView>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                ref={flatListRef}
                data={items}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onMomentumScrollEnd}
                onScrollBeginDrag={handleScrollBeginDrag}
                onScrollEndDrag={handleScrollEndDrag}
                keyExtractor={(item, index) => item.id + index}
                renderItem={({ item }) => {
                    const imageUrl = item.analysis.media?.thumbnail_url || item.analysis.media?.image_url;

                    return (
                        <View style={{ width: SLIDER_WIDTH, alignItems: 'center' }}>
                            <View style={styles.card}>
                                {/* Acrylic Image Background */}
                                {imageUrl ? (
                                    <View style={StyleSheet.absoluteFill}>
                                        <Image
                                            source={imageUrl}
                                            style={styles.cardBackgroundImage}
                                            contentFit="cover"
                                            transition={300}
                                            cachePolicy="disk"
                                        />
                                        <MaskedView
                                            style={styles.cardBackgroundImage}
                                            maskElement={
                                                <LinearGradient
                                                    colors={['rgba(0,0,0,1)', 'rgba(0,0,0,0.6)', 'transparent']}
                                                    locations={[0, 0.5, 0.95]}
                                                    start={{ x: 0, y: 0.5 }}
                                                    end={{ x: 1, y: 0.5 }}
                                                    style={StyleSheet.absoluteFill}
                                                />
                                            }
                                        >
                                            <BlurView intensity={40} style={StyleSheet.absoluteFill} tint="light" />
                                        </MaskedView>
                                        <LinearGradient
                                            colors={['#FFFFFF', '#FFFFFF', 'rgba(255,255,255,0.4)', 'transparent']}
                                            locations={[0, 0.4, 0.75, 1]}
                                            start={{ x: 0, y: 0.5 }}
                                            end={{ x: 1, y: 0.5 }}
                                            style={StyleSheet.absoluteFill}
                                        />
                                    </View>
                                ) : (
                                    <View style={[StyleSheet.absoluteFill, styles.fallbackBackground]}>
                                        <Ionicons name={(INTENT_ICONS[item.analysis.intent_type] || 'document-text') as any} size={84} color="#F3F4F6" style={styles.fallbackIcon} />
                                        <LinearGradient
                                            colors={['#FFFFFF', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0)']}
                                            start={{ x: 0, y: 0.5 }}
                                            end={{ x: 1, y: 0.5 }}
                                            style={StyleSheet.absoluteFill}
                                        />
                                    </View>
                                )}

                                <View style={styles.cardContentSection}>
                                    <View style={styles.textContent}>
                                        <Text style={styles.title} numberOfLines={1}>
                                            {item.analysis.title || 'Unknown Title'}
                                        </Text>
                                        {item.analysis.intent_type === 'event' && (
                                            <View style={styles.subtitleRow}>
                                                <Ionicons name="time-outline" size={14} color="#9E9E9E" />
                                                <Text style={styles.subtitle} numberOfLines={1}>Due in {formatShortDate(item.createdAt)}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>

                                <BlurView intensity={70} tint="light" style={styles.cardBottom}>
                                    <View style={styles.priceWrapper}>
                                        <Ionicons 
                                            name={(INTENT_ICONS[item.analysis.intent_type] || 'document-text') as any} 
                                            size={16} 
                                            color="#1A1A1A" 
                                            style={{ marginRight: 6 }} 
                                        />
                                        <Text style={styles.price}>
                                            {item.analysis.intent_type.replace('_', ' ')}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        style={styles.textBtn}
                                        onPress={() => router.push({
                                            pathname: '/detail',
                                            params: {
                                                analysis: JSON.stringify(item.analysis),
                                                sourceUrl: item.sourceUrl,
                                            }
                                        })}
                                    >
                                        <Text style={styles.textBtnText}>View Details</Text>
                                        <Ionicons name="chevron-forward" size={16} color="#1A1A1A" />
                                    </TouchableOpacity>
                                </BlurView>
                            </View>
                        </View>
                    );
                }}
                style={{ width: SLIDER_WIDTH }}
            />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 8,
        alignItems: 'center',
    },
    card: {
        width: CARD_WIDTH,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderBottomLeftRadius: 30, // Matches hero 40px radius - 10px inner margin
        borderBottomRightRadius: 30,
        minHeight: 160, // Increased height
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 24,
        elevation: 16,
        overflow: 'hidden', // Ensures the absolute image perfectly curves inside
    },
    cardBackgroundImage: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '65%', // Extended width gently so there is ample blur space before edge fade
    },
    fallbackBackground: {
        backgroundColor: '#FCFCFD',
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    fallbackIcon: {
        position: 'absolute',
        right: -10,
        top: '15%',
        opacity: 0.5,
    },
    cardContentSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: 20,
        paddingBottom: 16, // Snug spacing before the frosted footer starts
        flex: 1, // Pushes card bottom down naturally
        zIndex: 2, // Rest over absolute background
    },
    textContent: {
        flex: 1,
        paddingRight: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A1A1A',
        marginBottom: 8,
    },
    subtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    subtitle: {
        fontSize: 13,
        color: '#888',
        marginLeft: 4,
        fontWeight: '500',
    },
    cardBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12, // Reduced height per user block instructions
        backgroundColor: 'rgba(255,255,255,0.4)', // Frosty white base tint
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.7)', // Glassy bright rim highlight
        zIndex: 2, // Rest over absolute background
    },
    priceWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    price: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A1A1A',
        letterSpacing: 0.3,
        textTransform: 'capitalize',
    },
    textBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingLeft: 8, // Give extra touch target space
    },
    textBtnText: {
        color: '#1A1A1A',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.3,
        marginRight: 4,
    },
});
