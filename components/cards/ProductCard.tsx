import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProductCardProps {
    data: AnalysisResult;
}

const ProductCard: React.FC<ProductCardProps> = ({ data }) => {
    const { title, product_details, media } = data;

    const openLink = () => {
        console.log('Open link clicked');
    };

    return (
        <View style={styles.card}>
            <View style={styles.imageContainer}>
                {media.image_url ? (
                    <Image source={{ uri: media.image_url }} style={styles.image} resizeMode="cover" />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="cube-outline" size={40} color="#ccc" />
                    </View>
                )}
                <View style={styles.badge}>
                    <Ionicons name="cart" size={12} color="#fff" />
                    <Text style={styles.badgeText}>PRODUCT</Text>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.metaRow}>
                    {product_details.category && (
                        <Text style={styles.category}>{product_details.category.toUpperCase()}</Text>
                    )}
                    {product_details.brand && (
                        <Text style={styles.brand}>• {product_details.brand}</Text>
                    )}
                </View>

                <Text style={styles.title} numberOfLines={2}>{product_details.product_name || title}</Text>

                <View style={styles.priceRow}>
                    {product_details.price && (
                        <Text style={styles.price}>{product_details.price}</Text>
                    )}
                </View>

                {product_details.category && (
                    <View style={styles.inferenceBox}>
                        <Ionicons name="sparkles" size={14} color="#9334E6" />
                        <Text style={styles.inferenceText}>
                            You are researching {product_details.category}s.
                        </Text>
                    </View>
                )}

                <TouchableOpacity style={styles.buttonFilled} onPress={openLink}>
                    <Text style={styles.buttonFilledText}>View Item</Text>
                    <Ionicons name="arrow-forward" size={16} color="#fff" />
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
        flexDirection: 'row',
        height: 180,
    },
    imageContainer: {
        width: 140,
        height: '100%',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    badge: {
        position: 'absolute',
        top: 10,
        left: 10,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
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
    content: {
        flex: 1,
        padding: 16,
        justifyContent: 'space-between',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    category: {
        fontSize: 10,
        fontWeight: '700',
        color: '#999',
        letterSpacing: 0.5,
    },
    brand: {
        fontSize: 10,
        fontWeight: '600',
        color: '#666',
        marginLeft: 6,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#202124',
        marginTop: 4,
        marginBottom: 8,
    },
    priceRow: {
        marginBottom: 8,
    },
    price: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A73E8',
    },
    inferenceBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3E8FD',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 10,
    },
    inferenceText: {
        fontSize: 11,
        color: '#9334E6',
        fontWeight: '600',
        marginLeft: 6,
    },
    buttonFilled: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1A1A1A',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    buttonFilledText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        marginRight: 6,
    },
});

export default ProductCard;
