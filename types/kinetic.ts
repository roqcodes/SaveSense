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
  isUpcomingEvent?: boolean;
  eventDay?: string;
  eventMonth?: string;
  eventTime?: string;
  eventVenue?: string;
  eventType?: string;
  eventSubtitle?: string;
  calendarAdded?: boolean;
  city?: string;
  priceTier?: '$' | '$$' | '$$$' | string;
  foodKind?: 'ramen' | 'bakery' | 'recipe' | 'coffee' | 'dining' | string;
  foodFooterNote?: string;
  destination?: string;
  stayNeighborhood?: string;
  price?: number;
  productSubcategory?: string;
  priceAlert?: boolean;
  generalKind?: string;
  readTime?: string;
  venueQuery?: string;
  mapsLink?: string;
  startAt?: string;
  endAt?: string;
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
  city?: string;
  priceTier?: '$' | '$$' | '$$$' | string;
  foodKind?: 'ramen' | 'bakery' | 'recipe' | 'coffee' | 'dining' | string;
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

export const CATEGORY_TO_ROUTE: Record<SaveCategory, ActiveRoute> = {
  Events: 'events',
  Food: 'food',
  Travel: 'travel',
  Watchlist: 'watchlist',
  Products: 'products',
  General: 'general',
};

export const ROUTE_TO_CATEGORY: Record<string, SaveCategory> = {
  events: 'Events',
  event: 'Events',
  food: 'Food',
  travel: 'Travel',
  watchlist: 'Watchlist',
  products: 'Products',
  product: 'Products',
  general: 'General',
};