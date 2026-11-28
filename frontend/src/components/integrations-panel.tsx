'use client';

import { useCallback, useEffect, useState } from 'react';
import { Database, GitBranch, RefreshCw, Save } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { FastnConnections } from '@/components/fastn-connections';

type SiteSettings = {
  github_owner: string;
  github_repo: string;
  github_repo_url: string;
  google_spreadsheet_id: string;
  google_spreadsheet_name: string;
};

type GitHubRepository = { owner: string; repo: string; full_name: string; html_url: string; private: boolean; permission: string };
type GoogleSpreadsheet = { id: string; name: string; url: string; modifiedTime?: string };

type DestinationsResponse = {
  repositories: GitHubRepository[];
  spreadsheets: GoogleSpreadsheet[];
  accounts?: { github?: { login?: string; html_url?: string } };
  appUser?: { email?: string };
  endOrgId?: string;
  errors?: Record<string, string>;
};

const select = 'glass-strong min-h-10 w-full min-w-0 rounded-lg px-3 py-2 text-sm text-zinc-800 outline-none transition focus:ring-2 focus:ring-emerald-500/40';

/** Optional destinations for SEO tasks (GitHub issues, Google Sheets) plus the Fastn connection widget. */
export function IntegrationsPanel({ selectedSite, onConfigured }: { selectedSite: string; onConfigured?: (configured: boolean) => void }) {
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [spreadsheets, setSpreadsheets] = useState<GoogleSpreadsheet[]>([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [selectedSpreadsheetId, setSelectedSpreadsheetId] = useState('');
  const [selectedSpreadsheetName, setSelectedSpreadsheetName] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [githubLogin, setGithubLogin] = useState('');
  const [fastnEmail, setFastnEmail] = useState('');

  useEffect(() => {
    if (!selectedSite) return;
    const abort = new AbortController();
    void apiClient.get<SiteSettings>(`/seo/site-settings?site_url=${encodeURIComponent(selectedSite)}`, { signal: abort.signal })
      .then(settings => {
        if (abort.signal.aborted) return;
        const repo = settings.github_owner && settings.github_repo ? `${settings.github_owner}/${settings.github_repo}` : '';
        setSelectedRepo(repo);
        setSelectedSpreadsheetId(settings.google_spreadsheet_id);
        setSelectedSpreadsheetName(settings.google_spreadsheet_name);
        onConfigured?.(!!(repo || settings.google_spreadsheet_id));
      })
      .catch(() => {
        if (abort.signal.aborted) return;
        setSelectedRepo('');
        setSelectedSpreadsheetId('');
        setSelectedSpreadsheetName('');
      });
    return () => abort.abort();
  }, [selectedSite, onConfigured]);

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    setStatus('');
    try {
      const destinations = await apiClient.get<DestinationsResponse>('/fastn/destinations');
      setRepositories(destinations.repositories);
      setSpreadsheets(destinations.spreadsheets);
      setGithubLogin(destinations.accounts?.github?.login ?? '');
      setFastnEmail(destinations.appUser?.email ?? '');
      const messages = Object.entries(destinations.errors ?? {}).map(([key, value]) => `${key}: ${value}`);
      if (messages.length) setStatus(messages.join(' '));
    } catch (err) {
      setGithubLogin('');
      setFastnEmail('');
      setStatus(err instanceof Error ? err.message : 'Could not load connected destinations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadDestinations(), 0);
    return () => window.clearTimeout(timeout);
  }, [loadDestinations]);

  async function save() {
    if (!selectedSite) return;
    const [github_owner = '', github_repo = ''] = selectedRepo ? selectedRepo.split('/') : [];
    const sheet = spreadsheets.find(item => item.id === selectedSpreadsheetId);
    const spreadsheetName = sheet?.name ?? selectedSpreadsheetName;
    setSaving(true);
    setStatus('');
    try {
      await apiClient.request(`/seo/site-settings?site_url=${encodeURIComponent(selectedSite)}`, {
        method: 'PUT',
        body: JSON.stringify({
          github_owner, github_repo,
          google_spreadsheet_id: selectedSpreadsheetId,
          google_spreadsheet_name: selectedSpreadsheetId ? spreadsheetName : '',
        }),
      });
      setSelectedSpreadsheetName(selectedSpreadsheetId ? spreadsheetName : '');
      setStatus('Destinations saved');
      onConfigured?.(!!(selectedRepo || selectedSpreadsheetId));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not save destinations');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass rounded-lg p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-zinc-950">Integrations</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Optional. Send SEO tasks to the tools your team already uses. Connect GitHub to file code fixes as issues, or Google Sheets to keep a shared task log.
          Everything else works without these.
        </p>
        {!selectedSite ? (
          <p className="mt-4 text-sm text-zinc-500">Choose a Search Console property first; destinations are saved per property.</p>
        ) : (
          <div className="mt-4 border-t border-[#ead7c4] pt-4">
            <p className="mb-3 text-xs text-zinc-500">Destinations for <span className="font-medium text-zinc-700">{selectedSite}</span></p>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
              <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500">
                <span className="flex items-center gap-2"><GitBranch className="h-4 w-4 text-zinc-700" />GitHub repository</span>
                <select aria-label="GitHub repository" value={selectedRepo} disabled={loading} onChange={event => setSelectedRepo(event.target.value)} className={select}>
                  <option value="">{loading ? 'Loading repositories...' : 'No repository selected'}</option>
                  {repositories.map(repo => <option key={repo.full_name} value={repo.full_name}>{repo.full_name}{repo.private ? ' (private)' : ''}</option>)}
                  {selectedRepo && !repositories.some(repo => repo.full_name === selectedRepo) && <option value={selectedRepo}>{selectedRepo}</option>}
                </select>
                {(githubLogin || fastnEmail) && (
                  <span className="truncate text-[11px] text-zinc-500">
                    {githubLogin ? `GitHub @${githubLogin}` : 'GitHub not connected'}{fastnEmail ? ` for ${fastnEmail}` : ''}
                  </span>
                )}
              </label>
              <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500">
                <span className="flex items-center gap-2"><Database className="h-4 w-4 text-zinc-700" />Google spreadsheet</span>
                <select aria-label="Google spreadsheet" value={selectedSpreadsheetId} disabled={loading} onChange={event => setSelectedSpreadsheetId(event.target.value)} className={select}>
                  <option value="">{loading ? 'Loading spreadsheets...' : 'No spreadsheet selected'}</option>
                  {spreadsheets.map(sheet => <option key={sheet.id} value={sheet.id}>{sheet.name}</option>)}
                  {selectedSpreadsheetId && !spreadsheets.some(sheet => sheet.id === selectedSpreadsheetId) && <option value={selectedSpreadsheetId}>{selectedSpreadsheetName || 'Saved spreadsheet'}</option>}
                </select>
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => void loadDestinations()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#e4cdb8] bg-[#fffaf6] px-3 text-xs font-medium text-[#6f5543] disabled:opacity-60"><RefreshCw className="h-4 w-4" />Refresh</button>
                <button type="button" onClick={() => void save()} disabled={saving} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white disabled:opacity-60"><Save className="h-4 w-4" />Save</button>
              </div>
            </div>
            {status && <p role="status" className="mt-2 text-xs text-zinc-600">{status}</p>}
          </div>
        )}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold text-zinc-900">Connect accounts</h3>
        <p className="mb-3 text-xs text-zinc-500">Connect GitHub or Google Sheets below, then press Refresh above to pick a destination.</p>
        <FastnConnections />
      </div>
    </div>
  );
}
