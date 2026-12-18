export const BLOG_CATEGORIES = {
  'travel-guides':   { label: 'Travel Guides',   color: '#1da0a0', description: 'Planning tips, timing, routes.', seoDescription: 'Vietnam travel guides from local hosts: best time to trek, rice seasons, motorbike loops, routes and practical planning tips for North Vietnam and beyond.' },
  'deep-culture':    { label: 'Deep Culture',    color: '#a08f1d', description: 'Vietnam you don\'t see on the surface.', seoDescription: 'Deep-culture stories from Vietnam: ethnic minority villages, local traditions, forests and the people behind the places our small-group tours visit.' },
  'behind-the-tour': { label: 'Behind the Tour', color: '#ea6739', description: 'How and why we built what we built.', seoDescription: 'Behind the tour: how Morning Vietnam designs its small-group and tailor-made trips, scouts new routes and builds the Unlock challenge with local hosts.' },
} as const;

export type BlogCategory = keyof typeof BLOG_CATEGORIES;
