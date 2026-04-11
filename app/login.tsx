import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, Platform, StyleSheet, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Ensure WebBrowser works correctly on web
if (Platform.OS === 'web') {
    WebBrowser.maybeCompleteAuthSession();
}

export default function LoginScreen() {
    const [loading, setLoading] = useState(false);
    const insets = useSafeAreaInsets();

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            // Create a deep link for redirect
            const redirectUrl = Linking.createURL('auth/callback');
            console.log('Redirect URL:', redirectUrl);

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectUrl,
                    skipBrowserRedirect: true,
                },
            });

            if (error) throw error;

            if (data?.url) {
                // Setup a listener for deep links
                let authUrl = '';

                const handleUrl = (event: { url: string }) => {
                    console.log('Deep link received:', event.url);
                    authUrl = event.url;
                };

                const subscription = Linking.addEventListener('url', handleUrl);

                const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

                // Cleanup listener
                subscription.remove();

                // Determine which URL to use
                const finalUrl = (result.type === 'success' && result.url) ? result.url : authUrl;

                if (finalUrl) {
                    console.log('Processing Auth URL:', finalUrl);

                    // Helper to extract params from URL
                    const extractParams = (url: string) => {
                        const params: Record<string, string> = {};
                        const hashPart = url.split('#')[1];
                        if (hashPart) {
                            hashPart.split('&').forEach(part => {
                                const [key, value] = part.split('=');
                                if (key && value) params[key] = decodeURIComponent(value);
                            });
                        }

                        const queryPart = url.split('?')[1]?.split('#')[0];
                        if (queryPart) {
                            queryPart.split('&').forEach(part => {
                                const [key, value] = part.split('=');
                                if (key && value) params[key] = decodeURIComponent(value);
                            });
                        }
                        return params;
                    };

                    const params = extractParams(finalUrl);

                    if (params.access_token && params.refresh_token) {
                        const { error: sessionError } = await supabase.auth.setSession({
                            access_token: params.access_token,
                            refresh_token: params.refresh_token,
                        });
                        if (sessionError) throw sessionError;
                    } else {
                        console.log('No tokens found in URL:', finalUrl);
                    }
                }
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Login failed: ' + (error instanceof Error ? error.message : String(error)));
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <ImageBackground
                source={require('@/assets/images/background.png')}
                style={styles.backgroundImage}
            >
                <LinearGradient
                    colors={['rgba(26, 26, 46, 0.4)', 'rgba(26, 26, 46, 0.8)']}
                    style={styles.gradient}
                >
                    <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + 40 }]}>
                        <View style={styles.header}>
                            <View style={styles.logoContainer}>
                                <BlurView intensity={20} tint="light" style={styles.logoBlur}>
                                    <Image
                                        source={require('@/assets/images/logo.png')}
                                        style={styles.logo}
                                        resizeMode="contain"
                                    />
                                </BlurView>
                            </View>
                            <Text style={styles.title}>SaveSense</Text>
                            <Text style={styles.subtitle}>Your Intelligent Digital Second Brain</Text>
                        </View>

                        <View style={styles.bottomSection}>
                            <TouchableOpacity
                                style={styles.googleButtonWrapper}
                                onPress={handleGoogleLogin}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                <BlurView intensity={30} tint="light" style={styles.googleButtonBlur}>
                                    {loading ? (
                                        <ActivityIndicator color="#FFFFFF" />
                                    ) : (
                                        <View style={styles.buttonInner}>
                                            <View style={styles.googleIconContainer}>
                                                <Ionicons name="logo-google" size={20} color="#1A1A1A" />
                                            </View>
                                            <Text style={styles.buttonText}>Continue with Google</Text>
                                        </View>
                                    )}
                                </BlurView>
                            </TouchableOpacity>
                            
                            <Text style={styles.footerText}>
                                By continuing, you agree to our{' '}
                                <Text style={styles.linkText} onPress={() => Linking.openURL('https://roqcodes.in/savesense/terms-conditions')}>Terms</Text>
                                {' '}and{' '}
                                <Text style={styles.linkText} onPress={() => Linking.openURL('https://roqcodes.in/savesense/privacy-policy')}>Privacy Policy</Text>
                            </Text>
                        </View>
                    </View>
                </LinearGradient>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1A2E',
    },
    backgroundImage: {
        flex: 1,
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    gradient: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 30,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        marginTop: 80,
    },
    logoContainer: {
        borderRadius: 30,
        overflow: 'hidden',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    logoBlur: {
        padding: 20,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    logo: {
        width: 80,
        height: 80,
    },
    title: {
        fontSize: 42,
        fontWeight: '300',
        color: '#FFFFFF',
        letterSpacing: 1,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.7)',
        textAlign: 'center',
        fontWeight: '400',
        letterSpacing: 0.5,
    },
    bottomSection: {
        width: '100%',
        alignItems: 'center',
    },
    googleButtonWrapper: {
        width: '100%',
        borderRadius: 28,
        marginBottom: 20,
        // Remove shadow from wrapper if it causes clipping issues with BlurView
        // or ensure it's handled by a container
    },
    googleButtonBlur: {
        width: '100%',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 28,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden', // Essential for BlurView radius on some platforms
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    buttonInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleIconContainer: {
        marginRight: 12,
        backgroundColor: '#FFFFFF',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    buttonText: {
        color: '#FFFFFF', // Changed to white for better contrast on glass
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    footerText: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.4)',
        textAlign: 'center',
        paddingHorizontal: 20,
        fontWeight: '300',
        lineHeight: 18,
    },
    linkText: {
        color: 'rgba(255, 255, 255, 0.8)',
        textDecorationLine: 'underline',
    },
});


