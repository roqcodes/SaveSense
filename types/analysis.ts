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
    city?: string | null;
    neighborhood?: string | null;
  };
  product_details: {
    product_name: string | null;
    category: string | null;
    price: string | null;
    brand: string | null;
  };
  place?: {
    kind: string | null;
    price_tier: string | null;
  };
  watchlist_details?: {
    format: 'Film' | 'Series' | 'Essay' | null;
    platform: string | null;
    duration: string | null;
  };
  registration_url: string | null;
  bullets: string[];
  tags: string[];
  confidence_score: number;
}
