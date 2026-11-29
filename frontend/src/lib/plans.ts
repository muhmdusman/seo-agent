// Marketing plan definitions. Billing is not wired yet: every plan signs up through Google and
// starts on the free tier. Keep the free-tier numbers in step with backend settings
// (MARKET_RESEARCH_MONTHLY_LIMIT) so the page never promises more than the app allows.
export type Plan = {
  id: 'free' | 'pro' | 'agency';
  name: string;
  tagline: string;
  monthly: number;
  yearly: number; // per month, billed yearly
  badge?: string;
  cta: string;
  available: boolean;
  features: string[];
};

export const PLANS: Plan[] = [
  {
    id: 'free', name: 'Starter', tagline: 'For founders getting SEO off the to-do list.', monthly: 0, yearly: 0,
    cta: 'Start free', available: true,
    features: ['1 Search Console property', 'Unlimited SEO reviews', '30 market research runs / month', 'Ranked tasks with coding-agent prompts', 'Weekly email summary'],
  },
  {
    id: 'pro', name: 'Growth', tagline: 'For teams shipping content and fixes every week.', monthly: 29, yearly: 23,
    badge: 'Most popular', cta: 'Join early access', available: false,
    features: ['Everything in Starter', 'Up to 5 properties', 'Deep research runs with Reddit comments', 'GitHub issues and Google Sheets sync', 'Priority model capacity'],
  },
  {
    id: 'agency', name: 'Agency', tagline: 'For agencies running SEO for many clients.', monthly: 79, yearly: 63,
    cta: 'Join early access', available: false,
    features: ['Everything in Growth', 'Up to 25 client properties', 'Per-client reports and destinations', 'Higher research limits', 'Email support'],
  },
];
