
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { load } from "https://esm.sh/cheerio@1.0.0-rc.12";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY');
const TMDB_API_KEY = Deno.env.get('TMDB_API_KEY'); // optional, for movie validation

// ─── Google Share Link Resolution ─────────────────────────────────────
// share.google URLs use HTML/JS redirects, not HTTP 3xx.
// We resolve them by following up to 5 redirect hops and parsing HTML.

async function resolveRedirectChain(url: string, maxHops = 5): Promise<string> {
    let currentUrl = url;
    for (let i = 0; i < maxHops; i++) {
        try {
            const res = await fetch(currentUrl, {
                redirect: 'manual', // don't auto-follow — we want to inspect
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
                }
            });

            // HTTP redirect (301/302/307/308)
            const location = res.headers.get('location');
            if (location && res.status >= 300 && res.status < 400) {
                currentUrl = new URL(location, currentUrl).href;
                console.log(`[Redirect ${i + 1}] HTTP ${res.status} → ${currentUrl}`);
                continue;
            }

            // HTML-based redirect: look for meta refresh or JS location
            if (res.ok) {
                const html = await res.text();

                // Check meta refresh: <meta http-equiv="refresh" content="0;url=...">
                const metaRefresh = html.match(/meta[^>]*http-equiv=["']refresh["'][^>]*content=["'][^"']*url=([^"'\s>]+)/i);
                if (metaRefresh) {
                    currentUrl = new URL(metaRefresh[1], currentUrl).href;
                    console.log(`[Redirect ${i + 1}] Meta refresh → ${currentUrl}`);
                    continue;
                }

                // Check JS redirect: window.location = "..." or location.href = "..."
                const jsRedirect = html.match(/(?:window\.)?location(?:\.href)?\s*=\s*["']([^"']+)["']/i);
                if (jsRedirect) {
                    currentUrl = new URL(jsRedirect[1], currentUrl).href;
                    console.log(`[Redirect ${i + 1}] JS redirect → ${currentUrl}`);
                    continue;
                }

                // Check for share.google internal link pattern
                const $ = load(html);
                const firstLink = $('a[href*="google.com/search"], a[href*="share.google/search"]').first().attr('href');
                if (firstLink) {
                    currentUrl = new URL(firstLink, currentUrl).href;
                    console.log(`[Redirect ${i + 1}] Link extraction → ${currentUrl}`);
                    continue;
                }
            }

            // No more redirects found
            break;
        } catch (e) {
            console.error(`[Redirect ${i + 1}] Error:`, e);
            break;
        }
    }
    return currentUrl;
}

// Extract search query from Google search URLs
function extractGoogleSearchQuery(url: string): string | null {
    try {
        const u = new URL(url);
        if (u.hostname.includes('google') && u.pathname.includes('/search')) {
            const q = u.searchParams.get('q');
            if (q) return q.trim();
        }
        // Also handle share.google/search?q=...
        if (u.hostname === 'share.google' && u.searchParams.has('q')) {
            return u.searchParams.get('q')!.trim();
        }
    } catch { /* ignore */ }
    return null;
}

// Clean up a movie title extracted from a search query
function cleanMovieTitle(query: string): string {
    return query
        .replace(/\b(movie|trailer|full movie|official trailer|teaser|review|cast|release date|box office)\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
}

// ─── TMDb Validation ──────────────────────────────────────────────────
// Uses TMDb API to validate if a query is a real movie/TV show.
// Returns enriched metadata if found, null otherwise.

interface TMDbResult {
    title: string;
    overview: string;
    posterUrl: string | null;
    releaseDate: string | null;
    rating: number | null;
    mediaType: 'movie' | 'tv';
    genres: string[];
    watched: boolean;
}

async function validateWithTMDb(query: string): Promise<TMDbResult | null> {
    if (!TMDB_API_KEY) {
        console.log('[TMDb] No API key set, skipping validation');
        return null;
    }

    try {
        const searchUrl = `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1`;
        console.log('[TMDb] Searching:', query);

        const res = await fetch(searchUrl);
        if (!res.ok) {
            console.warn('[TMDb] API error:', res.status);
            return null;
        }

        const data = await res.json();
        const results = data.results || [];

        // Find the first movie or TV result
        const match = results.find((r: any) => r.media_type === 'movie' || r.media_type === 'tv');
        if (!match) {
            console.log('[TMDb] No movie/TV match found');
            return null;
        }

        // Get genre names if available
        let genres: string[] = [];
        if (match.genre_ids && match.genre_ids.length > 0) {
            try {
                const genreRes = await fetch(
                    `https://api.themoviedb.org/3/genre/${match.media_type}/list?api_key=${TMDB_API_KEY}&language=en-US`
                );
                if (genreRes.ok) {
                    const genreData = await genreRes.json();
                    const genreMap = new Map(genreData.genres.map((g: any) => [g.id, g.name]));
                    genres = match.genre_ids
                        .map((id: number) => genreMap.get(id))
                        .filter(Boolean) as string[];
                }
            } catch { /* ignore genre fetch errors */ }
        }

        const title = match.title || match.name;
        console.log(`[TMDb] Match found: "${title}" (${match.media_type})`);

        return {
            title,
            overview: match.overview || '',
            posterUrl: match.poster_path
                ? `https://image.tmdb.org/t/p/w500${match.poster_path}`
                : null,
            releaseDate: match.release_date || match.first_air_date || null,
            rating: match.vote_average || null,
            mediaType: match.media_type,
            genres,
            watched: false,
        };
    } catch (e) {
        console.error('[TMDb] Error:', e);
        return null;
    }
}

// ─── Main Handler ─────────────────────────────────────────────────────

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { content, metadata, content_type } = await req.json();

        if (!OPENROUTER_API_KEY) {
            throw new Error('OPENROUTER_API_KEY is not set');
        }

        let additionalContext = "";
        let movieContext = ""; // enriched context from share.google + TMDb

        // ── Handle share.google links specially ────────────────────────
        const isGoogleShare = typeof content === 'string' &&
            (content.includes('share.google/') || content.includes('share.google.com/'));

        if (isGoogleShare && content_type === 'weburl') {
            console.log('[GoogleShare] Detected Google Share link:', content);

            // Step 1: Resolve redirects
            const resolvedUrl = await resolveRedirectChain(content);
            console.log('[GoogleShare] Final resolved URL:', resolvedUrl);

            // Step 2: Extract search query
            let movieTitle = extractGoogleSearchQuery(resolvedUrl);

            // If no query param, try fetching the page and extracting from title/og:title
            if (!movieTitle) {
                try {
                    const res = await fetch(resolvedUrl, {
                        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36' }
                    });
                    if (res.ok) {
                        const html = await res.text();
                        const $ = load(html);
                        movieTitle = $('meta[property="og:title"]').attr('content')
                            || $('title').text()
                            || null;
                        if (movieTitle) {
                            movieTitle = movieTitle
                                .replace(/\s*[-–|]\s*Google\s*(Search)?/gi, '')
                                .trim();
                        }
                    }
                } catch (e) {
                    console.error('[GoogleShare] Fallback title extraction failed:', e);
                }
            }

            if (movieTitle) {
                const cleanTitle = cleanMovieTitle(movieTitle);
                console.log('[GoogleShare] Extracted title:', cleanTitle);

                // Step 3: Validate with TMDb
                const tmdbResult = await validateWithTMDb(cleanTitle);

                if (tmdbResult) {
                    movieContext = `
[IMPORTANT — Movie/TV Show Validated via TMDb Database]
This content is a confirmed ${tmdbResult.mediaType === 'tv' ? 'TV Series' : 'Movie'}.
Title: ${tmdbResult.title}
Overview: ${tmdbResult.overview}
${tmdbResult.releaseDate ? `Release Date: ${tmdbResult.releaseDate}` : ''}
${tmdbResult.rating ? `Rating: ${tmdbResult.rating}/10` : ''}
${tmdbResult.genres.length > 0 ? `Genres: ${tmdbResult.genres.join(', ')}` : ''}
${tmdbResult.posterUrl ? `Poster Image: ${tmdbResult.posterUrl}` : ''}

CLASSIFICATION: This MUST be classified as "watchlist".
Use these tags: #watchlist, #${tmdbResult.mediaType}, #${tmdbResult.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}, ${tmdbResult.genres.map(g => '#' + g.toLowerCase().replace(/\s+/g, '_')).join(', ')}
Use the poster URL as the image_url in the media field.
Include watchlist_details: { media_type: "${tmdbResult.mediaType}", title: "${tmdbResult.title}", poster_url: "${tmdbResult.posterUrl || ''}", watched: false }
`;
                } else {
                    // TMDb didn't validate, but the query strongly suggests entertainment
                    movieContext = `
[Google Share Link — Likely Entertainment Content]
The user shared a Google Search link. The search query was: "${cleanTitle}"
This is likely a movie, TV show, or entertainment content the user wants to watch later.
If this appears to be about a movie, TV show, web series, sitcom, or video content → classify as "watchlist".
Add tags: #watchlist and any relevant genre/title tags.
`;
                }
            } else {
                movieContext = `
[Google Share Link — Could not extract search query]
The user shared a Google Share link (${content}) which redirected to: ${resolvedUrl}
Try to determine what this content is about from whatever context is available.
If it relates to a movie or TV show → classify as "watchlist".
`;
            }
        }

        // ── Standard URL scraping (skip for share.google since we handled it above) ──
        if (content_type === 'weburl' && typeof content === 'string' && content.startsWith('http') && !isGoogleShare) {
            try {
                console.log(`Fetching content for URL: ${content}`);
                const res = await fetch(content, {
                    headers: {
                        'User-Agent': 'SaveSenseBot/1.0 (Education; +https://savesense.app)'
                    }
                });

                if (res.ok) {
                    const contentType = res.headers.get('content-type') || '';
                    if (contentType.includes('text/html')) {
                        const html = await res.text();
                        const $ = load(html);

                        // Remove scripts, styles, and other noise
                        $('script, style, nav, footer, header, iframe, noscript').remove();

                        // Get main text
                        const bodyText = $('body').text().replace(/\s\s+/g, ' ').trim();

                        // Truncate to reasonable length to avoid token limits (approx 10k chars)
                        additionalContext = bodyText.slice(0, 10000);
                        console.log("Successfully scraped content, length:", additionalContext.length);
                    }
                } else {
                    console.warn(`Failed to fetch URL: ${res.status} ${res.statusText}`);
                }
            } catch (fetchError) {
                console.error("Error fetching/scraping URL:", fetchError);
                // Continue without additional context
            }
        }

        const prompt = `
You are an AI assistant for the SaveSense app.
Your goal is to analyze the following content and extract structured data.

Input Content:
Type: ${content_type}
URL/Content: ${content}
Metadata: ${JSON.stringify(metadata)}

[Scraped Website Content (High Priority)]:
${additionalContext ? additionalContext : "No additional content could be scraped."}

${movieContext ? movieContext : ""}

Step 1 — Define Intent Categories
Classify the content into ONE of these top-level categories:
- event (conferences, meetups, workshops, hackathons, concerts, sales, deadlines)
- product (items for purchase, deals, reviews)
- travel (destinations, trips, hotels, itineraries)
- food (restaurants, recipes, food reviews, cafes)
- watchlist (movies, TV series, sitcoms, web series, anime, documentaries, video content intended for later viewing)
- general (anything that does not fit the above)

Step 2 — Define Structured Output Schema
Output strictly in the following JSON format:

{
  "intent_type": "event | product | travel | food | watchlist | general",
  "priority_score": 0-100,
  "title": "string",
  "summary": "string",
  "media": {
    "image_url": "string | null",
    "thumbnail_url": "string | null"
  },
  "time_sensitive": {
    "is_time_sensitive": boolean,
    "start_date": "ISO8601 string | null",
    "end_date": "ISO8601 string | null",
    "deadline": "ISO8601 string | null"
  },
  "location": {
    "venue_name": "string | null",
    "address": "string | null",
    "maps_link": "string | null"
  },
  "product_details": {
    "product_name": "string | null",
    "category": "string | null",
    "price": "string | null",
    "brand": "string | null"
  },
  "registration_url": "string | null",
  "watchlist_details": {
    "media_type": "movie | tv",
    "title": "string",
    "poster_url": "string | null",
    "watched": false
  },
  "bullets": ["string"],
  "tags": ["string"],
  "confidence_score": 0-1
}

Rules:
- Never invent missing data. Leave fields null if not available.
- Use the [Scraped Website Content] as the primary source of truth for details like ingredients, schedules, prices, etc.
- If event has date → mark time_sensitive true.
- If sale mentioned → treat as event.
- Extract location only if explicitly present.
- For location data, always generate a maps_link in the format "https://www.google.com/maps/search/?api=1&query=PLACE+NAME+ADDRESS" if venue_name or address is available.
- If the content is about a movie, TV show, web series, sitcom, anime, or any video content intended for later viewing → classify as "watchlist".
- For watchlist items, always populate watchlist_details.
- If the content is an event with a registration/RSVP link, extract that URL into registration_url.
- Use bullets for useful structured insights.
- Assign priority_score (0–100).
- Assign confidence_score (0–1).
- Output ONLY valid JSON. No explanation.
`;

        console.log("Analyzing content with length:", content?.length);
        console.log("OpenRouter Key Set:", !!OPENROUTER_API_KEY, "Length:", OPENROUTER_API_KEY?.length);
        if (movieContext) console.log("[MovieContext] Injected enriched movie context");

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                "model": "google/gemini-2.0-flash-001",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a helpful assistant that outputs only valid JSON."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`OpenRouter API error: ${response.status} ${errorText}`);
        }


        const data = await response.json();

        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            console.error("Unexpected OpenRouter response format:", data);
            throw new Error("Invalid response from AI provider");
        }

        const rawContent = data.choices[0].message.content;
        console.log("Raw AI Content:", rawContent);

        // Try to parse the JSON to ensure it's valid
        let analysisResult;
        try {
            // Find the first '{' and last '}' to handle potential markdown wrapper
            const firstBrace = rawContent.indexOf('{');
            const lastBrace = rawContent.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1) {
                const jsonString = rawContent.substring(firstBrace, lastBrace + 1);
                analysisResult = JSON.parse(jsonString);
            } else {
                analysisResult = JSON.parse(rawContent);
            }
        } catch (e) {
            console.error("Failed to parse LLM response", rawContent);
            throw new Error("Failed to parse LLM response as JSON");
        }

        return new Response(JSON.stringify(analysisResult), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error) {
        console.error("Edge Function Error:", error);
        return new Response(JSON.stringify({ error: error.message, stack: error.stack }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        });
    }
});
