'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { getAccount, seoGoalFor, type Account } from '@/lib/account';
import { logout } from '@/lib/auth';
import type { Site, SitesResponse } from '@/lib/types';
import { AppHeader, TABS, type DashboardTab } from '@/components/app-header';
import { AccountPanel } from '@/components/account-panel';
import { GettingStarted, type ChecklistItem } from '@/components/getting-started';
import { IntegrationsPanel } from '@/components/integrations-panel';
import { MarketResearchWorkspace } from '@/components/market-research/market-research-workspace';
import { SEOWorkspaceView, type WorkspaceHeaderSummary } from '@/components/seo-workspace';

const SEARCH_CONSOLE_URL = 'https://search.google.com/search-console/welcome';
const CHECKLIST_DISMISSED_KEY = 'seoup:checklist-dismissed';

function readTab(): DashboardTab {
  if (typeof window === 'undefined') return 'seo';
  const tab = new URLSearchParams(window.location.search).get('tab');
  return TABS.some(item => item.id === tab) ? tab as DashboardTab : 'seo';
}

export default function DashboardPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [tab, setTab] = useState<DashboardTab>('seo');
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [workspaceSummary, setWorkspaceSummary] = useState<WorkspaceHeaderSummary | null>(null);
  const [hasResearch, setHasResearch] = useState(false);
  const [integrationsConfigured, setIntegrationsConfigured] = useState(false);
  const [checklistDismissed, setChecklistDismissed] = useState(true);
  const handleWorkspaceSummary = useCallback((summary: WorkspaceHeaderSummary | null) => setWorkspaceSummary(summary), []);
  const handleIntegrations = useCallback((configured: boolean) => setIntegrationsConfigured(configured), []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setTab(readTab());
      setChecklistDismissed(window.localStorage.getItem(CHECKLIST_DISMISSED_KEY) === '1');
    }, 0);
    const onPop = () => setTab(readTab());
    window.addEventListener('popstate', onPop);
    return () => { window.clearTimeout(timeout); window.removeEventListener('popstate', onPop); };
  }, []);

  const changeTab = useCallback((next: DashboardTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === 'seo') url.searchParams.delete('tab'); else url.searchParams.set('tab', next);
    window.history.pushState(null, '', url);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    void getAccount({ signal: abort.signal }).then(current => {
      if (abort.signal.aborted) return;
      if (!current.onboarding_completed) { router.replace('/onboarding'); return; }
      setAccount(current);
    }).catch(() => undefined);
    return () => abort.abort();
  }, [router]);

  // Re-checked when returning to the SEO tab so the checklist reflects a run started meanwhile.
  useEffect(() => {
    if (tab !== 'seo' || hasResearch) return;
    const abort = new AbortController();
    void apiClient.get<unknown[]>('/market-research/runs?limit=1', { signal: abort.signal })
      .then(runs => { if (!abort.signal.aborted) setHasResearch(runs.length > 0); })
      .catch(() => undefined);
    return () => abort.abort();
  }, [tab, hasResearch]);

  useEffect(() => {
    const abort = new AbortController();
    void Promise.allSettled([
      apiClient.get<SitesResponse>('/search-console/sites', { signal: abort.signal }),
      apiClient.get<SitesResponse>('/seo/sites', { signal: abort.signal }),
    ]).then(([google, saved]) => {
      if (abort.signal.aborted) return;
      if (google.status === 'rejected' && saved.status === 'rejected') throw google.reason;
      const entries = [...new Map([
        ...(saved.status === 'fulfilled' ? saved.value.siteEntry ?? [] : []),
        ...(google.status === 'fulfilled' ? google.value.siteEntry ?? [] : []),
      ].filter(site => site.permissionLevel !== 'siteUnverifiedUser').map(site => [site.siteUrl, site])).values()];
      setSites(entries);
      setSelectedSite(current => entries.some(site => site.siteUrl === current) ? current : entries[0]?.siteUrl ?? '');
      setError(google.status === 'rejected' ? 'Google properties could not be refreshed. Saved properties are available.' : '');
    }).catch(err => {
      if (!abort.signal.aborted) setError(err instanceof Error ? err.message : 'Could not load properties.');
    }).finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [retry]);

  // Prefer the property picked during onboarding once both are known.
  useEffect(() => {
    const preferred = account?.onboarding.site_url;
    if (preferred && sites.some(site => site.siteUrl === preferred)) {
      const timeout = window.setTimeout(() => setSelectedSite(preferred), 0);
      return () => window.clearTimeout(timeout);
    }
  }, [account?.onboarding.site_url, sites]);

  const profile = account?.onboarding;
  const seoDefaults = useMemo(() => ({
    website_type: profile?.website_type,
    website_number_of_pages: profile?.website_size,
    user_goal: seoGoalFor(profile?.primary_goal) || undefined,
  }), [profile?.website_type, profile?.website_size, profile?.primary_goal]);
  const researchDefaults = useMemo(() => ({
    product: profile?.product, audience: profile?.audience, competitors: profile?.competitors,
  }), [profile?.product, profile?.audience, profile?.competitors]);

  const checklist: ChecklistItem[] = [
    { id: 'property', label: 'Connect a Search Console property', description: 'SEO reviews read your real search data.', done: sites.length > 0,
      action: { label: 'Open Google Search Console', href: SEARCH_CONSOLE_URL } },
    { id: 'review', label: 'Run your first SEO review', description: 'Get prioritised, evidence-backed tasks for your site.', done: !!workspaceSummary?.hasReport },
    { id: 'research', label: 'Research your market on Reddit', description: 'See what buyers complain about and ask for.', done: hasResearch,
      action: { label: 'Start market research', tab: 'research' } },
    { id: 'integrations', label: 'Send tasks to GitHub or Sheets (optional)', description: 'Hand fixes to your team where they already work.', done: integrationsConfigured,
      action: { label: 'Set up integrations', tab: 'integrations' } },
  ];

  const siteSelector = (
    <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:w-96">
      <span>Search Console property</span>
      <select aria-label="Search Console property" value={selectedSite} disabled={loading || !sites.length}
        onChange={event => { setWorkspaceSummary(null); setIntegrationsConfigured(false); setSelectedSite(event.target.value); }}
        className="glass-strong min-h-10 w-full min-w-0 rounded-lg px-3 py-2 text-sm text-zinc-800 outline-none transition focus:ring-2 focus:ring-emerald-500/40">
        {!sites.length && <option value="">{loading ? 'Loading properties...' : 'No properties available'}</option>}
        {sites.map(site => <option key={site.siteUrl} value={site.siteUrl}>{site.siteUrl}</option>)}
      </select>
    </label>
  );

  const noSites = !loading && !error && !sites.length && (
    <div className="glass rounded-lg p-5 sm:p-6">
      <h2 className="text-base font-semibold text-zinc-950">Connect your website</h2>
      <p className="mt-1 text-sm text-zinc-600">We couldn&apos;t find a verified Search Console property for <span className="font-medium">{account?.email}</span>.</p>
      <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-zinc-700">
        <li>Open Google Search Console and add your site (a Domain property covers every subdomain).</li>
        <li>Verify ownership with the DNS record or HTML tag Google gives you.</li>
        <li>Come back here and press Check again.</li>
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={SEARCH_CONSOLE_URL} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800">
          Open Search Console<ExternalLink className="h-4 w-4" />
        </a>
        <button type="button" onClick={() => { setLoading(true); setRetry(value => value + 1); }} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#e4cdb8] bg-[#fffaf6] px-4 text-sm text-[#6f5543]">
          <RefreshCw className="h-4 w-4" />Check again
        </button>
        <button type="button" onClick={() => void logout()} className="inline-flex min-h-10 items-center px-2 text-sm text-zinc-600 hover:text-zinc-900">Use a different Google account</button>
      </div>
      <p className="mt-4 text-xs text-zinc-500">Market research works without Search Console. <button type="button" onClick={() => changeTab('research')} className="font-medium text-emerald-700 hover:underline">Try it now</button></p>
    </div>
  );

  return (
    <div className="min-h-screen text-zinc-900">
      <AppHeader account={account} tab={tab} onTab={changeTab} />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {error && <div role="alert" className="glass-strong flex flex-wrap items-center gap-3 rounded-lg p-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => { setLoading(true); setRetry(value => value + 1); }} className="flex items-center gap-1"><RefreshCw className="h-4 w-4" />Retry</button>
        </div>}

        {tab === 'seo' && <>
          {!checklistDismissed && <GettingStarted items={checklist} onTab={changeTab} onDismiss={() => {
            window.localStorage.setItem(CHECKLIST_DISMISSED_KEY, '1');
            setChecklistDismissed(true);
          }} />}
          <div className="glass rounded-lg p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-emerald-700">{profile?.business_name || 'Dashboard'}</p>
                <h1 className="mt-1 text-2xl font-semibold text-zinc-950">SEO workspace</h1>
              </div>
              {siteSelector}
            </div>
            {workspaceSummary && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#ead7c4] pt-3 text-xs text-zinc-600">
              {workspaceSummary.items.map(item => <span key={item}>{item}</span>)}
            </div>}
          </div>
          {noSites}
          {selectedSite && account && <SEOWorkspaceView key={selectedSite} siteUrl={selectedSite} defaults={seoDefaults} onSummaryChange={handleWorkspaceSummary} />}
        </>}

        {tab === 'research' && account && (
          <MarketResearchWorkspace siteUrl={selectedSite} defaults={researchDefaults} />
        )}

        {tab === 'integrations' && <>
          {sites.length > 1 && <div className="glass rounded-lg p-4">{siteSelector}</div>}
          <IntegrationsPanel selectedSite={selectedSite} onConfigured={handleIntegrations} />
        </>}

        {tab === 'account' && account && <AccountPanel account={account} onChange={setAccount} />}

        {!account && <p className="text-sm text-zinc-500">Loading your workspace...</p>}
      </main>
    </div>
  );
}
