'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, BarChart3, CheckCircle2, ExternalLink, Globe, LoaderCircle, MessagesSquare, RefreshCw, X,
} from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { apiClient } from '@/lib/api-client';
import {
  GOAL_OPTIONS, WEBSITE_SIZES, WEBSITE_TYPES, getAccount, updateOnboarding, type Account, type OnboardingState,
  type PrimaryGoal, type WebsiteSize, type WebsiteType,
} from '@/lib/account';
import type { Site, SitesResponse } from '@/lib/types';

const STEPS = ['About you', 'Your website', 'Connect Search Console', 'Your market'];
const control = 'glass-strong min-h-11 w-full min-w-0 rounded-lg px-3 py-2 text-sm text-zinc-800 outline-none transition focus:ring-2 focus:ring-emerald-500/40';
const ROLES: { value: NonNullable<OnboardingState['role']>; label: string }[] = [
  { value: 'founder', label: 'Founder / owner' },
  { value: 'marketer', label: 'Marketer' },
  { value: 'developer', label: 'Developer' },
  { value: 'agency', label: 'Agency' },
  { value: 'other', label: 'Other' },
];

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected}
      className={`min-h-11 rounded-lg px-3 py-2 text-left text-sm ring-1 transition ${selected ? 'bg-emerald-700 text-white ring-emerald-700' : 'bg-[#fffaf6] text-zinc-800 ring-[#e4cdb8] hover:ring-[#d1b89f]'}`}>
      {children}
    </button>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OnboardingState>({});
  const [competitorInput, setCompetitorInput] = useState('');
  const [sites, setSites] = useState<Site[] | null>(null);
  const [sitesLoading, setSitesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const abort = new AbortController();
    void getAccount({ signal: abort.signal }).then(current => {
      if (abort.signal.aborted) return;
      if (current.onboarding_completed) { router.replace('/dashboard'); return; }
      setAccount(current);
      setForm(current.onboarding);
      setStep(Math.min(current.onboarding.step ?? 0, STEPS.length - 1));
    }).catch(() => undefined);
    return () => abort.abort();
  }, [router]);

  const loadSites = useCallback(async () => {
    setSitesLoading(true);
    try {
      const response = await apiClient.get<SitesResponse>('/search-console/sites');
      const verified = (response.siteEntry ?? []).filter(site => site.permissionLevel !== 'siteUnverifiedUser');
      setSites(verified);
      setForm(current => ({ ...current, site_url: current.site_url && verified.some(s => s.siteUrl === current.site_url) ? current.site_url : verified[0]?.siteUrl }));
    } catch {
      setSites([]);
    } finally {
      setSitesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (step !== 2 || sites !== null) return;
    const timeout = window.setTimeout(() => void loadSites(), 0);
    return () => window.clearTimeout(timeout);
  }, [step, sites, loadSites]);

  const set = <K extends keyof OnboardingState>(key: K, value: OnboardingState[K]) => setForm(current => ({ ...current, [key]: value }));

  async function persist(nextStep: number, extra: { completed?: boolean } = {}) {
    setSaving(true);
    setError('');
    try {
      const competitors = [...(form.competitors ?? []), ...competitorInput.split(',').map(x => x.trim()).filter(Boolean)].slice(0, 8);
      const payload: OnboardingState & { completed?: boolean } = {
        step: nextStep, competitors,
        ...Object.fromEntries(Object.entries(form).filter(([key, value]) => key !== 'step' && key !== 'competitors' && value !== undefined && value !== '')),
        ...extra,
      };
      const updated = await updateOnboarding(payload);
      setAccount(updated);
      setForm(updated.onboarding);
      setCompetitorInput('');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save. Please try again.');
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function next() {
    if (step < STEPS.length - 1) {
      if (await persist(step + 1)) setStep(step + 1);
    }
  }

  async function finish(destination: 'seo' | 'research') {
    if (await persist(STEPS.length - 1, { completed: true })) {
      router.replace(destination === 'research' ? '/dashboard?tab=research' : '/dashboard');
    }
  }

  if (!account) {
    return <div className="flex min-h-screen items-center justify-center"><LoaderCircle className="h-6 w-6 animate-spin text-emerald-700" /></div>;
  }

  const firstName = (account.full_name || account.username || '').split(' ')[0];
  const canContinue = [
    !!form.business_name?.trim() && !!form.product?.trim(),
    !!form.website_type && !!form.primary_goal,
    true,
    true,
  ][step];

  return (
    <div className="min-h-screen px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <BrandMark className="h-9 max-w-[150px]" />
          <button type="button" onClick={() => void finish('seo')} className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800">
            Skip setup<X className="h-3.5 w-3.5" />
          </button>
        </div>

        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Setup progress">
          {STEPS.map((label, index) => (
            <li key={label} className="space-y-1.5">
              <div className={`h-1.5 rounded-full ${index <= step ? 'bg-emerald-700' : 'bg-[#ead7c4]'}`} />
              <p className={`hidden text-[11px] sm:block ${index === step ? 'font-medium text-zinc-900' : 'text-zinc-500'}`}>{label}</p>
            </li>
          ))}
        </ol>

        <main className="glass mt-6 rounded-2xl p-6 sm:p-8">
          {step === 0 && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold text-zinc-950">Welcome{firstName ? `, ${firstName}` : ''}</h1>
                <p className="mt-1 text-sm text-zinc-600">Four quick steps. Your answers tailor every SEO review and market report.</p>
              </div>
              <label className="block space-y-1 text-sm text-zinc-700"><span>Business or brand name</span>
                <input autoFocus maxLength={120} className={control} value={form.business_name ?? ''} onChange={e => set('business_name', e.target.value)} placeholder="Acme Studio" />
              </label>
              <label className="block space-y-1 text-sm text-zinc-700"><span>What do you sell?</span>
                <input maxLength={120} className={control} value={form.product ?? ''} onChange={e => set('product', e.target.value)} placeholder="e.g. project management software, handmade candles" />
                <span className="text-xs text-zinc-500">A product category works best, e.g. “CRM for agencies”.</span>
              </label>
              <div className="space-y-2 text-sm text-zinc-700">
                <span>Your role</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ROLES.map(role => <Choice key={role.value} selected={form.role === role.value} onClick={() => set('role', role.value)}>{role.label}</Choice>)}
                </div>
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold text-zinc-950">Tell us about your website</h1>
                <p className="mt-1 text-sm text-zinc-600">This sets the defaults for your first SEO review. You can change them any time.</p>
              </div>
              <label className="block space-y-1 text-sm text-zinc-700"><span>Website URL (optional)</span>
                <input type="url" maxLength={2000} className={control} value={form.website_url ?? ''} onChange={e => set('website_url', e.target.value)} placeholder="https://example.com" />
              </label>
              <div className="space-y-2 text-sm text-zinc-700">
                <span>Website type</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {WEBSITE_TYPES.map(type => <Choice key={type} selected={form.website_type === type} onClick={() => set('website_type', type as WebsiteType)}>{type}</Choice>)}
                </div>
              </div>
              <div className="space-y-2 text-sm text-zinc-700">
                <span>Roughly how many pages?</span>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {WEBSITE_SIZES.map(size => <Choice key={size} selected={form.website_size === size} onClick={() => set('website_size', size as WebsiteSize)}>{size}</Choice>)}
                </div>
              </div>
              <div className="space-y-2 text-sm text-zinc-700">
                <span>Main goal</span>
                <div className="grid gap-2 sm:grid-cols-2">
                  {GOAL_OPTIONS.map(goal => <Choice key={goal.value} selected={form.primary_goal === goal.value} onClick={() => set('primary_goal', goal.value as PrimaryGoal)}>{goal.label}</Choice>)}
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold text-zinc-950">Connect Search Console</h1>
                <p className="mt-1 text-sm text-zinc-600">SEO reviews read your real clicks, queries and indexing data. Access is read-only unless you approve an action.</p>
              </div>
              {sitesLoading || sites === null ? (
                <p className="flex items-center gap-2 text-sm text-zinc-600"><LoaderCircle className="h-4 w-4 animate-spin" />Looking for your properties...</p>
              ) : sites.length ? (
                <div className="space-y-2">
                  <p className="text-sm text-zinc-700">Pick the property to start with:</p>
                  {sites.map(site => (
                    <button key={site.siteUrl} type="button" onClick={() => set('site_url', site.siteUrl)} aria-pressed={form.site_url === site.siteUrl}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left text-sm ring-1 ${form.site_url === site.siteUrl ? 'bg-emerald-50 ring-emerald-600' : 'bg-[#fffaf6] ring-[#e4cdb8]'}`}>
                      <span className="flex min-w-0 items-center gap-2"><Globe className="h-4 w-4 shrink-0 text-zinc-500" /><span className="truncate">{site.siteUrl}</span></span>
                      {form.site_url === site.siteUrl && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-[#ead7c4] bg-[#fffaf6] p-4 text-sm text-zinc-700">
                  <p className="font-medium text-zinc-900">No verified property found for {account.email}</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    <li>Open Search Console and add your site.</li>
                    <li>Verify it with the DNS record or HTML tag Google provides.</li>
                    <li>Return here and press Check again.</li>
                  </ol>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href="https://search.google.com/search-console/welcome" target="_blank" rel="noreferrer noopener" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-emerald-700 px-3 text-sm font-medium text-white">Open Search Console<ExternalLink className="h-4 w-4" /></a>
                    <button type="button" onClick={() => void loadSites()} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#e4cdb8] px-3 text-sm text-[#6f5543]"><RefreshCw className="h-4 w-4" />Check again</button>
                  </div>
                  <p className="mt-3 text-xs text-zinc-500">You can skip this step. Market research works without Search Console.</p>
                </div>
              )}
            </section>
          )}

          {step === 3 && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold text-zinc-950">Who are you competing for?</h1>
                <p className="mt-1 text-sm text-zinc-600">Market research scans Reddit and the web for what these people say about you and your competitors.</p>
              </div>
              <label className="block space-y-1 text-sm text-zinc-700"><span>Target audience</span>
                <input maxLength={200} className={control} value={form.audience ?? ''} onChange={e => set('audience', e.target.value)} placeholder="e.g. small agencies, first-time home buyers" />
              </label>
              <div className="space-y-1 text-sm text-zinc-700">
                <span>Competitors (up to 8)</span>
                <div className="flex flex-wrap gap-2">
                  {(form.competitors ?? []).map(name => (
                    <span key={name} className="inline-flex items-center gap-1 rounded-full bg-[#f6e8da] px-3 py-1 text-xs text-[#6f5543]">
                      {name}
                      <button type="button" aria-label={`Remove ${name}`} onClick={() => set('competitors', (form.competitors ?? []).filter(c => c !== name))}><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
                <input className={control} value={competitorInput} onChange={e => setCompetitorInput(e.target.value)}
                  onKeyDown={e => {
                    if ((e.key === 'Enter' || e.key === ',') && competitorInput.trim()) {
                      e.preventDefault();
                      const name = competitorInput.trim().replace(/,$/, '');
                      if (!(form.competitors ?? []).some(c => c.toLowerCase() === name.toLowerCase()) && (form.competitors ?? []).length < 8) {
                        set('competitors', [...(form.competitors ?? []), name]);
                      }
                      setCompetitorInput('');
                    }
                  }} placeholder="Type a name and press Enter" />
              </div>
              <div className="grid gap-3 border-t border-[#ead7c4] pt-5 sm:grid-cols-2">
                <button type="button" disabled={saving} onClick={() => void finish('seo')}
                  className="flex flex-col items-start gap-1 rounded-xl bg-emerald-700 p-4 text-left text-white transition hover:bg-emerald-800 disabled:opacity-60">
                  <BarChart3 className="h-5 w-5" /><span className="text-sm font-semibold">Run my first SEO review</span>
                  <span className="text-xs text-emerald-50">Prioritised fixes from your Search Console data</span>
                </button>
                <button type="button" disabled={saving} onClick={() => void finish('research')}
                  className="flex flex-col items-start gap-1 rounded-xl bg-[#fffaf6] p-4 text-left text-zinc-900 ring-1 ring-[#e4cdb8] transition hover:ring-emerald-600 disabled:opacity-60">
                  <MessagesSquare className="h-5 w-5 text-emerald-700" /><span className="text-sm font-semibold">Research my market</span>
                  <span className="text-xs text-zinc-600">What Reddit says about {form.product || 'your category'}</span>
                </button>
              </div>
            </section>
          )}

          {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}

          {step < STEPS.length - 1 && (
            <div className="mt-8 flex items-center justify-between">
              <button type="button" disabled={step === 0 || saving} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 text-sm text-zinc-600 disabled:invisible">
                <ArrowLeft className="h-4 w-4" />Back
              </button>
              <div className="flex items-center gap-3">
                {step === 2 && <button type="button" onClick={() => void next()} className="text-sm text-zinc-500 hover:text-zinc-800">Skip for now</button>}
                <button type="button" disabled={!canContinue || saving} onClick={() => void next()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50">
                  {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}Continue<ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
          {step === STEPS.length - 1 && (
            <button type="button" onClick={() => setStep(step - 1)} className="mt-6 inline-flex items-center gap-1 text-sm text-zinc-600"><ArrowLeft className="h-4 w-4" />Back</button>
          )}
        </main>
        <p className="mt-4 text-center text-xs text-zinc-500">Signed in as {account.email}</p>
      </div>
    </div>
  );
}
