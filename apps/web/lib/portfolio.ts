export type LivePlatform = {
  name: string;
  url: string;
  sector: string;
  summary: string;
  status: 'Completed' | 'Live';
};

/**
 * Sites that are live but not (yet) full case studies. German Butcher and
 * Mahi Computer are Project records with detail pages; this list keeps the
 * remaining public platform visible without duplicating them.
 */
export const livePlatforms: LivePlatform[] = [
  {
    name: 'Unitrend International',
    url: 'https://unitrendinternational.com',
    sector: 'Printing & packaging',
    summary:
      'Corporate site and product catalogue for a printing and packaging distributor representing five manufacturers across Turkey, China and Hong Kong.',
    status: 'Live',
  },
];
