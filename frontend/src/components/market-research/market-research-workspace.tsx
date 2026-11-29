'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Circle, History, LoaderCircle, MessagesSquare, Play, RefreshCw } from 'lucide-react';
import {
  researchApi, STAGES, type ResearchDepth, type ResearchOptions, type ResearchRun, type ResearchRunSummary,
  type ResearchSource,
} from '@/lib/market-research';
import { ResearchReport } from './research-report';

const control = 'glass-strong min-h-10 w-full min-w-0 rounded-lg px-3 py-2 text-sm text-zinc-800 outline-none transition focus:ring-2 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-60';
const POLL_MS = 2500;

const DEPTH_LABELS: Record<ResearchDepth, string> = {
  quick: 'Quick scan',
  standard: 'Standard',
  deep: 'Deep dive',
};

export type ResearchDefaults = {
  product?: string;
  description?: string;
  audience?: string;
  competitors?: string[];
};

function ProgressPanel({ run }: { run: ResearchRun }) {
  const current = STAGES.findIndex(stage => stage.id === run.stage);
  return (
    <div className="glass rounded-lg p-4 sm:p-5" role="status" aria-live="polite">
      <div className="flex items-center gap-2">
        <LoaderCircle className="h-4 w-4 animate-spin text-emerald-700" />
        <p className="text-sm font-medium text-zinc-900">Researching “{run.product}”</p>
      </div>
      <p className="mt-1 text-xs text-zinc-500">Usually takes 1 to 3 minutes. You can leave this page; the run keeps going.</p>
      <ol className="mt-4 space-y-2">
        {STAGES.map((stage, index) => {
          const done = current > index;
          const active = current === index || (current === -1 && index === 0);
          let detail = '';
          if (stage.id === 'searching' && run.queries.length) detail = `${run.queries.length} searches`;
          if (stage.id === 'reading' && run.progress.collected) detail = `${run.progress.collected} sources found`;
          if (stage.id === 'analyzing' && run.progress.collected) detail = `${run.progress.analyzed ?? 0} / ${run.progress.collected}`;
          return (
            <li key={stage.id} className="flex items-center gap-2 text-sm">
              {done ? <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                : active ? <LoaderCircle className="h-4 w-4 animate-spin text-emerald-700" />
                  : <Circle className="h-4 w-4 text-zinc-300" />}
              <span className={done || active ? 'text-zinc-900' : 'text-zinc-400'}>{stage.label}</span>
              {detail && (done || active) && <span className="text-xs text-zinc-500">{detail}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function MarketResearchWorkspace({ siteUrl, defaults }: { siteUrl?: string; defaults?: ResearchDefaults }) {
  const [options, setOptions] = useState<ResearchOptions | null>(null);
  const [runs, setRuns] = useState<ResearchRunSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadedRun, setLoadedRun] = useState<ResearchRun | null>(null);
  const [product, setProduct] = useState(defaults?.product ?? '');
  const [description, setDescription] = useState(defaults?.description ?? '');
  const [audience, setAudience] = useState(defaults?.audience ?? '');
  const [market, setMarket] = useState('');
  const [competitors, setCompetitors] = useState((defaults?.competitors ?? []).join(', '));
  const [sources, setSources] = useState<ResearchSource[]>(['reddit', 'web']);
  const [depth, setDepth] = useState<ResearchDepth>('standard');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const [opts, list] = await Promise.all([researchApi.options(signal), researchApi.list(signal)]);
    if (!mounted.current || signal?.aborted) return;
    setOptions(opts);
    setRuns(list);
    setActiveId(current => current ?? list[0]?.id ?? null);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const abort = new AbortController();
    void refresh(abort.signal)
      .catch(err => { if (!abort.signal.aborted) setError(err instanceof Error ? err.message : 'Could not load market research.'); })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => { mounted.current = false; abort.abort(); };
  }, [refresh]);

  // Load the selected run and poll while it is in progress.
  useEffect(() => {
    if (!activeId) return;
    const abort = new AbortController();
    let timer: number | undefined;
    const load = async () => {
      try {
        const run = await researchApi.get(activeId, abort.signal);
        if (abort.signal.aborted) return;
        setLoadedRun(run);
        if (run.status === 'queued' || run.status === 'running') {
          timer = window.setTimeout(load, POLL_MS);
        } else {
          setRuns(list => list.map(item => item.id === run.id
            ? { ...item, status: run.status, stage: run.stage, error: run.error, headline: run.headline, relevant: run.relevant }
            : item));
        }
      } catch (err) {
        if (!abort.signal.aborted) setError(err instanceof Error ? err.message : 'Could not load the run.');
      }
    };
    void load();
    return () => { abort.abort(); window.clearTimeout(timer); };
  }, [activeId]);

  // Ignore a stale run while the newly selected one loads.
  const active = loadedRun && loadedRun.id === activeId ? loadedRun : null;
  const inProgress = runs.some(run => run.status === 'queued' || run.status === 'running');
  const remaining = options?.usage.remaining;
  const outOfQuota = remaining === 0;

  async function start(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (!sources.length) { setError('Choose at least one source.'); return; }
    setSubmitting(true);
    try {
      const competitorList = competitors.split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 8);
      const created = await researchApi.create({
        product: product.trim(), description: description.trim(), audience: audience.trim(), market: market.trim(),
        competitors: competitorList, sources, depth, site_url: siteUrl ?? '',
      });
      const now = new Date().toISOString();
      setRuns(list => [{ id: created.id, product: product.trim(), market: market.trim(), site_url: siteUrl ?? '', sources,
        status: created.status, stage: 'queued', error: null, created_at: now, finished_at: null, headline: '', relevant: 0 }, ...list]);
      setActiveId(created.id);
      setOptions(current => current && current.usage.limit
        ? { ...current, usage: { ...current.usage, used: current.usage.used + 1, remaining: Math.max((current.usage.remaining ?? 1) - 1, 0) } }
        : current);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start the research run.');
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this report? This cannot be undone.')) return;
    try {
      await researchApi.remove(id);
      const rest = runs.filter(run => run.id !== id);
      setRuns(rest);
      setActiveId(rest[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the report.');
    }
  }

  function toggleSource(source: ResearchSource) {
    setSources(current => current.includes(source) ? current.filter(x => x !== source) : [...current, source]);
  }

  const redditInfo = options?.sources.find(s => s.source === 'reddit');

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <form onSubmit={start} className="glass rounded-lg p-4 sm:p-5">
          <div className="flex items-start gap-2">
            <MessagesSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <h2 className="text-lg font-semibold text-zinc-950">Market research</h2>
              <p className="text-sm text-zinc-600">Find what people on Reddit and the web say about your product category: complaints, wishes, competitors and the exact words buyers use.</p>
            </div>
          </div>
          <fieldset disabled={submitting} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="min-w-0 space-y-1 text-xs text-zinc-600 sm:col-span-2"><span>Product or category *</span>
              <input required minLength={1} maxLength={120} className={control} value={product} onChange={e => setProduct(e.target.value)} placeholder="e.g. habit tracker app, vegan protein powder, CRM for agencies" />
            </label>
            <label className="min-w-0 space-y-1 text-xs text-zinc-600 sm:col-span-2"><span>What it does (optional)</span>
              <input maxLength={600} className={control} value={description} onChange={e => setDescription(e.target.value)} placeholder="One sentence helps the AI judge relevance" />
            </label>
            <label className="min-w-0 space-y-1 text-xs text-zinc-600"><span>Target audience</span>
              <input maxLength={200} className={control} value={audience} onChange={e => setAudience(e.target.value)} placeholder="e.g. freelancers, new parents" />
            </label>
            <label className="min-w-0 space-y-1 text-xs text-zinc-600"><span>Market or region</span>
              <input maxLength={120} className={control} value={market} onChange={e => setMarket(e.target.value)} placeholder="e.g. US, UK, global" />
            </label>
            <label className="min-w-0 space-y-1 text-xs text-zinc-600 sm:col-span-2"><span>Competitors (comma separated, up to 8)</span>
              <input className={control} value={competitors} onChange={e => setCompetitors(e.target.value)} placeholder="e.g. Notion, Todoist" />
            </label>
            <div className="space-y-1 text-xs text-zinc-600">
              <span>Sources</span>
              <div className="flex gap-2">
                {(['reddit', 'web'] as ResearchSource[]).map(source => (
                  <button key={source} type="button" onClick={() => toggleSource(source)} aria-pressed={sources.includes(source)}
                    className={`min-h-10 flex-1 rounded-lg px-3 text-sm ring-1 transition ${sources.includes(source) ? 'bg-emerald-700 text-white ring-emerald-700' : 'bg-[#fffaf6] text-zinc-700 ring-[#e4cdb8]'}`}>
                    {source === 'reddit' ? 'Reddit' : 'Web'}
                  </button>
                ))}
              </div>
            </div>
            <label className="min-w-0 space-y-1 text-xs text-zinc-600"><span>Depth</span>
              <select className={control} value={depth} onChange={e => setDepth(e.target.value as ResearchDepth)}>
                {(options?.depths ?? [{ id: 'quick', max_results: 15 }, { id: 'standard', max_results: 30 }, { id: 'deep', max_results: 60 }]).map(d => (
                  <option key={d.id} value={d.id}>{DEPTH_LABELS[d.id]} (up to {d.max_results} sources)</option>
                ))}
              </select>
            </label>
          </fieldset>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button disabled={submitting || inProgress || outOfQuota || !product.trim()}
              className="flex min-h-10 items-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50">
              {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}Start research
            </button>
            {inProgress && <span className="text-xs text-zinc-500">One run at a time. The current run will finish first.</span>}
            {options?.usage.limit ? (
              <span className={`text-xs ${outOfQuota ? 'text-red-700' : 'text-zinc-500'}`}>
                {options.usage.used} of {options.usage.limit} runs used this month
              </span>
            ) : null}
          </div>
          {redditInfo && !redditInfo.comments && (
            <p className="mt-3 text-xs text-zinc-500">{redditInfo.hint}</p>
          )}
        </form>

        <aside className="glass rounded-lg p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900"><History className="h-4 w-4" />Past research</h3>
            <button type="button" aria-label="Refresh" onClick={() => void refresh().catch(() => undefined)} className="text-zinc-500 hover:text-zinc-900"><RefreshCw className="h-4 w-4" /></button>
          </div>
          {loading ? <p className="text-xs text-zinc-500">Loading...</p> : runs.length === 0 ? (
            <p className="text-xs text-zinc-500">Your reports will appear here.</p>
          ) : (
            <ul className="max-h-[420px] space-y-1 overflow-y-auto">
              {runs.map(run => (
                <li key={run.id}>
                  <button type="button" onClick={() => setActiveId(run.id)}
                    className={`w-full rounded-md px-2.5 py-2 text-left transition ${activeId === run.id ? 'bg-[#f6e8da]' : 'hover:bg-[#fbf1e7]'}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm text-zinc-900">{run.product}</span>
                      <span className={`shrink-0 text-[11px] ${run.status === 'failed' ? 'text-red-700' : run.status === 'completed' ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {run.status === 'completed' ? `${run.relevant} found` : run.status}
                      </span>
                    </span>
                    <span className="block text-[11px] text-zinc-500">{new Date(run.created_at).toLocaleDateString()}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {error && (
        <div role="alert" className="glass-strong flex items-start gap-2 rounded-lg p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}
        </div>
      )}

      {active && (active.status === 'queued' || active.status === 'running') && <ProgressPanel run={active} />}
      {active?.status === 'failed' && (
        <div className="glass rounded-lg p-4 text-sm text-zinc-700">
          <p className="font-medium text-red-700">This run did not finish.</p>
          <p className="mt-1">{active.error}</p>
          <p className="mt-1 text-xs text-zinc-500">Failed runs don&apos;t count toward your monthly limit.</p>
        </div>
      )}
      {active?.status === 'completed' && <ResearchReport run={active} onDelete={() => void remove(active.id)} />}
      {!loading && !runs.length && !active && (
        <div className="glass rounded-lg p-6 text-center">
          <p className="text-sm font-medium text-zinc-900">No research yet</p>
          <p className="mt-1 text-sm text-zinc-600">Start with your product category. Adding two or three competitors gives sharper comparisons.</p>
        </div>
      )}
    </div>
  );
}
