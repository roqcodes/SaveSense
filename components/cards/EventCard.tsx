import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EventCardProps {
    data: AnalysisResult;
}

const EventCard: React.FC<EventCardProps> = ({ data }) => {
    const { title, time_sensitive, location, media } = data;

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
            {media.image_url && (
                <Image source={{ uri: media.image_url }} style={styles.image} resizeMode="cover" />
            )}
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.badge}>
                        <Ionicons name="calendar" size={12} color="#fff" />
                        <Text style={styles.badgeText}>EVENT</Text>
                    </View>
                    {time_sensitive.is_time_sensitive && (
                        <View style={styles.countdownBadge}>
                            <Ionicons name="time-outline" size={12} color="#D93025" />
                            <Text style={styles.countdownText}>Time Sensitive</Text>
                        </View>
                    )}
                </View>

                <Text style={styles.title}>{title}</Text>

                {time_sensitive.start_date && (
                    <View style={styles.row}>
                        <Ionicons name="calendar-outline" size={16} color="#666" />
                        <Text style={styles.rowText}>{formatDate(time_sensitive.start_date)}</Text>
                    </View>
                )}

                {location.venue_name && (
                    <View style={styles.row}>
                        <Ionicons name="location-outline" size={16} color="#666" />
                        <Text style={styles.rowText}>{location.venue_name}</Text>
                    </View>
                )}

                <View style={styles.actions}>
                    {location.maps_link && (
                        <TouchableOpacity style={styles.buttonOutline} onPress={openMaps}>
                            <Ionicons name="map-outline" size={16} color="#4285F4" />
                            <Text style={styles.buttonOutlineText}>Map</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity style={styles.buttonFilled} onPress={addToCalendar}>
                        <Ionicons name="add-circle-outline" size={16} color="#fff" />
                        <Text style={styles.buttonFilledText}>Add to Calendar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 150,
        backgroundColor: '#f0f0f0',
    },
    content: {
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4285F4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    countdownBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FCE8E6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    countdownText: {
        color: '#D93025',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#202124',
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    rowText: {
        fontSize: 14,
        color: '#5F6368',
        marginLeft: 8,
    },
    actions: {
        flexDirection: 'row',
        marginTop: 16,
        gap: 12,
    },
    buttonOutline: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#4285F4',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    buttonOutlineText: {
        color: '#4285F4',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 6,
    },
    buttonFilled: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4285F4',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    buttonFilledText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 6,
    },
});

export default EventCard;
