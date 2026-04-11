export const getPlatform = (url: string): string | null => {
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

export const fetchTwitterMetadata = async (url: string) => {
    try {
        const tweetIdMatch = url.match(/status\/(\d+)/);
        if (!tweetIdMatch) return null;
        const tweetId = tweetIdMatch[1];
        console.log('[Scraper] Detected Twitter URL. Fetching social data for ID:', tweetId);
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
        console.log('[Scraper] Twitter API fetch failed:', error);
    }
    return null;
};

export const fetchRedditMetadata = async (url: string) => {
    try {
        let cleanUrl = url.split('?')[0];
        if (cleanUrl.includes('/s/') || cleanUrl.includes('redd.it')) {
            console.log('[Scraper] Resolving Reddit shortlink:', cleanUrl);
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
                    console.log('[Scraper] Resolved to:', cleanUrl);
                }
            } catch (e) {
                console.log('[Scraper] Shortlink resolution failed', e);
            }
        }
        const jsonUrl = cleanUrl.endsWith('/') ? `${cleanUrl}.json` : `${cleanUrl}/.json`;
        console.log('[Scraper] Fetching Reddit JSON:', jsonUrl);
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
        console.log('[Scraper] Reddit error:', e);
    }
    return null;
};

export const fetchUrlMetadata = async (url: string) => {
    try {
        console.log('[Scraper] Scrambling generic metadata for:', url.substring(0, 50));

        // Add a timeout to prevent hanging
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
        console.log('[Scraper] Fetch complete, content length:', html.length);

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
        const siteName = getMeta('site_name') || '';

        console.log('[Scraper] Metadata extracted:', title);
        return { title, image, description, siteName };
    } catch (error: any) {
        console.log('[Scraper] Metadata fetch failed or timed out:', error.message || error);
        return { title: 'Untitled Link' };
    }
};
