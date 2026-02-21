import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ContentClusterCardProps {
    data: AnalysisResult;
}

const ContentClusterCard: React.FC<ContentClusterCardProps> = ({ data }) => {
    const { title, tags, summary } = data;

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.badge}>
                    <Ionicons name="layers" size={12} color="#fff" />
                    <Text style={styles.badgeText}>CLUSTER</Text>
                </View>
                <TouchableOpacity>
                    <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
                </TouchableOpacity>
            </View>

            <Text style={styles.title}>{title}</Text>

            <Text style={styles.summary}>{summary}</Text>

            <View style={styles.tagsContainer}>
                {tags.slice(0, 3).map((tag, index) => (
                    <View key={index} style={styles.tag}>
                        <Text style={styles.tagText}>#{tag}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Tap to view related saved items</Text>
                <Ionicons name="chevron-forward" size={16} color="#4285F4" />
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
        padding: 16,
        borderWidth: 1,
        borderColor: '#E8EAED',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#AA00FF',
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
        gap: 8,
        marginBottom: 16,
    },
    tag: {
        backgroundColor: '#F3E5F5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    tagText: {
        color: '#7B1FA2',
        fontSize: 12,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F1F3F4',
        paddingTop: 12,
    },
    footerText: {
        fontSize: 12,
        color: '#4285F4',
        fontWeight: '600',
    },
});

export default ContentClusterCard;
