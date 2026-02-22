import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const INTENT_COLORS: Record<string, string> = {
    product: '#1A73E8',
    event: '#4285F4',
    food: '#EA8600',
    travel: '#0F9D58',
    watchlist: '#7C4DFF',
    general: '#5F6368',
};

const INTENT_LABELS: Record<string, string> = {
    product: 'Product',
    event: 'Event',
    food: 'Food & Recipe',
    travel: 'Travel',
    watchlist: 'Watchlist',
    general: 'General',
};

export default function DetailScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const { id, analysis: analysisParam, sourceUrl } = useLocalSearchParams<{
        id: string;
        analysis: string;
        sourceUrl: string;
    }>();

    let data: AnalysisResult;
    try {
        data = JSON.parse(analysisParam || '{}');
    } catch {
        data = {} as AnalysisResult;
    }

    const anyData = data as any;
    const imageUrl =
        data.media?.image_url ||
        data.media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const intentColor = INTENT_COLORS[data.intent_type] || '#5F6368';
    const intentLabel = INTENT_LABELS[data.intent_type] || 'General';

    // ── Deadline countdown ──
    const [countdown, setCountdown] = useState('');
    const [isWatched, setIsWatched] = useState(
        (data as any).user_state?.is_watched === true
    );
    const [isUpdatingWatched, setIsUpdatingWatched] = useState(false);

    const deadlineStr = data.time_sensitive?.deadline || null;

    useEffect(() => {
        if (!deadlineStr) return;
        const update = () => {
            const now = new Date();
            const target = new Date(deadlineStr);
            const diff = target.getTime() - now.getTime();
            if (diff <= 0) {
                setCountdown('Expired');
                return;
            }
            const days = Math.floor(diff / 86400000);
            const hours = Math.floor((diff % 86400000) / 3600000);
            const mins = Math.floor((diff % 3600000) / 60000);
            if (days > 0) setCountdown(`${days}d ${hours}h ${mins}m remaining`);
            else setCountdown(`${hours}h ${mins}m remaining`);
        };
        update();
        const id = setInterval(update, 60000);
        return () => clearInterval(id);
    }, [deadlineStr]);

    // ── Helpers ──

    const openSource = () => {
        if (sourceUrl) {
            Linking.openURL(sourceUrl).catch(err =>
                console.error('Failed to open URL:', err)
            );
        }
    };

    const toggleWatched = async () => {
        if (!id) return;
        setIsUpdatingWatched(true);
        try {
            const nextState = !isWatched;

            // Get current entry to preserve other metadata
            const { data: entry, error: fetchError } = await supabase
                .from('shared_entries')
                .select('metadata')
                .eq('id', id)
                .eq('user_id', user?.id)
                .single();

            if (fetchError) throw fetchError;

            const updatedMetadata = {
                ...(entry.metadata || {}),
                analysis: {
                    ...(entry.metadata?.analysis || {}),
                    user_state: {
                        ...(entry.metadata?.analysis?.user_state || {}),
                        is_watched: nextState
                    }
                }
            };

            const { error: updateError } = await supabase
                .from('shared_entries')
                .update({ metadata: updatedMetadata })
                .eq('id', id)
                .eq('user_id', user?.id);

            if (updateError) throw updateError;

            setIsWatched(nextState);
            Alert.alert('Success', nextState ? 'Marked as watched' : 'Moved back to to-watch');
        } catch (err) {
            console.error('Toggle watched error:', err);
            Alert.alert('Error', 'Failed to update watched status');
        } finally {
            setIsUpdatingWatched(false);
        }
    };

    const openInMaps = () => {
        let url = data.location?.maps_link;
        if (!url) {
            // Build a Google Maps search URL from venue / address
            const query = [data.location?.venue_name, data.location?.address]
                .filter(Boolean)
                .join(', ');
            if (!query) return;
            url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
        }
        if (Platform.OS === 'ios') {
            // Try Apple Maps first, fall back to Google Maps
            Linking.openURL(url).catch(() => Linking.openURL(url!));
        } else {
            Linking.openURL(url).catch(err => console.error('Maps error:', err));
        }
    };

    const openRegistration = () => {
        const regUrl = (data as any).registration_url;
        if (regUrl) {
            Linking.openURL(regUrl).catch(err =>
                console.error('Failed to open registration URL:', err)
            );
        }
    };

    const addToCalendar = () => {
        const start = data.time_sensitive?.start_date;
        if (!start) return;

        const formatGCalDate = (dateStr: string) => {
            return new Date(dateStr).toISOString().replace(/-|:|\.\d\d\d/g, "");
        };

        const eventTitle = encodeURIComponent(data.title);
        const details = encodeURIComponent(data.summary || '');
        const location = encodeURIComponent([data.location?.venue_name, data.location?.address].filter(Boolean).join(', '));

        let dates = formatGCalDate(start);
        if (data.time_sensitive?.end_date) {
            dates += `/${formatGCalDate(data.time_sensitive.end_date)}`;
        } else {
            // Default to 1 hour if no end date
            const end = new Date(new Date(start).getTime() + 60 * 60 * 1000).toISOString();
            dates += `/${formatGCalDate(end)}`;
        }

        const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${eventTitle}&dates=${dates}&details=${details}&location=${location}`;
        Linking.openURL(url).catch(err => console.error('Calendar error:', err));
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // ── Derived flags ──
    const hasLocation = !!(data.location?.venue_name || data.location?.address);
    const hasRegistration = !!(data as any).registration_url;
    const isEvent = data.intent_type === 'event';
    const hasDeadline = !!deadlineStr;

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#1A1A2E" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Details</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Hero Image */}
                {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.heroImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.heroImage, styles.heroPlaceholder]}>
                        <Ionicons name="image-outline" size={48} color="#D1D5DB" />
                    </View>
                )}

                {/* Intent Badge + Confidence */}
                <View style={styles.badgeRow}>
                    <View style={[styles.intentBadge, { backgroundColor: intentColor + '15' }]}>
                        <Text style={[styles.intentText, { color: intentColor }]}>
                            {intentLabel}
                        </Text>
                    </View>
                    {data.confidence_score > 0 && (
                        <Text style={styles.confidence}>
                            {Math.round(data.confidence_score * 100)}% confidence
                        </Text>
                    )}
                </View>

                {/* Title & Summary */}
                <Text style={styles.title}>{data.title}</Text>
                {data.summary && <Text style={styles.summary}>{data.summary}</Text>}

                {/* ═══ DEADLINE EMPHASIS ═══ */}
                {hasDeadline && (
                    <View style={styles.deadlineCard}>
                        <View style={styles.deadlineIconRow}>
                            <View style={styles.deadlineIconCircle}>
                                <Ionicons name="alarm" size={20} color="#D93025" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.deadlineLabel}>Deadline</Text>
                                <Text style={styles.deadlineDate}>
                                    {formatDate(deadlineStr)}
                                </Text>
                            </View>
                        </View>
                        {countdown ? (
                            <View style={styles.countdownRow}>
                                <Ionicons name="time-outline" size={14} color="#D93025" />
                                <Text style={styles.countdownText}>{countdown}</Text>
                            </View>
                        ) : null}
                    </View>
                )}

                {/* ═══ ACTION BUTTONS ═══ */}
                {(hasLocation || hasRegistration || data.intent_type === 'watchlist' || data.time_sensitive?.start_date) && (
                    <View style={styles.actionsContainer}>
                        {data.intent_type === 'watchlist' && (
                            <TouchableOpacity
                                style={[styles.actionBtn, isWatched && { backgroundColor: '#F3E5F5' }]}
                                onPress={toggleWatched}
                                disabled={isUpdatingWatched}
                            >
                                <View style={[styles.actionIconCircle, { backgroundColor: isWatched ? '#EDE7F6' : '#F3E5F5' }]}>
                                    {isUpdatingWatched ? (
                                        <ActivityIndicator size="small" color="#7C4DFF" />
                                    ) : (
                                        <Ionicons
                                            name={isWatched ? "checkmark-circle" : "play-circle-outline"}
                                            size={20}
                                            color="#7C4DFF"
                                        />
                                    )}
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionBtnTitle}>
                                        {isWatched ? 'Watched' : 'Mark as Watched'}
                                    </Text>
                                    <Text style={styles.actionBtnSubtitle}>
                                        {isWatched ? 'Moved to watched tab' : 'Add to your watched collection'}
                                    </Text>
                                </View>
                                {!isUpdatingWatched && (
                                    <Ionicons
                                        name={isWatched ? "refresh-outline" : "chevron-forward"}
                                        size={16}
                                        color="#9AA0A6"
                                    />
                                )}
                            </TouchableOpacity>
                        )}
                        {hasLocation && (
                            <TouchableOpacity style={styles.actionBtn} onPress={openInMaps}>
                                <View style={[styles.actionIconCircle, { backgroundColor: '#E8F5E9' }]}>
                                    <Ionicons name="navigate" size={18} color="#0F9D58" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionBtnTitle}>Open in Maps</Text>
                                    <Text style={styles.actionBtnSubtitle} numberOfLines={1}>
                                        {data.location?.venue_name || data.location?.address}
                                    </Text>
                                </View>
                                <Ionicons name="open-outline" size={16} color="#9AA0A6" />
                            </TouchableOpacity>
                        )}
                        {hasRegistration && (
                            <TouchableOpacity style={styles.actionBtn} onPress={openRegistration}>
                                <View style={[styles.actionIconCircle, { backgroundColor: '#E8F0FE' }]}>
                                    <Ionicons name="ticket" size={18} color="#4285F4" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionBtnTitle}>Register / RSVP</Text>
                                    <Text style={styles.actionBtnSubtitle}>Open registration page</Text>
                                </View>
                                <Ionicons name="open-outline" size={16} color="#9AA0A6" />
                            </TouchableOpacity>
                        )}
                        {isEvent && data.time_sensitive?.start_date && (
                            <TouchableOpacity style={styles.actionBtn} onPress={addToCalendar}>
                                <View style={[styles.actionIconCircle, { backgroundColor: '#FFF9C4' }]}>
                                    <Ionicons name="calendar" size={18} color="#FBC02D" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionBtnTitle}>Add to Calendar</Text>
                                    <Text style={styles.actionBtnSubtitle}>Save to Google Calendar</Text>
                                </View>
                                <Ionicons name="add-circle-outline" size={16} color="#9AA0A6" />
                            </TouchableOpacity>
                        )}
                        {!isEvent && data.time_sensitive?.start_date && (
                            <TouchableOpacity style={styles.actionBtn} onPress={addToCalendar}>
                                <View style={[styles.actionIconCircle, { backgroundColor: '#FFF9C4' }]}>
                                    <Ionicons name="calendar" size={18} color="#FBC02D" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionBtnTitle}>Add to Calendar</Text>
                                    <Text style={styles.actionBtnSubtitle}>Set a reminder</Text>
                                </View>
                                <Ionicons name="add-circle-outline" size={16} color="#9AA0A6" />
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Tags */}
                {data.tags && data.tags.length > 0 && (
                    <View style={styles.tagsRow}>
                        {data.tags.map((tag, i) => (
                            <View key={i} style={styles.tagPill}>
                                <Text style={styles.tagText}>#{tag}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Schedule (Event Details) */}
                {data.time_sensitive?.is_time_sensitive && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            <Ionicons name="time-outline" size={16} color="#1A1A2E" /> Schedule
                        </Text>
                        {data.time_sensitive.start_date && (
                            <View style={styles.infoRow}>
                                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                                <Text style={styles.infoText}>
                                    Starts: {formatDate(data.time_sensitive.start_date)}
                                </Text>
                            </View>
                        )}
                        {data.time_sensitive.end_date && (
                            <View style={styles.infoRow}>
                                <Ionicons name="calendar" size={16} color="#6B7280" />
                                <Text style={styles.infoText}>
                                    Ends: {formatDate(data.time_sensitive.end_date)}
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Location */}
                {hasLocation && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            <Ionicons name="location-outline" size={16} color="#1A1A2E" /> Location
                        </Text>
                        {data.location?.venue_name && (
                            <Text style={styles.infoText}>{data.location.venue_name}</Text>
                        )}
                        {data.location?.address && (
                            <Text style={[styles.infoText, { marginTop: 2 }]}>
                                {data.location.address}
                            </Text>
                        )}
                    </View>
                )}

                {/* Product Details */}
                {data.product_details?.product_name && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            <Ionicons name="cube-outline" size={16} color="#1A1A2E" /> Product Info
                        </Text>
                        <View style={styles.productGrid}>
                            {data.product_details.product_name && (
                                <View style={styles.productItem}>
                                    <Text style={styles.productLabel}>Name</Text>
                                    <Text style={styles.productValue}>
                                        {data.product_details.product_name}
                                    </Text>
                                </View>
                            )}
                            {data.product_details.brand && (
                                <View style={styles.productItem}>
                                    <Text style={styles.productLabel}>Brand</Text>
                                    <Text style={styles.productValue}>
                                        {data.product_details.brand}
                                    </Text>
                                </View>
                            )}
                            {data.product_details.price && (
                                <View style={styles.productItem}>
                                    <Text style={styles.productLabel}>Price</Text>
                                    <Text style={[styles.productValue, { color: '#1A73E8', fontWeight: '800' }]}>
                                        {data.product_details.price}
                                    </Text>
                                </View>
                            )}
                            {data.product_details.category && (
                                <View style={styles.productItem}>
                                    <Text style={styles.productLabel}>Category</Text>
                                    <Text style={styles.productValue}>
                                        {data.product_details.category}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                )}

                {/* Bullets / Key Insights */}
                {data.bullets && data.bullets.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            <Ionicons name="bulb-outline" size={16} color="#1A1A2E" /> Key Insights
                        </Text>
                        {data.bullets.map((b, i) => (
                            <View key={i} style={styles.bulletRow}>
                                <View style={styles.bulletDot} />
                                <Text style={styles.bulletText}>{b}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Open Source Button */}
                {sourceUrl ? (
                    <TouchableOpacity style={styles.sourceButton} onPress={openSource}>
                        <Ionicons name="open-outline" size={18} color="#fff" />
                        <Text style={styles.sourceButtonText}>Open Original Source</Text>
                    </TouchableOpacity>
                ) : null}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FB',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 56,
        paddingBottom: 12,
        paddingHorizontal: 16,
        backgroundColor: '#F8F9FB',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    heroImage: {
        width: '100%',
        height: 200,
        borderRadius: 16,
        marginBottom: 16,
        backgroundColor: '#f0f1f3',
    },
    heroPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    intentBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    intentText: {
        fontSize: 12,
        fontWeight: '700',
    },
    confidence: {
        fontSize: 12,
        color: '#9AA0A6',
        fontWeight: '500',
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1A1A2E',
        marginBottom: 8,
        lineHeight: 28,
    },
    summary: {
        fontSize: 15,
        color: '#6B7280',
        lineHeight: 22,
        marginBottom: 16,
    },

    // ── Deadline emphasis ──
    deadlineCard: {
        backgroundColor: '#FEF2F2',
        borderRadius: 14,
        padding: 14,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    deadlineIconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    deadlineIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    deadlineLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#B91C1C',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    deadlineDate: {
        fontSize: 14,
        fontWeight: '800',
        color: '#D93025',
        marginTop: 1,
    },
    countdownRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10,
        backgroundColor: '#FEE2E2',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    countdownText: {
        fontSize: 13,
        fontWeight: '800',
        color: '#D93025',
    },

    // ── Action buttons ──
    actionsContainer: {
        gap: 8,
        marginBottom: 16,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 14,
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    actionIconCircle: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionBtnTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    actionBtnSubtitle: {
        fontSize: 12,
        color: '#9AA0A6',
        fontWeight: '500',
        marginTop: 1,
    },

    // ── Tags ──
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 20,
    },
    tagPill: {
        backgroundColor: '#F0F1F3',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    tagText: {
        fontSize: 12,
        color: '#5F6368',
        fontWeight: '600',
    },

    // ── Sections ──
    section: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    productGrid: {
        gap: 10,
    },
    productItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    productLabel: {
        fontSize: 13,
        color: '#9AA0A6',
        fontWeight: '600',
    },
    productValue: {
        fontSize: 14,
        color: '#1A1A2E',
        fontWeight: '600',
    },
    bulletRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    bulletDot: {
        width: 5,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#4285F4',
        marginRight: 10,
        marginTop: 6,
    },
    bulletText: {
        flex: 1,
        fontSize: 14,
        color: '#374151',
        lineHeight: 20,
    },
    sourceButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1A1A2E',
        paddingVertical: 14,
        borderRadius: 14,
        marginTop: 8,
        gap: 8,
    },
    sourceButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
});
