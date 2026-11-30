/**
 * Shared HTTP contract for the Pinnacle Mart workspaces.
 *
 * These types describe what the NestJS API returns and what the Next.js app
 * consumes. They are type-only: nothing here ships runtime code, so both
 * workspaces can import them without a build step.
 */

export type Role = 'ADMIN' | 'EDITOR';
export type InquiryStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'WON' | 'LOST';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastLoginAt?: string | null;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  features: string[];
  engagement: string | null;
  startingAt: string | null;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  client: string;
  industry: string;
  year: number;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  highlights: string[];
  stack: string[];
  palette: string;
  imageUrl: string | null;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  readMinutes: number;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
  email: string | null;
  linkedin: string | null;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  rating: number;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  service: string | null;
  budget: string | null;
  message: string;
  status: InquiryStatus;
  notes: string | null;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryList {
  items: Inquiry[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
  counts: Record<string, number>;
}

export type ChartAccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface Client {
  id: string;
  name: string;
  sector: string;
  note: string;
  linkUrl: string | null;
  logoUrl: string | null;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  id: number;
  siteName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  location: string;
  twitter: string;
  facebook: string;
  linkedin: string;
  youtube: string;
  aboutShort: string;
  foundedYear: number;
  usdToBdtRate: number;
  updatedAt: string;
}

export interface DashboardStats {
  totals: {
    inquiries: number;
    newInquiries: number;
    won: number;
    activePipeline: number;
    services: number;
    publishedServices: number;
    projects: number;
    publishedProjects: number;
    featuredProjects: number;
    posts: number;
    publishedPosts: number;
    drafts: number;
    team: number;
    teamTotal: number;
    testimonials: number;
    testimonialTotal: number;
  };
  accountSummary: {
    total: number;
    active: number;
    balances: Record<ChartAccountType, number>;
  };
  statusCounts: Record<InquiryStatus, number>;
  series: { date: string; label: string; count: number }[];
  recentInquiries: Pick<
    Inquiry,
    'id' | 'name' | 'email' | 'company' | 'service' | 'status' | 'createdAt'
  >[];
  topServices: { service: string; count: number }[];
}
