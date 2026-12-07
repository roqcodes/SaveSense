export type SaveCategory =
  | 'Events'
  | 'Food'
  | 'Travel'
  | 'Watchlist'
  | 'Products'
  | 'General';

export type WatchlistFormat = 'Film' | 'Series' | 'Essay';

export interface SaveDetailField {
  label: string;
  value: string;
  tabular?: boolean;
}

export interface SaveItem {
  id: string;
  title: string;
  category: SaveCategory;
  summary: string;
  sourceDomain: string;
  sourceUrl: string;
  relativeTime: string;
  createdAt: string;
  imageUrl?: string;
  imageAlt?: string;
  matchScore?: number;
  countdownLabel?: string;
  tags: string[];
  detailsTitle: string;
  details: SaveDetailField[];
  insights: string[];
  // Event specific
  isUpcomingEvent?: boolean;
  eventDay?: string;
  eventMonth?: string;
  eventTime?: string;
  eventVenue?: string;
  eventType?: string;
  eventSubtitle?: string;
  calendarAdded?: boolean;
  // Food specific
  city?: 'Tokyo' | 'San Francisco' | 'Recipe';
  priceTier?: '$' | '$$' | '$$$';
  foodKind?: 'ramen' | 'bakery' | 'recipe' | 'coffee' | 'dining';
  foodFooterNote?: string;
  // Travel specific
  destination?: 'Kyoto' | 'Lisbon';
  stayNeighborhood?: string;
  // Products specific
  price?: number;
  productSubcategory?: string;
  priceAlert?: boolean;
  // General specific
  generalKind?: string;
  readTime?: string;
  // Location / Maps
  venueQuery?: string;
  // Watchlist specific
  mediaFormat?: WatchlistFormat;
  platform?: string;
  duration?: string;
  watched?: boolean;
}

export interface PendingLink {
  id: string;
  url: string;
  displayUrl: string;
  capturedAt: string;
  captureSource: string;
  suggestedTitle: string;
  suggestedCategory: SaveCategory;
  suggestedSummary: string;
  suggestedTags: string[];
  suggestedDetailsTitle: string;
  suggestedDetails: SaveDetailField[];
  suggestedInsights: string[];
  mediaFormat?: WatchlistFormat;
  platform?: string;
  duration?: string;
  venueQuery?: string;
  price?: number;
  productSubcategory?: string;
  city?: 'Tokyo' | 'San Francisco' | 'Recipe';
  priceTier?: '$' | '$$' | '$$$';
  foodKind?: 'ramen' | 'bakery' | 'recipe' | 'coffee' | 'dining';
  foodFooterNote?: string;
  generalKind?: string;
  readTime?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
}

export type ActiveRoute =
  | 'stack'
  | 'library'
  | 'events'
  | 'food'
  | 'travel'
  | 'watchlist'
  | 'products'
  | 'general'
  | 'detail';

export type StackViewMode = 'stack' | 'timeline';
