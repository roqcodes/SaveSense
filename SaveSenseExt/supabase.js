/* ── Supabase REST Client + Auth ──────────────── */

const SUPABASE_URL = 'https://ljfzdriqsmyzhcmospif.supabase.co';
const SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqZnpkcmlxc215emhjbW9zcGlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MzIwODQsImV4cCI6MjA4NzIwODA4NH0.Kmx521-51IXn_zzC0RM6Cc1fNZj2nJv-gXaWyuzw2eM';

const TABLE = 'shared_entries';
const REST_BASE = `${SUPABASE_URL}/rest/v1/${TABLE}`;
const AUTH_BASE = `${SUPABASE_URL}/auth/v1`;

console.log('[SaveSense] Supabase client initialised');

/* ── Session Management ──────────────────────── */

async function supabaseSaveSession(session) {
    return new Promise(resolve => {
        chrome.storage.local.set({ supabase_session: session }, resolve);
    });
}

async function supabaseGetSession() {
    return new Promise(resolve => {
        chrome.storage.local.get({ supabase_session: null }, data => {
            resolve(data.supabase_session);
        });
    });
}

async function supabaseClearSession() {
    return new Promise(resolve => {
        chrome.storage.local.remove('supabase_session', resolve);
    });
}

/* ── Auth Headers (dynamic) ──────────────────── */

async function getHeaders() {
    const session = await supabaseGetSession();
    const token = session?.access_token || SUPABASE_ANON_KEY;
    return {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
    };
}

/* ── Sign In with Google (via background script) ── */

async function supabaseSignInWithGoogle() {
    console.log('[SaveSense] Requesting Google sign-in via background...');

    return new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: 'googleSignIn' }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('[SaveSense] ❌ Message error:', chrome.runtime.lastError.message);
                resolve({ error: 'Could not connect to background. Please reload the extension.' });
                return;
            }
            console.log('[SaveSense] Got response from background:', response);
            resolve(response);
        });
    });
}

/* ── Sign Out ────────────────────────────────── */

async function supabaseSignOut() {
    console.log('[SaveSense] ── SIGN OUT ──');
    await supabaseClearSession();
    console.log('[SaveSense] Session cleared');
}

/* ── Platform Detection ──────────────────────── */

function detectPlatform(url) {
    try {
        const hostname = new URL(url).hostname.toLowerCase();
        if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) return 'youtube';
        if (hostname.includes('twitter.com') || hostname.includes('x.com')) return 'twitter';
        if (hostname.includes('instagram.com')) return 'instagram';
        if (hostname.includes('reddit.com')) return 'reddit';
        if (hostname.includes('github.com')) return 'github';
        if (hostname.includes('linkedin.com')) return 'linkedin';
        return 'web';
    } catch {
        return 'web';
    }
}

/* ── Insert Bookmark ─────────────────────────── */

async function supabaseInsert(tabInfo) {
    console.log('[SaveSense] ── INSERT START ──');

    const session = await supabaseGetSession();
    if (!session) {
        console.error('[SaveSense] ❌ Not authenticated');
        return;
    }

    const platform = detectPlatform(tabInfo.url);
    console.log('[SaveSense] Detected platform:', platform);

    const metadataObj = {
        image: tabInfo.image || '',
        title: tabInfo.title || '',
        source: 'savesense_extension',
        captured_at: new Date().toISOString(),
        description: tabInfo.description || '',
    };

    const row = {
        user_id: session.user_id,
        content_type: 'weburl',
        value: tabInfo.url,
        platform: platform,
        metadata: metadataObj,
        is_processed: false,
    };

    console.log('[SaveSense] Row to insert:', JSON.stringify(row, null, 2));

    try {
        const hdrs = await getHeaders();
        const res = await fetch(REST_BASE, {
            method: 'POST',
            headers: hdrs,
            body: JSON.stringify(row),
        });

        console.log('[SaveSense] Response status:', res.status, res.statusText);

        if (res.ok) {
            const data = await res.json();
            console.log('[SaveSense] ✅ INSERT SUCCESS:', JSON.stringify(data, null, 2));
        } else {
            const errText = await res.text();
            console.error('[SaveSense] ❌ INSERT FAILED:', res.status, errText);
        }
    } catch (err) {
        console.error('[SaveSense] ❌ INSERT ERROR:', err.message);
    }

    console.log('[SaveSense] ── INSERT END ──');
}

/* ── Delete Bookmark ─────────────────────────── */

async function supabaseDelete(url) {
    console.log('[SaveSense] ── DELETE START ──');
    console.log('[SaveSense] Deleting entry with value:', url);

    try {
        const hdrs = await getHeaders();
        const deleteUrl = `${REST_BASE}?value=eq.${encodeURIComponent(url)}`;
        const res = await fetch(deleteUrl, {
            method: 'DELETE',
            headers: hdrs,
        });

        console.log('[SaveSense] Response status:', res.status, res.statusText);

        if (res.ok) {
            const data = await res.json().catch(() => []);
            console.log('[SaveSense] ✅ DELETE SUCCESS:', JSON.stringify(data, null, 2));
        } else {
            const errText = await res.text();
            console.error('[SaveSense] ❌ DELETE FAILED:', res.status, errText);
        }
    } catch (err) {
        console.error('[SaveSense] ❌ DELETE ERROR:', err.message);
    }

    console.log('[SaveSense] ── DELETE END ──');
}
