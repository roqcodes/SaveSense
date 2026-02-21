import { AnalysisResult } from '@/types/analysis';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProductCardProps {
    data: AnalysisResult;
}

const ProductCard: React.FC<ProductCardProps> = ({ data }) => {
    // Add robustness by using fallbacks and optional chaining
    const { title, product_details, media } = data;
    const anyData = data as any;

    // Fallback chain for images: AI result -> AI thumbnail -> Scraped image -> Scraped mediaUrl
    const imageUrl = media?.image_url ||
        media?.thumbnail_url ||
        anyData.metadata?.image ||
        anyData.metadata?.mediaUrl;

    const openLink = () => {
        console.log('Open link clicked');
    };

    return (
        <View style={styles.card}>
            <View style={styles.imageContainer}>
                {imageUrl ? (
                    <Image
                        source={{ uri: imageUrl }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="cube-outline" size={32} color="#ccc" />
                    </View>
                )}
                <View style={styles.badge}>
                    <Ionicons name="cart" size={10} color="#fff" />
                </View>
            </View>

            <View style={styles.content}>
                <View>
                    <View style={styles.metaRow}>
                        {product_details?.category && (
                            <Text style={styles.category}>{product_details.category.toUpperCase()}</Text>
                        )}
                        {product_details?.brand && (
                            <Text style={styles.brand}>• {product_details.brand}</Text>
                        )}
                    </View>

                    <Text style={styles.title} numberOfLines={2}>
                        {product_details?.product_name || title}
                    </Text>

                    {product_details?.category && (
                        <View style={styles.inferenceBox}>
                            <Ionicons name="sparkles" size={12} color="#9334E6" />
                            <Text style={styles.inferenceText} numberOfLines={1}>
                                Researching {product_details.category}s
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.footer}>
                    <View style={styles.priceContainer}>
                        {product_details?.price && (
                            <Text style={styles.price}>{product_details.price}</Text>
                        )}
                    </View>

                    <TouchableOpacity style={styles.buttonFilled} onPress={openLink}>
                        <Text style={styles.buttonFilledText}>View</Text>
                        <Ionicons name="chevron-forward" size={14} color="#fff" />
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
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        overflow: 'hidden',
        flexDirection: 'row',
        height: 140,
    },
    imageContainer: {
        width: 120,
        height: '100%',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f8f9fa',
    },
    placeholderImage: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f8f9fa',
        justifyContent: 'center',
        alignItems: 'center',
    },
    badge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 4,
        borderRadius: 6,
    },
    content: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    category: {
        fontSize: 9,
        fontWeight: '700',
        color: '#9AA0A6',
        letterSpacing: 0.5,
    },
    brand: {
        fontSize: 9,
        fontWeight: '600',
        color: '#5F6368',
        marginLeft: 4,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: '#202124',
        lineHeight: 18,
    },
    inferenceBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3E8FD',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 4,
        alignSelf: 'flex-start',
    },
    inferenceText: {
        fontSize: 10,
        color: '#9334E6',
        fontWeight: '600',
        marginLeft: 4,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    priceContainer: {
        flex: 1,
    },
    price: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1A73E8',
    },
    buttonFilled: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#202124',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    buttonFilledText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
        marginRight: 4,
    },
});

export default ProductCard;
