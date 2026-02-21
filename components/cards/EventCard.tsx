import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EventCardProps {
    data: AnalysisResult;
}

const EventCard: React.FC<EventCardProps> = ({ data }) => {
    const { title, time_sensitive, location, media } = data;
    const anyData = data as any;

    const imageUrl = media?.image_url ||
        media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const openMaps = () => {
        if (location.maps_link) {
            Linking.openURL(location.maps_link);
        } else if (location.address) {
            const query = encodeURIComponent(location.address);
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
        }
    };

    const addToCalendar = () => {
        console.log('Add to calendar clicked');
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <View style={styles.card}>
            {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
            ) : (
                <View style={styles.placeholderImage}>
                    <Ionicons name="calendar-outline" size={32} color="#ccc" />
                </View>
            )}

            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.badge}>
                        <Ionicons name="calendar" size={10} color="#fff" />
                        <Text style={styles.badgeText}>EVENT</Text>
                    </View>
                    {time_sensitive.is_time_sensitive && (
                        <View style={styles.countdownBadge}>
                            <Ionicons name="time-outline" size={10} color="#D93025" />
                            <Text style={styles.countdownText}>Time Sensitive</Text>
                        </View>
                    )}
                </View>

                <Text style={styles.title} numberOfLines={2}>{title}</Text>

                <View style={styles.infoSection}>
                    {time_sensitive.start_date && (
                        <View style={styles.row}>
                            <Ionicons name="calendar-outline" size={14} color="#5F6368" />
                            <Text style={styles.rowText}>{formatDate(time_sensitive.start_date)}</Text>
                        </View>
                    )}

                    {location.venue_name && (
                        <View style={styles.row}>
                            <Ionicons name="location-outline" size={14} color="#5F6368" />
                            <Text style={styles.rowText} numberOfLines={1}>{location.venue_name}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity style={styles.buttonFilled} onPress={addToCalendar}>
                        <Text style={styles.buttonFilledText}>Add to Calendar</Text>
                    </TouchableOpacity>
                    {location.maps_link && (
                        <TouchableOpacity style={styles.buttonCircle} onPress={openMaps}>
                            <Ionicons name="map-outline" size={16} color="#4285F4" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        overflow: 'hidden',
        flexDirection: 'row',
        height: 150,
    },
    image: {
        width: 100,
        height: '100%',
        backgroundColor: '#f8f9fa',
    },
    placeholderImage: {
        width: 100,
        height: '100%',
        backgroundColor: '#f8f9fa',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 4,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4285F4',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 8,
        fontWeight: 'bold',
        marginLeft: 2,
    },
    countdownBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FCE8E6',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    countdownText: {
        color: '#D93025',
        fontSize: 8,
        fontWeight: 'bold',
        marginLeft: 2,
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: '#202124',
        lineHeight: 20,
    },
    infoSection: {
        marginTop: 4,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    rowText: {
        fontSize: 12,
        color: '#5F6368',
        marginLeft: 6,
        fontWeight: '500',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
    },
    buttonFilled: {
        backgroundColor: '#4285F4',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        flex: 1,
        alignItems: 'center',
    },
    buttonFilledText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    buttonCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E8EAED',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});

export default EventCard;
