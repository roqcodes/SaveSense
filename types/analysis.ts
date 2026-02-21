export type IntentType = 'event' | 'product' | 'travel' | 'food' | 'watchlist' | 'general';

export interface AnalysisResult {
    intent_type: IntentType;
    priority_score: number;
    title: string;
    summary: string;
    media: {
        image_url: string | null;
        thumbnail_url: string | null;
    };
    time_sensitive: {
        is_time_sensitive: boolean;
        start_date: string | null;
        end_date: string | null;
        deadline: string | null;
    };
    location: {
        venue_name: string | null;
        address: string | null;
        maps_link: string | null;
    };
    product_details: {
        product_name: string | null;
        category: string | null;
        price: string | null;
        brand: string | null;
    };
    registration_url: string | null;
    watchlist_details?: {
        media_type: 'movie' | 'tv';
        title: string;
        poster_url: string | null;
        watched: boolean;
    };
    bullets: string[];
    tags: string[];
    confidence_score: number;
}
