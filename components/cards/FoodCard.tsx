import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface FoodCardProps {
    data: AnalysisResult;
}

const FoodCard: React.FC<FoodCardProps> = ({ data }) => {
    const { title, bullets, product_details, media } = data;
    const anyData = data as any;

    const imageUrl = media?.image_url ||
        media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const saveRecipe = () => {
        console.log('Save recipe clicked');
    };

    return (
        <View style={styles.card}>
            {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
            ) : (
                <View style={[styles.image, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }]}>
                    <Ionicons name="restaurant-outline" size={48} color="#ccc" />
                </View>
            )}
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.badge}>
                        <Ionicons name="restaurant" size={12} color="#fff" />
                        <Text style={styles.badgeText}>FOOD</Text>
                    </View>
                </View>

                <Text style={styles.title}>{product_details?.product_name || title}</Text>

                {product_details?.category && (
                    <Text style={styles.cuisine}>{product_details.category}</Text>
                )}

                {bullets.length > 0 && (
                    <View style={styles.ingredientsContainer}>
                        <Text style={styles.ingredientsLabel}>Key Ingredients:</Text>
                        <View style={styles.tagsRow}>
                            {bullets.slice(0, 5).map((ingredient, index) => (
                                <View key={index} style={styles.tag}>
                                    <Text style={styles.tagText}>{ingredient}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                <TouchableOpacity style={styles.buttonFilled} onPress={saveRecipe}>
                    <Ionicons name="bookmark-outline" size={16} color="#fff" />
                    <Text style={styles.buttonFilledText}>Try Later</Text>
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
        backgroundColor: '#F4B400',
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
        marginBottom: 4,
    },
    cuisine: {
        fontSize: 14,
        fontWeight: '600',
        color: '#5F6368',
        marginBottom: 16,
        fontStyle: 'italic',
    },
    ingredientsContainer: {
        marginBottom: 16,
    },
    ingredientsLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3C4043',
        marginBottom: 8,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    tag: {
        backgroundColor: '#FEF7E0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEEFC3',
    },
    tagText: {
        fontSize: 12,
        color: '#B06000',
    },
    buttonFilled: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EA8600',
        paddingVertical: 10,
        borderRadius: 12,
    },
    buttonFilledText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 6,
    },
});

export default FoodCard;
