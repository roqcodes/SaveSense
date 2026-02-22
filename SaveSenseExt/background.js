/* ── SaveSense – Background Service Worker ──── */

const SUPABASE_URL = 'https://ljfzdriqsmyzhcmospif.supabase.co';
const SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqZnpkcmlxc215emhjbW9zcGlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MzIwODQsImV4cCI6MjA4NzIwODA4NH0.Kmx521-51IXn_zzC0RM6Cc1fNZj2nJv-gXaWyuzw2eM';

console.log('[SaveSense BG] Background service worker started');

/* ── Listen for sign-in requests from popup ──── */

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'googleSignIn') {
        handleGoogleSignIn().then(sendResponse);
        return true; // keep the message channel open for async response
    }
});

/* ── Google OAuth Flow ───────────────────────── */

async function handleGoogleSignIn() {
    console.log('[SaveSense BG] ── GOOGLE SIGN IN START ──');

    const redirectUrl = chrome.identity.getRedirectURL();
    console.log('[SaveSense BG] Redirect URL:', redirectUrl);

    const authUrl = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectUrl)}`;

    try {
        // Open Google auth in a new tab
        const authTab = await chrome.tabs.create({ url: authUrl });
        console.log('[SaveSense BG] Opened auth tab:', authTab.id);

        // Wait for the tab to redirect back
        const responseUrl = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                chrome.tabs.onUpdated.removeListener(listener);
                chrome.tabs.onRemoved.removeListener(onRemove);
                reject(new Error('Sign-in timed out.'));
            }, 120000);

            const onRemove = (tabId) => {
                if (tabId === authTab.id) {
                    clearTimeout(timeout);
                    chrome.tabs.onUpdated.removeListener(listener);
                    chrome.tabs.onRemoved.removeListener(onRemove);
                    reject(new Error('Sign-in was cancelled.'));
                }
            };

            const listener = (tabId, changeInfo) => {
                if (tabId !== authTab.id || !changeInfo.url) return;
                console.log('[SaveSense BG] Tab URL changed:', changeInfo.url.substring(0, 80));

                if (changeInfo.url.startsWith(redirectUrl)) {
                    clearTimeout(timeout);
                    chrome.tabs.onUpdated.removeListener(listener);
                    chrome.tabs.onRemoved.removeListener(onRemove);
                    chrome.tabs.remove(authTab.id).catch(() => { });
                    resolve(changeInfo.url);
                }
            };

            chrome.tabs.onUpdated.addListener(listener);
            chrome.tabs.onRemoved.addListener(onRemove);
        });

        console.log('[SaveSense BG] Callback URL received');

        // Parse tokens from URL fragment
        const hashParams = new URLSearchParams(responseUrl.split('#')[1]);
        const access_token = hashParams.get('access_token');
        const refresh_token = hashParams.get('refresh_token');
        const expires_in = hashParams.get('expires_in');

        if (!access_token) {
            console.error('[SaveSense BG] ❌ No access_token');
            return { error: 'Authentication failed. No token received.' };
        }

        console.log('[SaveSense BG] ✅ Got access token');

        // Fetch user info
        const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${access_token}`,
            },
        });

        if (!userRes.ok) {
            return { error: 'Failed to get user info.' };
        }

        const user = await userRes.json();
        console.log('[SaveSense BG] ✅ User:', user.email);

        const session = {
            access_token,
            refresh_token,
            user_id: user.id,
            email: user.email,
            expires_at: Math.floor(Date.now() / 1000) + Number(expires_in || 3600),
        };

        // Save session
        await chrome.storage.local.set({ supabase_session: session });
        console.log('[SaveSense BG] Session saved');

        return { session };
    } catch (err) {
        console.error('[SaveSense BG] ❌ ERROR:', err.message);
        if (err.message.includes('cancel')) {
            return { error: 'Sign-in was cancelled.' };
        }
        return { error: err.message || 'Google sign-in failed.' };
    }
}
