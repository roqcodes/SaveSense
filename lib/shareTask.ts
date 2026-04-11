import { ToastAndroid, Platform, Alert, DeviceEventEmitter } from 'react-native';

const showToast = (message: string, duration = ToastAndroid.SHORT) => {
    if (Platform.OS === 'android') {
        ToastAndroid.show(message, duration);
    } else {
        Alert.alert('SaveSense', message);
    }
};
import { scrapeInstagramPost } from './instagramScraper';
import { supabase } from './supabase';

const getPlatform = (url: string): string | null => {
    if (!url) return null;
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('instagram.com')) return 'instagram';
    if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) return 'twitter';
    if (lowerUrl.includes('facebook.com') || lowerUrl.includes('fb.watch')) return 'facebook';
    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) return 'youtube';
    if (lowerUrl.includes('reddit.com')) return 'reddit';
    if (lowerUrl.includes('tiktok.com')) return 'tiktok';
    return 'web';
};

const fetchTwitterMetadata = async (url: string) => {
    try {
        const tweetIdMatch = url.match(/status\/(\d+)/);
        if (!tweetIdMatch) return null;
        const tweetId = tweetIdMatch[1];
        console.log('[Headless] Detected Twitter URL. Fetching social data for ID:', tweetId);
        const response = await fetch(`https://api.vxtwitter.com/status/${tweetId}`);
        const data = await response.json();
        if (data) {
            return {
                title: `${data.user_name} (@${data.user_screen_name})`,
                description: data.text,
                image: data.mediaURLs?.[0] || data.user_profile_image_url,
                author_avatar: data.user_profile_image_url,
                raw_data: data
            };
        }
    } catch (error) {
        console.log('[Headless] Twitter API fetch failed:', error);
    }
    return null;
};

const fetchRedditMetadata = async (url: string) => {
    try {
        let cleanUrl = url.split('?')[0];
        if (cleanUrl.includes('/s/') || cleanUrl.includes('redd.it')) {
            console.log('[Headless] Resolving Reddit shortlink:', cleanUrl);
            try {
                const redirectResponse = await fetch(cleanUrl, {
                    method: 'HEAD',
                    redirect: 'follow',
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    }
                });
                if (redirectResponse.url && redirectResponse.url !== cleanUrl) {
                    cleanUrl = redirectResponse.url.split('?')[0];
                    console.log('[Headless] Resolved to:', cleanUrl);
                }
            } catch (e) {
                console.log('[Headless] Shortlink resolution failed', e);
            }
        }
        const jsonUrl = cleanUrl.endsWith('/') ? `${cleanUrl}.json` : `${cleanUrl}/.json`;
        console.log('[Headless] Fetching Reddit JSON:', jsonUrl);
        const response = await fetch(jsonUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        if (!response.ok) return null;
        const text = await response.text();
        if (text.trim().startsWith('<')) {
            throw new Error('Received HTML instead of JSON (likely a redirect page)');
        }
        const data = JSON.parse(text);
        const post = data?.[0]?.data?.children?.[0]?.data;
        if (post) {
            return {
                title: post.title,
                description: post.selftext || `Shared from r/${post.subreddit}`,
                image: post.url_overridden_by_dest || post.thumbnail,
                author_avatar: null,
                source: 'reddit_api',
                subreddit: `r/${post.subreddit}`,
                author: `u/${post.author}`
            };
        }
    } catch (e) {
        console.log('[Headless] Reddit error:', e);
    }
    return null;
};

const fetchUrlMetadata = async (url: string) => {
    try {
        console.log('[Headless] Scrambling generic metadata for:', url.substring(0, 50));

        // Add a timeout to prevent hanging in headless task
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36'
            },
            signal: controller.signal
        });

        clearTimeout(timeout);
        const html = await response.text();
        console.log('[Headless] Fetch complete, content length:', html.length);

        const getMeta = (propName: string) => {
            const regexes = [
                new RegExp(`<meta[^>]*property=["']og:${propName}["'][^>]*content=["']([^"']*)["']`, 'i'),
                new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:${propName}["']`, 'i'),
                new RegExp(`<meta[^>]*name=["']${propName}["'][^>]*content=["']([^"']*)["']`, 'i'),
                new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*name=["']${propName}["']`, 'i'),
            ];
            for (const regex of regexes) {
                const match = html.match(regex);
                if (match) return match[1];
            }
            return undefined;
        };
        const title = getMeta('title') ||
            html.match(/<title>([^<]*)<\/title>/i)?.[1]?.replace(' - YouTube', '') ||
            'Untitled Link';
        const image = getMeta('image');
        const description = getMeta('og:description') || getMeta('description');

        console.log('[Headless] Metadata extracted:', title);
        return { title, image, description };
    } catch (error: any) {
        console.log('[Headless] Metadata fetch failed or timed out:', error.message || error);
        return { title: 'Untitled Link' };
    }
};

