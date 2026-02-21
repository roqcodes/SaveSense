import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Redirect, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';

import { ShareOverlay } from '@/components/ShareOverlay';
import { ShareIntentProvider, useShareIntent } from 'expo-share-intent';

function RootLayoutNav() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const colorScheme = useColorScheme();
  const { hasShareIntent, resetShareIntent } = useShareIntent();
  const [showShareOverlay, setShowShareOverlay] = React.useState(false);

  React.useEffect(() => {
    if (hasShareIntent && session) {
      setShowShareOverlay(true);
    }
  }, [hasShareIntent, !!session]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // If we are in share mode, render ONLY the overlay for a clean transient UI
  if (showShareOverlay) {
    return (
      <View style={{ flex: 1, backgroundColor: 'transparent' }}>
        <ShareOverlay onComplete={() => {
          setShowShareOverlay(false);
          resetShareIntent();
        }} />
      </View>
    );
  }

  const inAuthGroup = segments[0] === ('login' as string) || segments[0] === ('auth' as string);

  // Not signed in and not on login page → redirect to login
  if (!session && !inAuthGroup) {
    return <Redirect href={'/login' as any} />;
  }

  // Signed in but still on login page → redirect to home
  if (session && inAuthGroup) {
    return <Redirect href={'/(tabs)' as any} />;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{
        headerStyle: { backgroundColor: 'white' },
        headerTintColor: '#11181C',
        headerTitleStyle: { fontWeight: '700' },
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
        <Stack.Screen name="detail" options={{ headerShown: false }} />
        <Stack.Screen name="category" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ShareIntentProvider>
        <RootLayoutNav />
      </ShareIntentProvider>
    </AuthProvider>
  );
}
