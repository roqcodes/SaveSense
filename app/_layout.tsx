import { KineticOverlays } from '@/components/kinetic/KineticTabShell';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { KineticShellProvider } from '@/contexts/kinetic-shell-context';
import { SavesProvider } from '@/contexts/saves-context';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { DarkTheme, Redirect, Stack, ThemeProvider, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import '../global.css';

void SplashScreen.preventAutoHideAsync();

const kineticTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#181817',
    card: '#181817',
    text: '#F2EFE9',
    border: '#32322F',
    primary: '#9A2F10',
  },
};

function RootLayoutNav() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (!loading && fontsLoaded) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [loading, fontsLoaded]);

  useEffect(() => {
    if (!fontsLoaded) return;
    const TextWithDefaults = Text as typeof Text & { defaultProps?: { style?: unknown } };
    const InputWithDefaults = TextInput as typeof TextInput & { defaultProps?: { style?: unknown } };
    TextWithDefaults.defaultProps = {
      ...TextWithDefaults.defaultProps,
      style: [{ fontFamily: 'PlusJakartaSans_400Regular' }, TextWithDefaults.defaultProps?.style],
    };
    InputWithDefaults.defaultProps = {
      ...InputWithDefaults.defaultProps,
      style: [{ fontFamily: 'PlusJakartaSans_400Regular' }, InputWithDefaults.defaultProps?.style],
    };
  }, [fontsLoaded]);

  if (loading || !fontsLoaded) {
    return (
      <View className="flex-1 bg-charcoal items-center justify-center px-8">
        <View className="w-2.5 h-2.5 rounded-sm bg-terracotta mb-4" />
        <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted mb-2">
          SaveSense
        </Text>
        <Text className="text-2xl font-semibold text-stone mb-6">Kinetic Stack</Text>
        <ActivityIndicator color="#F2EFE9" />
      </View>
    );
  }

  const inAuthGroup = segments[0] === ('login' as string) || segments[0] === ('auth' as string);

  if (!session && !inAuthGroup) {
    return <Redirect href={'/login' as never} />;
  }

  if (session && inAuthGroup) {
    return <Redirect href={'/(tabs)' as never} />;
  }

  return (
    <ThemeProvider value={kineticTheme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#181817' },
            animation: 'fade',
            animationDuration: 220,
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="login" />
          <Stack.Screen name="auth/callback" />
          <Stack.Screen
            name="detail"
            options={{ animation: 'fade', animationDuration: 280 }}
          />
          <Stack.Screen
            name="category"
            options={{ animation: 'fade', animationDuration: 280 }}
          />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        {session ? <KineticOverlays /> : null}
        <StatusBar style="light" />
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SavesProvider>
        <KineticShellProvider>
          <RootLayoutNav />
        </KineticShellProvider>
      </SavesProvider>
    </AuthProvider>
  );
}