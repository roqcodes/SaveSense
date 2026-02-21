import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface GeneralCardProps {
    data: AnalysisResult;
}

const GeneralCard: React.FC<GeneralCardProps> = ({ data }) => {
    const { title, summary, media, bullets } = data;
    const anyData = data as any;

    const imageUrl = media?.image_url ||
        media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const openLink = () => {
        console.log('Open link clicked');
    };

    return (
        <View style={styles.card}>
            {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
            ) : (
                <View style={[styles.image, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }]}>
                    <Ionicons name="document-text-outline" size={48} color="#ccc" />
                </View>
            )}
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.badge}>
                        <Ionicons name="document-text" size={12} color="#fff" />
                        <Text style={styles.badgeText}>GENERAL</Text>
                    </View>
                </View>

                <Text style={styles.title}>{title}</Text>

                {summary && <Text style={styles.summary} numberOfLines={3}>{summary}</Text>}

                {bullets.length > 0 && (
                    <View style={styles.bullets}>
                        {bullets.slice(0, 3).map((bullet, index) => (
                            <View key={index} style={styles.bulletRow}>
                                <View style={styles.dot} />
                                <Text style={styles.bulletText}>{bullet}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.buttonOutline} onPress={openLink}>
                    <Text style={styles.buttonText}>View Original</Text>
                    <Ionicons name="open-outline" size={16} color="#5F6368" />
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
        height: 150,
        backgroundColor: '#f0f0f0',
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
        backgroundColor: '#5F6368',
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
    bullets: {
        marginBottom: 16,
    },
    bulletRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#5F6368',
        marginRight: 8,
        marginTop: 2,
    },
    bulletText: {
        fontSize: 13,
        color: '#3C4043',
        flex: 1,
    },
    buttonOutline: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#DADCE0',
        paddingVertical: 10,
        borderRadius: 12,
    },
    buttonText: {
        color: '#5F6368',
        fontSize: 14,
        fontWeight: '600',
        marginRight: 6,
    },
});

export default GeneralCard;
