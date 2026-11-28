import { apiClient } from './api-client';

export type PrimaryGoal = 'more_traffic' | 'more_leads' | 'fix_technical' | 'content_strategy' | 'market_research' | 'other';
export type WebsiteType = 'ecommerce' | 'service-based' | 'content/publisher' | 'saas' | 'other';
export type WebsiteSize = '1-10' | '11-30' | '31-100' | '101-300' | '301+';

export type OnboardingState = {
  business_name?: string;
  website_url?: string;
  product?: string;
  audience?: string;
  primary_goal?: PrimaryGoal;
  role?: 'founder' | 'marketer' | 'developer' | 'agency' | 'other';
  competitors?: string[];
  website_type?: WebsiteType;
  website_size?: WebsiteSize;
  site_url?: string;
  step?: number;
};

export type Account = {
  id: string;
  email: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  onboarding: OnboardingState;
  onboarding_completed: boolean;
  google_connected: boolean;
  usage: Record<'seo_reviews' | 'market_research', { used: number; limit: number | null }>;
  period_start: string;
};

export const GOAL_OPTIONS: { value: PrimaryGoal; label: string; seoGoal: string }[] = [
  { value: 'more_traffic', label: 'Grow organic traffic', seoGoal: 'Increase organic traffic' },
  { value: 'more_leads', label: 'Get more leads or sales', seoGoal: 'Increase leads and conversions from organic search' },
  { value: 'fix_technical', label: 'Fix technical SEO issues', seoGoal: 'Fix technical SEO and indexing issues' },
  { value: 'content_strategy', label: 'Plan content that ranks', seoGoal: 'Build a content strategy that ranks' },
  { value: 'market_research', label: 'Understand my market', seoGoal: 'Match content to what customers are asking for' },
  { value: 'other', label: 'Something else', seoGoal: 'Improve search visibility' },
];

export const WEBSITE_TYPES: WebsiteType[] = ['ecommerce', 'service-based', 'content/publisher', 'saas', 'other'];
export const WEBSITE_SIZES: WebsiteSize[] = ['1-10', '11-30', '31-100', '101-300', '301+'];

export function seoGoalFor(goal?: PrimaryGoal): string {
  return GOAL_OPTIONS.find(option => option.value === goal)?.seoGoal ?? '';
}

export function getAccount(options: { redirectOnUnauthorized?: boolean; signal?: AbortSignal } = {}) {
  return apiClient.get<Account>('/account/me', options);
}

export function updateOnboarding(changes: OnboardingState & { completed?: boolean }) {
  return apiClient.request<Account>('/account/onboarding', {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}
