import { apiClient } from './api-client';

export type ResearchSource = 'reddit' | 'web';
export type ResearchDepth = 'quick' | 'standard' | 'deep';
export type ResearchStatus = 'queued' | 'running' | 'completed' | 'failed';
export type Sentiment = 'pos' | 'neg' | 'neutral' | 'mixed';

export type ResearchOptions = {
  sources: { source: ResearchSource; active: string; comments: boolean; hint: string }[];
  depths: { id: ResearchDepth; max_results: number }[];
  limits: { max_competitors: number };
  usage: { used: number; limit: number; remaining: number | null };
};

export type ResearchRequest = {
  product: string;
  description?: string;
  audience?: string;
  market?: string;
  competitors?: string[];
  sources: ResearchSource[];
  depth: ResearchDepth;
  site_url?: string;
};

export type Signal = { term: string; count: number; example_url: string; intent?: 'commercial' | 'informational' | 'general' };

export type ResearchSummary = {
  totals: { collected: number; evaluated: number; relevant: number; failed: number; reddit: number; web: number; buying_intent: number };
  sentiment: Record<Sentiment, number>;
  pain_points: Signal[];
  feature_requests: Signal[];
  keywords: Signal[];
  competitors: { name: string; mentions: number; pos: number; neg: number; neutral: number; mixed: number; negativity: number; top_complaints: string[] }[];
  questions: { question: string; url: string; title: string; source: ResearchSource; subreddit: string; buying_intent: boolean }[];
  threads_to_answer: { question: string; url: string; title: string; source: ResearchSource; subreddit: string; buying_intent: boolean }[];
  quotes: { text: string; url: string; sentiment: Sentiment; source: ResearchSource }[];
  subreddits: { name: string; count: number }[];
  gaps: { theme: string; demand: number; negativity: number; score: number; example_url: string }[];
  faq_jsonld: string;
  executive_summary: string;
  positioning: string;
  actions: string[];
  content_ideas: { title: string; target_keyword: string; angle: string; format: string }[];
  strategy_source: 'model' | 'rules';
  metrics: { llm_calls: number; repairs: number; threads_with_comments: number; backends: Record<string, number> };
};

export type ResearchRunSummary = {
  id: string;
  product: string;
  market: string;
  site_url: string;
  sources: ResearchSource[];
  status: ResearchStatus;
  stage: string;
  error: string | null;
  created_at: string;
  finished_at: string | null;
  headline: string;
  relevant: number;
};

export type ResearchEvidence = {
  url: string;
  title: string;
  snippet: string;
  source: ResearchSource;
  subreddit: string;
  query: string;
  score: number | null;
  num_comments: number | null;
  status: 'ok' | 'failed';
  insight: {
    relevant: boolean;
    sentiment: Sentiment;
    pain_points: string[];
    feature_requests: string[];
    competitors: string[];
    keywords: string[];
    question: string | null;
    buying_intent: boolean;
    quote: string | null;
    confidence: number;
  } | null;
};

export type ResearchRun = ResearchRunSummary & {
  description: string;
  audience: string;
  competitors: string[];
  depth: ResearchDepth;
  model: string;
  queries: { source: ResearchSource; query: string }[];
  progress: { collected?: number; analyzed?: number; elapsed_seconds?: number };
  summary: Partial<ResearchSummary>;
  evidence: ResearchEvidence[];
  started_at: string | null;
};

export const STAGES: { id: string; label: string }[] = [
  { id: 'planning', label: 'Planning searches' },
  { id: 'searching', label: 'Searching Reddit and the web' },
  { id: 'reading', label: 'Reading threads' },
  { id: 'analyzing', label: 'Analysing discussions' },
  { id: 'strategizing', label: 'Writing your plan' },
];

export const researchApi = {
  options: (signal?: AbortSignal) => apiClient.get<ResearchOptions>('/market-research/options', { signal }),
  list: (signal?: AbortSignal) => apiClient.get<ResearchRunSummary[]>('/market-research/runs?limit=30', { signal }),
  get: (id: string, signal?: AbortSignal) => apiClient.get<ResearchRun>(`/market-research/runs/${id}`, { signal }),
  create: (body: ResearchRequest) => apiClient.post<{ id: string; status: ResearchStatus }>('/market-research/runs', body),
  remove: (id: string) => apiClient.request<void>(`/market-research/runs/${id}`, { method: 'DELETE' }),
};
