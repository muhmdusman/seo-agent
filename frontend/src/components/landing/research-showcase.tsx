'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, MessageCircleQuestion, Search, Swords, ThumbsDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PrimaryButton, SectionHeading } from './shared';

// Tabbed report preview (pattern from Watermelon's animated tabs: shared-layout pill + crossfading panes).
// The numbers are an illustrative sample report, labelled as such in the UI.
const TABS = [
  { id: 'pains', label: 'Pain points', icon: ThumbsDown },
  { id: 'competitors', label: 'Competitors', icon: Swords },
  { id: 'keywords', label: 'Keywords', icon: Search },
  { id: 'threads', label: 'Threads to answer', icon: MessageCircleQuestion },
] as const;

type TabId = typeof TABS[number]['id'];

const PAINS = [['too many notifications', 14], ['subscription price', 9], ['no offline mode', 6], ['steep learning curve', 4]] as const;
const COMPETITORS = [
  { name: 'Habitica', mentions: 11, neg: 64, complaint: 'gamification gets in the way' },
  { name: 'Streaks', mentions: 7, neg: 38, complaint: 'iOS only' },
  { name: 'Loop', mentions: 5, neg: 22, complaint: 'dated design' },
];
const KEYWORDS = [
  ['habit tracker for adhd', 'commercial'], ['habitica alternative', 'commercial'], ['best habit app without subscription', 'commercial'], ['how to build habits with adhd', 'informational'],
] as const;
const THREADS = [
  { sub: 'r/ADHD', title: 'Any habit app that doesn\u2019t guilt-trip you?', buying: true },
  { sub: 'r/productivity', title: 'What replaced Habitica for you?', buying: true },
  { sub: 'r/getdisciplined', title: 'Do streaks actually help long term?', buying: false },
];

function Pane({ tab }: { tab: TabId }) {
  if (tab === 'pains') return (
    <ul className="space-y-4">
      {PAINS.map(([term, count], i) => (
        <li key={term}>
          <div className="flex justify-between text-sm text-white/85"><span>{term}</span><span className="text-white/45">{count} mentions</span></div>
          <div className="mt-1.5 h-2 rounded-full bg-white/10">
            <motion.div className="h-2 rounded-full bg-linear-to-r from-amber-300 via-orange-400 to-rose-400" initial={{ width: 0 }} animate={{ width: `${(count / 14) * 100}%` }} transition={{ delay: i * 0.08, duration: 0.8, ease: 'easeOut' }} />
          </div>
        </li>
      ))}
    </ul>
  );
  if (tab === 'competitors') return (
    <ul className="divide-y divide-white/10">
      {COMPETITORS.map(c => (
        <li key={c.name} className="flex items-center justify-between gap-4 py-3">
          <div>
            <p className="text-sm font-medium text-white">{c.name}</p>
            <p className="text-xs text-white/50">Top complaint: {c.complaint}</p>
          </div>
          <div className="text-right text-xs text-white/60"><span className="text-base font-semibold text-rose-300">{c.neg}%</span> negative<br />{c.mentions} mentions</div>
        </li>
      ))}
    </ul>
  );
  if (tab === 'keywords') return (
    <div className="flex flex-wrap gap-2">
      {KEYWORDS.map(([kw, intent], i) => (
        <motion.span key={kw} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06, type: 'spring', bounce: 0.4 }}
          className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-2 text-sm text-white/85 ring-1 ring-white/10">
          <Search className="size-3.5 text-emerald-300" />{kw}
          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', intent === 'commercial' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-sky-400/15 text-sky-200')}>{intent}</span>
        </motion.span>
      ))}
    </div>
  );
  return (
    <ul className="space-y-2.5">
      {THREADS.map(t => (
        <li key={t.title} className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
          <div className="flex items-center justify-between text-[11px] text-white/45"><span>{t.sub}</span>{t.buying && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-200">buying now</span>}</div>
          <p className="mt-1 flex items-start gap-1 text-sm text-white/90">{t.title}<ExternalLink className="mt-0.5 size-3.5 shrink-0 text-white/40" /></p>
        </li>
      ))}
      <li className="text-xs text-white/45">Suggestions only. You decide what to post, and the report reminds you to disclose your affiliation.</li>
    </ul>
  );
}

export function ResearchShowcase() {
  const [tab, setTab] = useState<TabId>('pains');
  return (
    <section id="research" className="relative isolate overflow-hidden bg-[#030706] px-5 py-28 text-white sm:py-36">
      <div aria-hidden="true" className="absolute top-0 left-1/2 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[140px]" />
      <div aria-hidden="true" className="absolute right-[-10rem] bottom-[-10rem] -z-10 size-[30rem] rounded-full bg-orange-500/10 blur-[140px]" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <SectionHeading align="left" eyebrow="Market research" title="Hear what buyers say when you're" accent="not in the room"
            body="Type your product category and competitors. Minutes later you know what people hate about the alternatives, what they wish existed, and which words they search with." />
          <ul className="mt-10 space-y-3 text-sm text-white/65">
            {['Every insight links back to the thread or review it came from', 'Counts come from code, not the model, so they add up', 'Download the report as Markdown or copy the FAQ schema'].map(item => (
              <li key={item} className="flex items-start gap-3"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />{item}</li>
            ))}
          </ul>
          <PrimaryButton className="mt-10">Research my market</PrimaryButton>
        </div>

        <div className="rounded-[26px] bg-linear-to-b from-white/[0.07] to-white/[0.02] p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_50px_120px_-40px_rgba(251,146,60,0.35)] backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <p className="text-sm font-medium">habit tracker app <span className="text-white/40">· 38 relevant discussions</span></p>
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-white/45 ring-1 ring-white/10">sample report</span>
          </div>
          <div role="tablist" aria-label="Report sections" className="relative flex gap-1 overflow-x-auto rounded-2xl bg-black/30 p-1">
            {TABS.map(t => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={cn('relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors', tab === t.id ? 'text-white' : 'text-white/50 hover:text-white/80')}>
                {tab === t.id && <motion.span layoutId="research-tab" className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/15" transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }} />}
                <t.icon className="relative size-3.5" /><span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
          <div className="min-h-[290px] p-4 sm:p-5" role="tabpanel">
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: 0.3 }}>
                <Pane tab={tab} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
