'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Brain, CheckCircle2, FileSearch, Gauge, GitBranch, ListChecks, MessagesSquare, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { reveal, SectionHeading, stagger } from './shared';

// A scripted replay of one agent run. Lines mirror the real pipeline (Search Console -> pages ->
// PageSpeed -> Reddit research -> reasoning -> tasks); the numbers are illustrative.
const LINES = [
  { tool: 'search_console', icon: Search, color: 'text-sky-300', text: 'Pulled 90 days of queries · 1,842 queries, 214 pages', ms: 900 },
  { tool: 'sitemap', icon: FileSearch, color: 'text-violet-300', text: 'Sampled 12 priority URLs from sitemap.xml', ms: 800 },
  { tool: 'pagespeed', icon: Gauge, color: 'text-orange-300', text: 'Mobile LCP 3.4s on /pricing · flagged for review', ms: 900 },
  { tool: 'reddit', icon: MessagesSquare, color: 'text-[#ff7a50]', text: 'Read 38 threads in r/SaaS, r/agency · 14 mention pricing', ms: 1100 },
  { tool: 'reasoning', icon: Brain, color: 'text-emerald-300', text: '/pricing has noindex and ranks for 0 queries → critical', ms: 1200 },
  { tool: 'tasks', icon: ListChecks, color: 'text-amber-200', text: 'Created 7 tasks · 1 critical, 3 high, 3 quick wins', ms: 900 },
  { tool: 'github', icon: GitBranch, color: 'text-white', text: 'Opened issue #42 "Remove noindex from /pricing"', ms: 1400 },
];

function Terminal() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) { const t = window.setTimeout(() => setCount(LINES.length), 0); return () => window.clearTimeout(t); }
    const delay = count < LINES.length ? LINES[count].ms : 3200;
    const t = window.setTimeout(() => setCount(c => (c < LINES.length ? c + 1 : 0)), delay);
    return () => window.clearTimeout(t);
  }, [inView, count, reduce]);

  const done = count === LINES.length;
  return (
    <div ref={ref} className="border-beam relative rounded-3xl bg-linear-to-b from-white/[0.12] to-white/[0.02] p-px">
      <div className="overflow-hidden rounded-[23px] bg-[#060b0a] font-mono shadow-[0_40px_120px_-40px_rgba(16,185,129,0.55)]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 text-[11px] text-white/40">
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />seoup-agent · weekly review</span>
          <span>{done ? 'completed in 94s' : 'running…'}</span>
        </div>
        <div className="min-h-[360px] space-y-1 p-4 text-[12.5px] sm:p-5">
          <p className="text-white/35">$ seoup review sc-domain:calmhabits.app --goal &quot;more trials&quot;</p>
          <AnimatePresence initial={false}>
            {LINES.slice(0, count).map(line => (
              <motion.div key={line.tool} layout initial={{ opacity: 0, x: -10, filter: 'blur(6px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="flex items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-white/[0.03]">
                <line.icon className={cn('mt-0.5 size-3.5 shrink-0', line.color)} />
                <span className={cn('w-28 shrink-0', line.color)}>{line.tool}</span>
                <span className="text-white/75">{line.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          {!done && <span className="ml-2 inline-block h-4 w-2 translate-y-0.5 bg-emerald-300 [animation:blink_1s_steps(1)_infinite]" />}
          {done && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-400/10 px-3 py-2.5 text-emerald-200 ring-1 ring-emerald-400/25">
              <CheckCircle2 className="size-4" />Plan ready. Weekly summary emailed to maya@calmhabits.app
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

const POINTS = [
  { title: 'Calls only the tools it needs', body: 'PageSpeed runs when performance matters, Reddit when you need market context. Less noise, faster runs.' },
  { title: 'Reasons in a 9-stage framework', body: 'From technical foundation and indexability through content, intent and AI search visibility.' },
  { title: 'Ends with work, not warnings', body: 'Every finding becomes a task with evidence, a manual fix and a prompt for your coding agent.' },
];

export function AgentTerminal() {
  return (
    <section id="agent" className="relative bg-[#030706] px-5 py-28 text-white sm:py-36">
      <div aria-hidden="true" className="absolute top-1/2 left-0 size-[40rem] -translate-y-1/2 rounded-full bg-teal-500/10 blur-[140px]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading align="left" eyebrow="The agent" title="Watch it investigate," accent="not just audit"
            body="SeOup isn't a dashboard of warnings. It's an agent that gathers evidence, reasons about your goal and finishes with a plan." />
          <motion.ul variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }} className="mt-10 space-y-6">
            {POINTS.map((point, i) => (
              <motion.li key={point.title} variants={reveal} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/[0.05] font-mono text-xs text-emerald-300 ring-1 ring-white/10">0{i + 1}</span>
                <div>
                  <p className="font-medium text-white">{point.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/50">{point.body}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </div>
        <Terminal />
      </div>
    </section>
  );
}
