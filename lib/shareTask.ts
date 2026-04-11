import { ToastAndroid } from 'react-native';
import { scrapeInstagramPost } from './instagramScraper';
import { supabase } from './supabase';

import { getPlatform, fetchTwitterMetadata, fetchRedditMetadata, fetchUrlMetadata } from './scraper';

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
            ToastAndroid.show('Please login to SaveSense first', ToastAndroid.LONG);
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
            ToastAndroid.show('Link already saved!', ToastAndroid.SHORT);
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
        ToastAndroid.show('Link Saved!', ToastAndroid.SHORT);
    } catch (error: any) {
        console.error('[Headless] Fatal task error:', error.message || error);
        ToastAndroid.show('Failed to save link', ToastAndroid.SHORT);
    }
};

export default shareTask;
