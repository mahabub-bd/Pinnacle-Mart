import { apiGet } from './api';
import type { Service, SiteSettings } from '@pinnacle/types';

export const fallbackSettings: SiteSettings = {
  id: 1,
  siteName: 'Pinnacle Mart',
  tagline: 'Software Engineering & IT Consultancy',
  email: 'hello@pinnaclemart.com',
  phone: '+880 1711-852202',
  address: 'Level 4, House 27, Road 11, Banani, Dhaka 1213',
  location: 'Dhaka',
  twitter: 'https://x.com/pinnaclemart',
  facebook: 'https://www.facebook.com/pinnaclemart',
  linkedin: 'https://www.linkedin.com/company/pinnaclemart',
  youtube: 'https://www.youtube.com/@pinnaclemart',
  aboutShort:
    'Pinnacle Mart is a software and IT consultancy in Dhaka. We design, build and run the operational systems businesses depend on.',
  foundedYear: 2016,
  usdToBdtRate: 0,
  updatedAt: new Date().toISOString(),
};

/** Chrome-level settings should never stop a page rendering. */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return await apiGet<SiteSettings>('/api/settings');
  } catch {
    return fallbackSettings;
  }
}

export async function getServicesSafe(): Promise<Service[]> {
  try {
    return await apiGet<Service[]>('/api/services');
  } catch {
    return [];
  }
}
