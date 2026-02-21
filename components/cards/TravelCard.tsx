import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TravelCardProps {
    data: AnalysisResult;
}

const TravelCard: React.FC<TravelCardProps> = ({ data }) => {
    const { title, location, bullets, media } = data;
    const anyData = data as any;

    const imageUrl = media?.image_url ||
        media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const openMaps = () => {
        if (location?.maps_link) {
            Linking.openURL(location.maps_link);
        } else if (location?.address || location?.venue_name) {
            const query = encodeURIComponent(location.address || location.venue_name || '');
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
        }
    };

    return (
        <View style={styles.card}>
            {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
            ) : (
                <View style={[styles.image, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }]}>
                    <Ionicons name="map-outline" size={48} color="#ccc" />
                </View>
            )}
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.badge}>
                        <Ionicons name="airplane" size={12} color="#fff" />
                        <Text style={styles.badgeText}>TRAVEL</Text>
                    </View>
                </View>

                <Text style={styles.title}>{location.venue_name || title}</Text>

                {location.address && (
                    <View style={styles.row}>
                        <Ionicons name="location-outline" size={16} color="#666" />
                        <Text style={styles.rowText} numberOfLines={1}>{location.address}</Text>
                    </View>
                )}

                {bullets.length > 0 && (
                    <View style={styles.notesContainer}>
                        <Text style={styles.notesLabel}>Notes:</Text>
                        {bullets.slice(0, 3).map((bullet, index) => (
                            <View key={index} style={styles.bulletRow}>
                                <View style={styles.bulletDot} />
                                <Text style={styles.bulletText}>{bullet}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.mapButton} onPress={openMaps}>
                    <Ionicons name="map" size={16} color="#fff" />
                    <Text style={styles.mapButtonText}>View on Google Maps</Text>
                </TouchableOpacity>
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
        height: 180,
    },
    content: {
        padding: 16,
    },
    header: {
        marginBottom: 8,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0F9D58',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#202124',
        marginBottom: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    rowText: {
        fontSize: 14,
        color: '#5F6368',
        marginLeft: 6,
        flex: 1,
    },
    notesContainer: {
        backgroundColor: '#F8F9FA',
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    notesLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3C4043',
        marginBottom: 6,
    },
    bulletRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    bulletDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#5F6368',
        marginRight: 8,
    },
    bulletText: {
        fontSize: 13,
        color: '#5F6368',
    },
    mapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4285F4',
        paddingVertical: 12,
        borderRadius: 12,
    },
    mapButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
    },
});

export default TravelCard;
