import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';

type AuthContextType = {
    session: Session | null;
    user: User | null;
    loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Safety timeout to prevent infinite splash hang
        const timeoutId = setTimeout(() => {
            if (loading) {
                console.warn('[Auth] Initialization timed out, forcing UI unlock.');
                setLoading(false);
            }
        }, 5000);

        // Check for initial session with explicit error handling
        supabase.auth.getSession()
            .then(({ data: { session } }) => {
                console.log('[Auth] Session initialized:', session?.user?.email || 'No user');
                setSession(session);
            })
            .catch(err => {
                console.error('[Auth] getSession Fatal Error:', err);
            })
            .finally(() => {
                clearTimeout(timeoutId);
                setLoading(false);
            });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                console.log('[Auth] State Change:', _event, session?.user?.email);
                setSession(session);
            }
        );

        return () => {
            clearTimeout(timeoutId);
            subscription.unsubscribe();
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                session,
                user: session?.user ?? null,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
