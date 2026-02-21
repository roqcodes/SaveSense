import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WatchlistCardProps {
    data: AnalysisResult;
}

const WatchlistCard: React.FC<WatchlistCardProps> = ({ data }) => {
    const { title, summary, media, tags } = data;
    const anyData = data as any;

    const imageUrl = media?.image_url ||
        media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const openLink = () => {
        console.log('Open watchlist item clicked');
    };

    return (
        <View style={styles.card}>
            {imageUrl ? (
                <View style={styles.imageContainer}>
                    <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
                    <View style={styles.playOverlay}>
                        <Ionicons name="play" size={32} color="#fff" />
                    </View>
                </View>
            ) : (
                <View style={[styles.image, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3E5F5' }]}>
                    <Ionicons name="film-outline" size={48} color="#7C4DFF" />
                </View>
            )}
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.badge}>
                        <Ionicons name="film" size={12} color="#fff" />
                        <Text style={styles.badgeText}>WATCHLIST</Text>
                    </View>
                </View>

                <Text style={styles.title}>{title}</Text>

                {summary && <Text style={styles.summary} numberOfLines={3}>{summary}</Text>}

                {tags && tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                        {tags.slice(0, 3).map((tag, index) => (
                            <View key={index} style={styles.tag}>
                                <Text style={styles.tagText}>#{tag}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.buttonAction} onPress={openLink}>
                    <Text style={styles.buttonText}>Watch Now</Text>
                    <Ionicons name="play-circle-outline" size={18} color="#fff" />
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
        borderWidth: 1,
        borderColor: '#EDE7F6',
    },
    imageContainer: {
        position: 'relative',
    },
    image: {
        width: '100%',
        height: 180,
        backgroundColor: '#f0f0f0',
    },
    playOverlay: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -25,
        marginLeft: -25,
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(124, 77, 255, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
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
        backgroundColor: '#7C4DFF',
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
        fontSize: 18,
        fontWeight: '700',
        color: '#202124',
        marginBottom: 8,
    },
    summary: {
        fontSize: 14,
        color: '#5F6368',
        lineHeight: 20,
        marginBottom: 16,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 16,
    },
    tag: {
        backgroundColor: '#EDE7F6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    tagText: {
        color: '#7C4DFF',
        fontSize: 12,
        fontWeight: '600',
    },
    buttonAction: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#7C4DFF',
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
});

export default WatchlistCard;