const shareTask = async (taskData: any) => {
    console.log('[Headless] New share task intercepted.');
    const { text } = taskData;
    if (!text) {
        console.error('[Headless] No text in taskData');
        return;
    }
    try {
        console.log('[Headless] Checking auth...');
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            console.error('[Headless] Authentication fail:', authError?.message || 'No user session');
            showToast('Please login to SaveSense first', ToastAndroid.LONG);
            return;
        }

        console.log('[Headless] Auth success for:', user.email);

        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const matches = text.match(urlRegex);
        const extractedUrl = matches ? matches[0] : null;

        let metadata: any = {
            source: 'android_native_background',
            captured_at: new Date().toISOString()
        };
        let platform = 'text';
        let contentType = 'text';
        let finalValue = text;

        if (extractedUrl) {
            console.log('[Headless] Processing as URL:', extractedUrl.substring(0, 50));
            platform = getPlatform(extractedUrl) || 'web';
            let socialMeta: any = null;

            if (platform === 'twitter') {
                socialMeta = await fetchTwitterMetadata(extractedUrl);
            } else if (platform === 'instagram') {
                console.log('[Headless] Detected Instagram. Invoking scraper (local)...');
                const shortcodeMatch = extractedUrl.match(/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/);
                if (shortcodeMatch) {
                    try {
                        const data = await scrapeInstagramPost(shortcodeMatch[1]);
                        if (data) {
                            socialMeta = {
                                title: data.author ? `${data.author} on Instagram` : 'Instagram Post',
                                description: data.caption,
                                image: data.mediaUrl || data.author_avatar,
                                author_avatar: data.author_avatar,
                                source: 'headless_share_instagram'
                            };
                            if (data.isVideo) socialMeta.isVideo = true;
                        }
                    } catch (e) {
                        console.error('[Headless] Instagram scrape failed:', e);
                    }
                }
            } else if (platform === 'reddit') {
                socialMeta = await fetchRedditMetadata(extractedUrl);
            }

            if (socialMeta) {
                console.log('[Headless] Social metadata found');
                metadata = { ...metadata, ...socialMeta };
            }

            if (!metadata.title || metadata.title === 'Untitled Link') {
                console.log('[Headless] Fetching generic metadata...');
                const scraped = await fetchUrlMetadata(extractedUrl);
                metadata = { ...metadata, ...scraped };
                if (socialMeta?.title) metadata.title = socialMeta.title;
            }

            contentType = 'weburl';
            finalValue = extractedUrl;
        }

        console.log('[Headless] Checking for duplicates in DB for value:', finalValue.substring(0, 50));
        const { data: existing, error: checkError } = await supabase
            .from('shared_entries')
            .select('id')
            .eq('user_id', user.id)
            .eq('value', finalValue)
            .maybeSingle();

        if (checkError) {
            console.error('[Headless] DB Check Error:', checkError.message);
            throw checkError;
        }

        if (existing) {
            console.log('[Headless] Already exists, ID:', existing.id);
            showToast('Link already saved!', ToastAndroid.SHORT);
            return;
        }

        console.log('[Headless] Sending to Supabase...');
        const { data: insertedData, error: insertError } = await supabase.from('shared_entries').insert({
            user_id: user.id,
            content_type: contentType,
            value: finalValue,
            platform: platform,
            metadata: metadata,
        }).select();

        if (insertError) {
            console.error('[Headless] Insert Error:', insertError.message);
            throw insertError;
        }

        console.log('[Headless] Save confirmed. Row ID:', insertedData?.[0]?.id);
        DeviceEventEmitter.emit('onNewShareSaved');
    } catch (error: any) {
        console.error('[Headless] Fatal task error:', error.message || error);
        showToast('Failed to save link', ToastAndroid.SHORT);
    }
};

export default shareTask;
