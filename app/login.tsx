import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

if (Platform.OS === 'web') {
  WebBrowser.maybeCompleteAuthSession();
}

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const redirectUrl = Linking.createURL('auth/callback');

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      if (data?.url) {
        let authUrl = '';
        const handleUrl = (event: { url: string }) => {
          authUrl = event.url;
        };
        const subscription = Linking.addEventListener('url', handleUrl);
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
        subscription.remove();

        const finalUrl = result.type === 'success' && result.url ? result.url : authUrl;

        if (finalUrl) {
          const extractParams = (url: string) => {
            const params: Record<string, string> = {};
            const hashPart = url.split('#')[1];
            if (hashPart) {
              hashPart.split('&').forEach((part) => {
                const [key, value] = part.split('=');
                if (key && value) params[key] = decodeURIComponent(value);
              });
            }
            const queryPart = url.split('?')[1]?.split('#')[0];
            if (queryPart) {
              queryPart.split('&').forEach((part) => {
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
    <View
      className="flex-1 bg-charcoal justify-between px-8"
      style={{ paddingTop: insets.top + 48, paddingBottom: insets.bottom + 40 }}
    >
      <View className="items-center">
        <View className="w-2.5 h-2.5 rounded-sm bg-terracotta mb-6" />
        <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted mb-3">
          SaveSense
        </Text>
        <Text className="text-4xl font-semibold text-stone text-center leading-tight">
          Kinetic Stack
        </Text>
        <Text className="text-sm text-ink-muted text-center mt-3 max-w-xs leading-relaxed">
          Personal link curation workspace for organizing saved places, events, films, and products.
        </Text>
      </View>

      <View className="w-full gap-5">
        <Pressable
          onPress={handleGoogleLogin}
          disabled={loading}
          className="w-full rounded-full bg-stone min-h-[52px] items-center justify-center flex-row gap-3"
        >
          {loading ? (
            <ActivityIndicator color="#181817" />
          ) : (
            <>
              <View className="w-7 h-7 rounded-full bg-charcoal items-center justify-center">
                <Ionicons name="logo-google" size={16} color="#F2EFE9" />
              </View>
              <Text className="text-base font-semibold text-ink">Continue with Google</Text>
            </>
          )}
        </Pressable>
        <Text className="text-xs text-ink-muted text-center leading-relaxed px-2">
          By continuing, you agree to our Terms and Privacy Policy.
        </Text>
      </View>
    </View>
  );
}