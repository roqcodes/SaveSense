import { PendingLink, SaveCategory, SaveItem } from '@/types/kinetic';

function extractDomain(rawUrl: string): string {
  try {
    const normalized = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    const parsed = new URL(normalized);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'saved-link.web';
  }
}

function titleCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function inferCategoryFromUrl(url: string): SaveCategory {
  const lower = url.toLowerCase();
  if (/(eater|ramen|omakase|restaurant|cafe|coffee|bakery|bar|food|recipe|bonappetit|infatuation)/.test(lower)) {
    return 'Food';
  }
  if (/(airbnb|hotel|ryokan|machiya|travel|kyoto|lisbon|stay|flight|trip)/.test(lower)) {
    return 'Travel';
  }
  if (/(mubi|letterboxd|imdb|youtube|vimeo|film|movie|watch|hulu|netflix|a24)/.test(lower)) {
    return 'Watchlist';
  }
  if (/(event|museum|sfmoma|exhibition|gallery|tickets|concert|ra\.co|fair)/.test(lower)) {
    return 'Events';
  }
  if (/(shop|store|product|chair|kettle|radio|lamp|fellow|teenage|audo|braun|buy)/.test(lower)) {
    return 'Products';
  }
  return 'General';
}

export function createSaveFromUrl(rawUrl: string): SaveItem {
  const cleanUrl = rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`;
  const domain = extractDomain(cleanUrl);
  const category = inferCategoryFromUrl(cleanUrl);

  let slugTitle = '';
  try {
    const parsed = new URL(cleanUrl);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1] || domain.split('.')[0];
    slugTitle = titleCase(last.replace(/\.[a-z0-9]+$/i, ''));
  } catch {
    slugTitle = 'Curated Link Save';
  }

  if (cleanUrl.toLowerCase().includes('ny.eater.com/best-omakase-brooklyn')) {
    return {
      id: `save-${Date.now()}`,
      title: 'Best Omakase Counters in Brooklyn',
      category: 'Food',
      summary:
        'Curated Eater NY roundup highlighting intimate cypress sushi counters across Williamsburg and Carroll Gardens.',
      sourceDomain: 'ny.eater.com',
      sourceUrl: cleanUrl,
      relativeTime: 'Just now',
      createdAt: 'Today · Just now',
      matchScore: 95,
      tags: ['omakase', 'brooklyn', 'guide'],
      detailsTitle: 'Place details',
      details: [
        { label: 'Area', value: 'Brooklyn, NY' },
        { label: 'Highlight', value: '12 intimate counters', tabular: true },
        { label: 'Price range', value: '$115 – $210', tabular: true },
        { label: 'Source', value: 'Eater New York' },
      ],
      insights: [
        'Includes walk-in friendly options in Greenpoint and Cobble Hill.',
        'Most reservations release on the 1st of each month at 10:00 EST.',
        'Captured directly via Quick Save Sheet.',
      ],
      venueQuery: 'Brooklyn NY Omakase',
      city: 'San Francisco',
      priceTier: '$$$',
      foodKind: 'dining',
      foodFooterNote: 'Eater NY Guide',
    };
  }

  const baseTitle = slugTitle.length > 3 ? slugTitle : `Saved from ${domain}`;

  if (category === 'Watchlist') {
    return {
      id: `save-${Date.now()}`,
      title: baseTitle,
      category: 'Watchlist',
      summary: `Saved to your media queue from ${domain} with automatic runtime & source indexing.`,
      sourceDomain: domain,
      sourceUrl: cleanUrl,
      relativeTime: 'Just now',
      createdAt: 'Today · Just now',
      matchScore: 92,
      tags: ['watchlist', domain.split('.')[0]],
      detailsTitle: 'Media details',
      details: [
        { label: 'Format', value: `Film · ${titleCase(domain.split('.')[0])}` },
        { label: 'Runtime', value: '1h 45m', tabular: true },
        { label: 'Status', value: 'To watch' },
      ],
      insights: [
        `Indexed automatically from ${domain}.`,
        'Added to your To watch queue for weekend screening.',
      ],
      mediaFormat: 'Film',
      platform: titleCase(domain.split('.')[0]),
      duration: '1h 45m',
      watched: false,
    };
  }

  if (category === 'Events') {
    return {
      id: `save-${Date.now()}`,
      title: baseTitle,
      category: 'Events',
      summary: `Upcoming cultural event saved from ${domain} with calendar export ready.`,
      sourceDomain: domain,
      sourceUrl: cleanUrl,
      relativeTime: 'Just now',
      createdAt: 'Today · Just now',
      matchScore: 93,
      countdownLabel: 'Dec 28',
      eventDay: '28',
      eventMonth: 'Dec',
      eventTime: '18:00',
      eventVenue: domain,
      eventType: 'Event',
      tags: ['events', domain.split('.')[0]],
      detailsTitle: 'Event details',
      details: [
        { label: 'Date', value: 'Dec 28, 2026', tabular: true },
        { label: 'Time', value: '18:00 – 20:30', tabular: true },
        { label: 'Source', value: domain },
      ],
      insights: [
        `Extracted event schedule from ${domain}.`,
        'Ready to export to your personal calendar.',
      ],
      venueQuery: baseTitle,
      calendarAdded: false,
    };
  }

  if (category === 'Products') {
    return {
      id: `save-${Date.now()}`,
      title: baseTitle,
      category: 'Products',
      summary: `Tracked object saved from ${domain} with price alert support.`,
      sourceDomain: domain,
      sourceUrl: cleanUrl,
      relativeTime: 'Just now',
      createdAt: 'Today · Just now',
      matchScore: 91,
      tags: ['products', domain.split('.')[0]],
      detailsTitle: 'Product specs',
      details: [
        { label: 'Source', value: domain },
        { label: 'Price', value: '$180', tabular: true },
        { label: 'Saved', value: 'Just now', tabular: true },
      ],
      insights: [
        `Captured and added to Objects & Gear.`,
        `Original storefront preserved at ${domain}.`,
      ],
      price: 180,
      productSubcategory: 'Object',
      priceAlert: false,
    };
  }

  if (category === 'General') {
    return {
      id: `save-${Date.now()}`,
      title: baseTitle,
      category: 'General',
      summary: `Saved article or reference from ${domain} auto-sorted into Notes & Links.`,
      sourceDomain: domain,
      sourceUrl: cleanUrl,
      relativeTime: 'Just now',
      createdAt: 'Today · Just now',
      matchScore: 90,
      tags: ['reading', domain.split('.')[0]],
      detailsTitle: 'Reading notes',
      details: [
        { label: 'Format', value: 'Article' },
        { label: 'Read time', value: '4 min read', tabular: true },
        { label: 'Source', value: domain },
      ],
      insights: [
        `Auto-sorted into General Notes & Links.`,
        'Can be re-tagged into any dedicated category anytime.',
      ],
      generalKind: 'Article',
      readTime: '4 min read',
    };
  }

  return {
    id: `save-${Date.now()}`,
    title: baseTitle,
    category,
    summary: `Structured ${category.toLowerCase()} note automatically parsed from ${domain}.`,
    sourceDomain: domain,
    sourceUrl: cleanUrl,
    relativeTime: 'Just now',
    createdAt: 'Today · Just now',
    matchScore: 91,
    tags: [category.toLowerCase(), domain.split('.')[0]],
    detailsTitle: category === 'Food' ? 'Place details' : 'Stay details',
    details: [
      { label: 'Source', value: domain },
      { label: 'Category', value: category },
      { label: 'Saved', value: 'Just now', tabular: true },
    ],
    insights: [
      `Captured and categorized into ${category}.`,
      `Full original reference preserved at ${domain}.`,
    ],
    venueQuery: baseTitle,
    city: category === 'Food' ? 'San Francisco' : undefined,
    priceTier: category === 'Food' ? '$$' : undefined,
    foodKind: category === 'Food' ? 'dining' : undefined,
    foodFooterNote: category === 'Food' ? domain : undefined,
    destination: category === 'Travel' ? 'Kyoto' : undefined,
    stayNeighborhood: category === 'Travel' ? 'Saved destination' : undefined,
  };
}

export function promotePendingLink(pending: PendingLink): SaveItem {
  return {
    id: `save-${pending.id}-${Date.now()}`,
    title: pending.suggestedTitle,
    category: pending.suggestedCategory,
    summary: pending.suggestedSummary,
    sourceDomain: extractDomain(pending.url),
    sourceUrl: pending.url,
    relativeTime: 'Just now',
    createdAt: 'Today · Just now',
    matchScore: 95,
    tags: pending.suggestedTags,
    detailsTitle: pending.suggestedDetailsTitle,
    details: pending.suggestedDetails,
    insights: pending.suggestedInsights,
    mediaFormat: pending.mediaFormat,
    platform: pending.platform,
    duration: pending.duration,
    watched: pending.suggestedCategory === 'Watchlist' ? false : undefined,
    venueQuery: pending.venueQuery,
    price: pending.price,
    productSubcategory: pending.productSubcategory,
    city: pending.city,
    priceTier: pending.priceTier,
    foodKind: pending.foodKind,
    foodFooterNote: pending.foodFooterNote,
    generalKind: pending.generalKind,
    readTime: pending.readTime,
  };
}
