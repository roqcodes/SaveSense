import { SaveCategory } from '@/types/kinetic';

export function categoryToParam(category: SaveCategory): string {
  const map: Record<SaveCategory, string> = {
    Events: 'events',
    Food: 'food',
    Travel: 'travel',
    Watchlist: 'watchlist',
    Products: 'products',
    General: 'general',
  };
  return map[category];
}

export function paramToCategory(type?: string): SaveCategory | null {
  if (!type) return null;
  const map: Record<string, SaveCategory> = {
    events: 'Events',
    event: 'Events',
    food: 'Food',
    travel: 'Travel',
    watchlist: 'Watchlist',
    products: 'Products',
    product: 'Products',
    general: 'General',
  };
  return map[type] ?? null;
}