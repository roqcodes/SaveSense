import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Redirect, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Image, View } from 'react-native';
import 'react-native-reanimated';



function RootLayoutNav() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const colorScheme = useColorScheme();


  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <Image
          source={require('@/assets/images/logo.png')}
          style={{ width: 120, height: 120, marginBottom: 20 }}
          resizeMode="contain"
        />
        <ActivityIndicator size="large" color="#4285F4" />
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
      <RootLayoutNav />
    </AuthProvider>
  );
}
