import { useAuth } from '@/contexts/auth-context';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

export default function AuthCallback() {
    const { session, loading } = useAuth();

    // While auth is processing, show a loading indicator
    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    // Once session is available, redirect to home; otherwise back to login
    if (session) {
        return <Redirect href={'/' as any} />;
    }

    return <Redirect href={'/login' as any} />;
}
