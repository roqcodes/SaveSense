import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import 'react-native-url-polyfill/auto';

const ExpoSecureStoreAdapter = {
    getItem: (key: string) => {
        return SecureStore.getItemAsync(key);
    },
    setItem: (key: string, value: string) => {
        return SecureStore.setItemAsync(key, value);
    },
    removeItem: (key: string) => {
        return SecureStore.deleteItemAsync(key);
    },
};

// Use a robust way to access environment variables in React Native
const getEnvVar = (name: string, fallback: string) => {
    try {
        // @ts-ignore
        return (process && process.env && process.env[name]) || fallback;
    } catch {
        return fallback;
    }
};

const supabaseUrl = getEnvVar('EXPO_PUBLIC_SUPABASE_URL', 'https://ljfzdriqsmyzhcmospif.supabase.co');
const supabaseAnonKey = getEnvVar('EXPO_PUBLIC_SUPABASE_ANON_KEY', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqZnpkcmlxc215emhjbW9zcGlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MzIwODQsImV4cCI6MjA4NzIwODA4NH0.Kmx521-51IXn_zzC0RM6Cc1fNZj2nJv-gXaWyuzw2eM');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: ExpoSecureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
