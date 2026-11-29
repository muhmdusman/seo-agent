'use client';

import { useMemo, useState } from 'react';
import {
  Check, ClipboardCopy, Download, ExternalLink, Lightbulb, MessageCircleQuestion, Quote, Search, Swords, Target,
  ThumbsDown, Trash2, TrendingUp, Users,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/config';
import type { ResearchRun, ResearchSummary, Sentiment, Signal } from '@/lib/market-research';

const SENTIMENT_STYLE: Record<Sentiment, { label: string; bar: string; chip: string }> = {
  pos: { label: 'Positive', bar: 'bg-emerald-600', chip: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  neutral: { label: 'Neutral', bar: 'bg-zinc-400', chip: 'bg-zinc-50 text-zinc-700 ring-zinc-200' },
  mixed: { label: 'Mixed', bar: 'bg-amber-500', chip: 'bg-amber-50 text-amber-800 ring-amber-200' },
  neg: { label: 'Negative', bar: 'bg-red-600', chip: 'bg-red-50 text-red-800 ring-red-200' },
};

const INTENT_STYLE: Record<string, string> = {
  commercial: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  informational: 'bg-sky-50 text-sky-800 ring-sky-200',
  general: 'bg-zinc-50 text-zinc-700 ring-zinc-200',
};

function Section({ icon: Icon, title, hint, children }: {
  icon: typeof Target; title: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="mb-3 flex items-start gap-2">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">{title}</h3>
          {hint && <p className="text-xs text-zinc-500">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-zinc-500">{children}</p>;
}

function SignalBars({ items, empty }: { items: Signal[]; empty: string }) {
  if (!items.length) return <Empty>{empty}</Empty>;
  const max = Math.max(...items.map(item => item.count), 1);
  return (
    <ul className="space-y-2">
      {items.map(item => (
        <li key={item.term} className="text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-zinc-800">{item.term}</span>
            <a href={item.example_url} target="_blank" rel="noreferrer noopener" className="inline-flex shrink-0 items-center gap-1 text-xs text-zinc-500 hover:text-emerald-700">
              {item.count}<ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-[#f1e2d3]">
            <div className="h-1.5 rounded-full bg-emerald-700" style={{ width: `${(item.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="glass-strong rounded-lg p-4">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-zinc-950">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" onClick={() => {
      void navigator.clipboard.writeText(text).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); });
    }} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e4cdb8] bg-[#fffaf6] px-3 text-xs font-medium text-[#6f5543] hover:text-[#2d2118]">
      {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}{copied ? 'Copied' : label}
    </button>
  );
}

export function ResearchReport({ run, onDelete }: { run: ResearchRun; onDelete?: () => void }) {
  const s = run.summary as ResearchSummary;
  const [evidenceFilter, setEvidenceFilter] = useState<'relevant' | 'all'>('relevant');
  const sentimentTotal = Object.values(s.sentiment ?? {}).reduce((a, b) => a + b, 0);
  const negativeShare = sentimentTotal ? Math.round(((s.sentiment.neg + s.sentiment.mixed) / sentimentTotal) * 100) : 0;
  const evidence = useMemo(
    () => run.evidence.filter(item => evidenceFilter === 'all' || item.insight?.relevant),
    [run.evidence, evidenceFilter],
  );
  const finished = run.finished_at ? new Date(run.finished_at).toLocaleString() : '';

  return (
    <div className="space-y-4">
      <div className="glass rounded-lg p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase text-emerald-700">Market research report</p>
            <h2 className="mt-1 truncate text-xl font-semibold text-zinc-950">{run.product}</h2>
            <p className="mt-1 text-xs text-zinc-500">
              {[run.market, run.audience && `for ${run.audience}`, finished].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <a href={`${API_BASE_URL}/market-research/runs/${run.id}/report.md`} download
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800">
              <Download className="h-4 w-4" />Download report
            </a>
            {onDelete && (
              <button type="button" onClick={onDelete} aria-label="Delete report"
                className="inline-flex min-h-9 items-center rounded-lg border border-[#e4cdb8] bg-[#fffaf6] px-2.5 text-[#6f5543] hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        {s.executive_summary && <p className="mt-4 border-t border-[#ead7c4] pt-4 text-sm leading-relaxed text-zinc-800">{s.executive_summary}</p>}
        {s.positioning && <p className="mt-2 text-sm leading-relaxed text-zinc-600"><span className="font-medium text-zinc-800">Positioning: </span>{s.positioning}</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Relevant discussions" value={s.totals.relevant} sub={`of ${s.totals.evaluated} analysed`} />
        <Kpi label="Reddit threads" value={s.totals.reddit} sub={s.subreddits?.slice(0, 2).map(x => x.name).join(', ') || 'No subreddit signal'} />
        <Kpi label="Buyers deciding now" value={s.totals.buying_intent} sub="posts with buying intent" />
        <Kpi label="Negative or mixed" value={`${negativeShare}%`} sub="share of relevant posts" />
      </div>

      {sentimentTotal > 0 && (
        <div className="glass rounded-lg p-4">
          <div className="flex h-2.5 overflow-hidden rounded-full bg-[#f1e2d3]">
            {(Object.keys(SENTIMENT_STYLE) as Sentiment[]).map(key => s.sentiment[key] ? (
              <div key={key} className={SENTIMENT_STYLE[key].bar} style={{ width: `${(s.sentiment[key] / sentimentTotal) * 100}%` }} />
            ) : null)}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600">
            {(Object.keys(SENTIMENT_STYLE) as Sentiment[]).map(key => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${SENTIMENT_STYLE[key].bar}`} />{SENTIMENT_STYLE[key].label} {s.sentiment[key]}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Section icon={Target} title="Do this next" hint={s.strategy_source === 'rules' ? 'Rule-based plan (the AI strategist was unavailable)' : 'Prioritised from the evidence below'}>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-zinc-800">
            {s.actions?.map(action => <li key={action}>{action}</li>)}
          </ol>
        </Section>
        <Section icon={Lightbulb} title="Content ideas" hint="Pages and posts that answer what people ask">
          {s.content_ideas?.length ? (
            <ul className="space-y-3">
              {s.content_ideas.map(idea => (
                <li key={idea.title} className="rounded-lg border border-[#ead7c4] bg-[#fffaf6] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-zinc-900">{idea.title}</p>
                    <span className="shrink-0 rounded-full bg-[#f6e8da] px-2 py-0.5 text-[11px] text-[#6f5543]">{idea.format}</span>
                  </div>
                  {idea.target_keyword && <p className="mt-1 text-xs text-emerald-800">Keyword: {idea.target_keyword}</p>}
                  {idea.angle && <p className="mt-1 text-xs text-zinc-600">{idea.angle}</p>}
                </li>
              ))}
            </ul>
          ) : <Empty>No content ideas yet.</Empty>}
        </Section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section icon={ThumbsDown} title="Pain points" hint="What frustrates people today">
          <SignalBars items={s.pain_points ?? []} empty="No repeated complaints found." />
        </Section>
        <Section icon={TrendingUp} title="Feature requests" hint="What people wish existed">
          <SignalBars items={s.feature_requests ?? []} empty="No repeated requests found." />
        </Section>
      </div>

      <Section icon={Search} title="Keyword opportunities" hint="Phrases buyers use, with likely search intent">
        {s.keywords?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="text-xs text-zinc-500"><tr><th className="py-2 font-medium">Keyword</th><th className="py-2 font-medium">Mentions</th><th className="py-2 font-medium">Intent</th></tr></thead>
              <tbody className="divide-y divide-[#ead7c4]">
                {s.keywords.map(k => (
                  <tr key={k.term}>
                    <td className="py-2 pr-3 text-zinc-800">{k.term}</td>
                    <td className="py-2 pr-3 text-zinc-600">{k.count}</td>
                    <td className="py-2"><span className={`rounded-full px-2 py-0.5 text-[11px] ring-1 ${INTENT_STYLE[k.intent ?? 'general']}`}>{k.intent ?? 'general'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>No keyword phrases found.</Empty>}
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section icon={Swords} title="Competitors" hint="Mentioned brands and what people dislike about them">
          {s.competitors?.length ? (
            <ul className="divide-y divide-[#ead7c4]">
              {s.competitors.map(c => (
                <li key={c.name} className="py-2.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-zinc-900">{c.name}</span>
                    <span className="text-xs text-zinc-500">{c.mentions} mentions · {Math.round(c.negativity * 100)}% negative</span>
                  </div>
                  {c.top_complaints.length > 0 && <p className="mt-1 text-xs text-zinc-600">Complaints: {c.top_complaints.join(', ')}</p>}
                </li>
              ))}
            </ul>
          ) : <Empty>No competitor names came up.</Empty>}
        </Section>
        <Section icon={Users} title="Market gaps" hint="Requested often, poorly served today">
          {s.gaps?.length ? (
            <ul className="space-y-2">
              {s.gaps.map(gap => (
                <li key={gap.theme} className="flex items-center justify-between gap-3 text-sm">
                  <a href={gap.example_url} target="_blank" rel="noreferrer noopener" className="min-w-0 truncate text-zinc-800 hover:text-emerald-700">{gap.theme}</a>
                  <span className="shrink-0 text-xs text-zinc-500">demand {gap.demand} · score {gap.score}</span>
                </li>
              ))}
            </ul>
          ) : <Empty>No clear gaps yet. Try a deeper run.</Empty>}
        </Section>
      </div>

      <Section icon={MessageCircleQuestion} title="Reddit threads worth answering"
        hint="Answer helpfully, disclose your affiliation and follow each subreddit's rules. Nothing is posted automatically.">
        {s.threads_to_answer?.length ? (
          <ul className="space-y-3">
            {s.threads_to_answer.map(thread => (
              <li key={thread.url} className="rounded-lg border border-[#ead7c4] bg-[#fffaf6] p-3">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>{thread.subreddit || 'Reddit'}</span>
                  {thread.buying_intent && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800 ring-1 ring-emerald-200">buying now</span>}
                </div>
                <a href={thread.url} target="_blank" rel="noreferrer noopener" className="mt-1 flex items-start gap-1 text-sm font-medium text-zinc-900 hover:text-emerald-700">
                  {thread.title}<ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                </a>
                <p className="mt-1 text-xs text-zinc-600">{thread.question}</p>
              </li>
            ))}
          </ul>
        ) : <Empty>No open Reddit questions found in this run.</Empty>}
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section icon={Quote} title="In their words">
          {s.quotes?.length ? (
            <ul className="space-y-3">
              {s.quotes.map(q => (
                <li key={q.url + q.text}>
                  <blockquote className="border-l-2 border-emerald-600 pl-3 text-sm italic text-zinc-700">“{q.text}”</blockquote>
                  <a href={q.url} target="_blank" rel="noreferrer noopener" className="ml-3 text-xs text-zinc-500 hover:text-emerald-700">{q.source} source</a>
                </li>
              ))}
            </ul>
          ) : <Empty>No quotable lines found.</Empty>}
        </Section>
        <Section icon={MessageCircleQuestion} title="Questions people ask" hint="Use them for FAQs and H2s">
          {s.questions?.length ? (
            <>
              <ul className="space-y-1.5 text-sm">
                {s.questions.map(q => (
                  <li key={q.question}><a href={q.url} target="_blank" rel="noreferrer noopener" className="text-zinc-800 hover:text-emerald-700">{q.question}</a></li>
                ))}
              </ul>
              {s.faq_jsonld && <div className="mt-3"><CopyButton text={s.faq_jsonld} label="Copy FAQ schema (JSON-LD)" /></div>}
            </>
          ) : <Empty>No questions found.</Empty>}
        </Section>
      </div>

      <details className="glass rounded-lg p-4 sm:p-5">
        <summary className="cursor-pointer text-sm font-semibold text-zinc-900">Evidence ({run.evidence.length} sources)</summary>
        <div className="mt-3 flex gap-2 text-xs">
          {(['relevant', 'all'] as const).map(value => (
            <button key={value} type="button" onClick={() => setEvidenceFilter(value)}
              className={`rounded-full px-3 py-1 ring-1 ${evidenceFilter === value ? 'bg-emerald-700 text-white ring-emerald-700' : 'bg-[#fffaf6] text-zinc-700 ring-[#e4cdb8]'}`}>
              {value === 'relevant' ? 'Relevant only' : 'All'}
            </button>
          ))}
        </div>
        <ul className="mt-3 divide-y divide-[#ead7c4]">
          {evidence.map(item => (
            <li key={item.url} className="py-2.5">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <span className="uppercase">{item.source}</span>
                {item.subreddit && <span>{item.subreddit}</span>}
                {item.insight && <span className={`rounded-full px-1.5 py-0.5 ring-1 ${SENTIMENT_STYLE[item.insight.sentiment].chip}`}>{SENTIMENT_STYLE[item.insight.sentiment].label}</span>}
                {item.status === 'failed' && <span className="text-amber-700">not analysed</span>}
              </div>
              <a href={item.url} target="_blank" rel="noreferrer noopener" className="mt-0.5 block text-sm text-zinc-900 hover:text-emerald-700">{item.title || item.url}</a>
              {item.snippet && <p className="mt-0.5 line-clamp-2 text-xs text-zinc-600">{item.snippet}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">
          Searched: {run.queries.map(q => `${q.query} (${q.source})`).join(' · ')}. Model: {run.model}.
          {run.progress.elapsed_seconds ? ` Took ${Math.round(run.progress.elapsed_seconds)}s.` : ''}
        </p>
      </details>
    </div>
  );
}
