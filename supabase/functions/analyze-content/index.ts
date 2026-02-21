
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { load } from "https://esm.sh/cheerio@1.0.0-rc.12";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY');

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

        // Attempt to fetch and scrape if it's a URL
        if (content_type === 'weburl' && typeof content === 'string' && content.startsWith('http')) {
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

Step 1 — Define Intent Categories
Classify the content into ONE of these top-level categories:
- event
- product
- travel
- food
- content_cluster
- general

Step 2 — Define Structured Output Schema
Output strictly in the following JSON format:

{
  "intent_type": "event | product | travel | food | content_cluster | general",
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
- Use bullets for useful structured insights.
- Assign priority_score (0–100).
- Assign confidence_score (0–1).
- Output ONLY valid JSON. No explanation.
`;

        console.log("Analyzing content with length:", content?.length);
        console.log("OpenRouter Key Set:", !!OPENROUTER_API_KEY, "Length:", OPENROUTER_API_KEY?.length);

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
