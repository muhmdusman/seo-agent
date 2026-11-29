'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3, Gauge, GitBranch, ListChecks, Lock, MessageCircle, MousePointer2, Search, ShieldCheck, Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { cardSurface, SectionHeading } from './shared';

// Adapted from Watermelon bento-01: hover-driven workflow nodes with filling connectors, a shield with
// travelling beams, and a live-cursor mockup. Content rewritten for the SEO agent; plays once on view
// so touch devices see the animation too.

const STEPS = [
  { icon: Search, tone: 'bg-sky-100 text-sky-700', title: 'Collect', body: 'Search Console, pages, Core Web Vitals, headers' },
  { icon: Sparkles, tone: 'bg-violet-100 text-violet-700', title: 'Reason', body: '9-stage SEO framework picks what matters now' },
  { icon: ListChecks, tone: 'bg-emerald-100 text-emerald-700', title: 'Create task', body: 'Evidence, manual fix and a coding-agent prompt' },
];

function WorkflowCard({ active, onHover }: { active: boolean; onHover: (v: boolean) => void }) {
  return (
    <motion.div onHoverStart={() => onHover(true)} onHoverEnd={() => onHover(false)} onViewportEnter={() => onHover(true)}
      viewport={{ once: true, amount: 0.6 }}
      className={cn(cardSurface, 'flex min-h-[360px] flex-col justify-between overflow-hidden p-5 md:col-span-2 lg:p-7')}>
      <div className="relative mb-8 flex flex-1 items-start justify-center">
        <div className="relative z-20 flex w-full max-w-sm -translate-y-8 flex-col rounded-b-2xl border border-t-0 border-[#ead7c4] bg-white/90 p-4 shadow-sm">
          {STEPS.map((step, i) => (
            <div key={step.title}>
              {i > 0 && (
                <div className="relative mx-auto h-6 w-px">
                  <div className="absolute inset-0 bg-[#ead7c4]" />
                  <motion.div className={cn('absolute top-0 w-full', i === 1 ? 'bg-sky-500' : 'bg-violet-500')}
                    animate={{ height: active ? '100%' : '0%' }} transition={{ duration: 0.3, delay: active ? 0.1 + (i - 1) * 0.6 : 0, ease: 'linear' }} />
                </div>
              )}
              <motion.div initial={false} animate={i === 0 || active ? { opacity: 1, scale: 1 } : { opacity: 0.5, scale: 0.98 }}
                transition={{ duration: 0.4, delay: active ? 0.4 + (i - 1) * 0.6 : 0 }}
                className="relative flex items-center gap-3 rounded-xl border border-[#ead7c4] bg-white p-3 shadow-sm">
                <div className={cn('flex size-8 items-center justify-center rounded-lg shadow-sm', step.tone)}><step.icon className="size-4" /></div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-zinc-900">{step.title}</span>
                  <span className="text-xs font-medium text-zinc-500">{step.body}</span>
                </div>
              </motion.div>
            </div>
          ))}
          <motion.div className="overflow-hidden rounded-lg bg-emerald-500/5 ring-1 ring-emerald-500/20" initial={false}
            animate={active ? { height: 36, opacity: 1, marginTop: 8 } : { height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.4, delay: active ? 1.4 : 0 }}>
            <div className="flex h-full items-center justify-between px-3">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                <GitBranch className="size-3.5" />Sent to GitHub issue #42
              </span>
              <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-700">HIGH PRIORITY</span>
            </div>
          </motion.div>
        </div>
      </div>
      <div className="relative z-10 flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-2xl font-semibold text-zinc-950">SEO review &amp; fixes <BarChart3 className="size-6 text-sky-600" /></h3>
        <p className="max-w-lg text-base text-balance text-zinc-600">An agent that investigates instead of dumping a checklist. It calls only the tools it needs, then turns findings into ranked tasks your team can ship.</p>
      </div>
    </motion.div>
  );
}

function ReadOnlyCard({ active, onHover }: { active: boolean; onHover: (v: boolean) => void }) {
  const beam = (props: object, dir: string) => (
    <motion.div className={cn('absolute bg-linear-to-r from-transparent via-emerald-600 to-transparent', dir)} {...props} />
  );
  return (
    <motion.div onHoverStart={() => onHover(true)} onHoverEnd={() => onHover(false)}
      className={cn(cardSurface, 'flex min-h-[360px] flex-col justify-between overflow-hidden p-5 lg:p-7')}>
      <div className="relative z-10">
        <h3 className="text-2xl font-semibold text-zinc-950">Read-only by default</h3>
        <p className="mt-1 text-sm font-medium text-zinc-600">Nothing changes on your site unless you approve it. Tokens stay server-side, never in the browser.</p>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e7d6c6_1px,transparent_1px),linear-gradient(to_bottom,#e7d6c6_1px,transparent_1px)] bg-size-[24px_24px] mask-[radial-gradient(ellipse_60%_60%_at_center,white_30%,transparent_100%)]" />
        <div className="absolute top-1/2 right-0 left-0 h-px -translate-y-1/2 overflow-hidden mask-[linear-gradient(to_right,transparent,white_50%,transparent)]">
          <div className="absolute inset-0 bg-emerald-700/20" />
          {beam({ initial: { left: '-50%' }, animate: { left: active ? '100%' : '-50%' }, transition: { duration: 2, ease: 'linear', repeat: active ? Infinity : 0 } }, 'inset-y-0 w-1/2')}
        </div>
        <div className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 overflow-hidden mask-[linear-gradient(to_bottom,transparent,white_50%,transparent)]">
          <div className="absolute inset-0 bg-emerald-700/20" />
          <motion.div className="absolute inset-x-0 h-1/2 bg-linear-to-b from-transparent via-emerald-600 to-transparent"
            initial={{ top: '-50%' }} animate={{ top: active ? '100%' : '-50%' }} transition={{ duration: 2.2, ease: 'linear', repeat: active ? Infinity : 0, delay: 0.2 }} />
        </div>
        <motion.div animate={{ scale: active ? 1.05 : 1 }} transition={{ type: 'spring', bounce: 0.5 }}
          className="relative z-10 flex size-32 items-center justify-center rounded-[2.2rem] bg-linear-to-b from-emerald-600 to-emerald-800 shadow-[0_18px_40px_-12px_rgba(4,120,87,0.6),inset_0_1px_0_rgba(255,255,255,0.35)] ring-8 ring-white/70">
          <ShieldCheck className="absolute size-20 text-white/15" strokeWidth={1} />
          <Lock className="size-10 text-white drop-shadow" strokeWidth={2.5} />
        </motion.div>
      </div>
    </motion.div>
  );
}

const VOICES = [
  { user: 'u/indie_maker', sub: 'r/SaaS', text: 'Switched from Habitica, the notifications drove me nuts.', x: '6%', y: '10%', color: 'bg-rose-500' },
  { user: 'u/opsguy', sub: 'r/smallbusiness', text: 'Is there a CRM that doesn\u2019t charge per seat?', x: '38%', y: '46%', color: 'bg-sky-500' },
  { user: 'u/lena_designs', sub: 'r/agency', text: 'Need offline mode. Anyone found one?', x: '14%', y: '72%', color: 'bg-amber-500' },
];

function ResearchCard({ active, onHover }: { active: boolean; onHover: (v: boolean) => void }) {
  return (
    <motion.div onHoverStart={() => onHover(true)} onHoverEnd={() => onHover(false)} onViewportEnter={() => onHover(true)} viewport={{ once: true, amount: 0.6 }}
      className={cn(cardSurface, 'flex min-h-[320px] flex-col items-stretch gap-6 overflow-hidden md:col-span-3 md:flex-row')}>
      <div className="relative z-10 flex flex-1 flex-col items-start justify-center gap-3 p-6 md:p-8">
        <h3 className="flex items-center gap-2 text-2xl font-semibold text-zinc-950">Market research from Reddit <MessageCircle className="size-6 fill-orange-500/15 text-orange-600" /></h3>
        <p className="max-w-lg text-base text-balance text-zinc-600">The agent plans searches, reads threads and reviews, and reports the complaints, wishes and exact phrases your buyers use, each linked to its source.</p>
        <ul className="mt-2 flex flex-wrap gap-2 text-xs">
          {['Pain points', 'Feature requests', 'Competitor complaints', 'Keywords + intent', 'FAQ schema'].map(tag => (
            <li key={tag} className="rounded-full bg-white px-3 py-1 text-zinc-700 shadow-[inset_0_0_0_1px_rgba(60,35,20,0.12)]">{tag}</li>
          ))}
        </ul>
      </div>
      <div className="relative min-h-[280px] flex-1 overflow-hidden rounded-tl-2xl border-t border-l border-[#ead7c4] bg-white/80 md:mt-8">
        {VOICES.map((voice, i) => (
          <motion.div key={voice.user} className="absolute w-[72%] max-w-xs rounded-xl bg-white p-3 text-left shadow-[0_8px_24px_-12px_rgba(60,35,20,0.35),inset_0_0_0_1px_rgba(60,35,20,0.08)]"
            style={{ left: voice.x, top: voice.y }} initial={{ opacity: 0, y: 12 }}
            animate={active ? { opacity: 1, y: 0, x: i % 2 ? -10 : 10 } : { opacity: 0.4, y: 12, x: 0 }}
            transition={{ type: 'spring', bounce: 0.35, delay: active ? i * 0.18 : 0 }}>
            <p className="text-[10px] text-zinc-500"><span className="font-semibold text-zinc-800">{voice.user}</span> · {voice.sub}</p>
            <p className="mt-0.5 text-xs text-zinc-700">{voice.text}</p>
          </motion.div>
        ))}
        <motion.div className="absolute right-[12%] bottom-[14%] z-20 flex flex-col items-start drop-shadow-md"
          animate={active ? { x: -28, y: -18 } : { x: 0, y: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
          <MousePointer2 className="size-4 -rotate-12 fill-emerald-600 text-emerald-600" />
          <div className="mt-1 ml-2 rounded-md rounded-tl-none bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">pain point: pricing</div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function VitalsCard({ active, onHover }: { active: boolean; onHover: (v: boolean) => void }) {
  const gauges = [{ label: 'Performance', value: 92 }, { label: 'SEO', value: 100 }, { label: 'LCP 1.9s', value: 81 }];
  return (
    <motion.div onHoverStart={() => onHover(true)} onHoverEnd={() => onHover(false)} onViewportEnter={() => onHover(true)} viewport={{ once: true, amount: 0.6 }}
      className={cn(cardSurface, 'flex min-h-[260px] flex-col justify-between gap-6 p-5 lg:p-7')}>
      <div className="flex justify-around">
        {gauges.map((gauge, i) => (
          <div key={gauge.label} className="flex flex-col items-center gap-2">
            <svg viewBox="0 0 36 36" className="size-16 -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#eedfd0" strokeWidth="3" />
              <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: active ? gauge.value / 100 : 0 }} transition={{ duration: 1.2, delay: i * 0.15, ease: 'easeOut' }} />
            </svg>
            <span className="text-[11px] font-medium text-zinc-600">{gauge.label}</span>
          </div>
        ))}
      </div>
      <div>
        <h3 className="flex items-center gap-2 text-xl font-semibold text-zinc-950">Core Web Vitals <Gauge className="size-5 text-emerald-700" /></h3>
        <p className="mt-1 text-sm text-zinc-600">PageSpeed and response headers are pulled only when performance is part of the question.</p>
      </div>
    </motion.div>
  );
}

function LoopCard() {
  return (
    <div className={cn(cardSurface, 'relative flex min-h-[260px] flex-col justify-between overflow-hidden p-5 md:col-span-2 lg:p-7')}>
      <div className="flex items-end gap-1.5" aria-hidden="true">
        {[22, 30, 26, 38, 34, 46, 52, 48, 60, 66, 72, 84].map((h, i) => (
          <motion.span key={i} className={cn('w-full rounded-t-md', i > 8 ? 'bg-emerald-600' : 'bg-[#e8d5c2]')}
            initial={{ height: 0 }} whileInView={{ height: h }} viewport={{ once: true }} transition={{ delay: i * 0.05, type: 'spring', bounce: 0.3 }} />
        ))}
      </div>
      <div>
        <h3 className="text-xl font-semibold text-zinc-950">Keeps going after the audit</h3>
        <p className="mt-1 max-w-lg text-sm text-zinc-600">It re-checks pages you fixed, compares later Search Console windows, and emails a weekly summary so you don&apos;t have to log in to stay on top of it.</p>
      </div>
    </div>
  );
}

export function FeatureBento() {
  const [hovered, setHovered] = useState<number | null>(null);
  const bind = (id: number) => ({ active: hovered === id, onHover: (v: boolean) => setHovered(v ? id : current => (current === id ? null : current)) });
  return (
    <section id="product" className="relative bg-[#fbf4ec] px-4 py-24 sm:py-32">
      <SectionHeading eyebrow="Product" title="One agent for the whole" accent="search loop"
        body="Collect evidence, reason over it, fix what it safely can, and turn the rest into clear tasks." />
      <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
        <WorkflowCard {...bind(1)} />
        <ReadOnlyCard {...bind(2)} />
        <ResearchCard {...bind(3)} />
        <VitalsCard {...bind(4)} />
        <LoopCard />
      </div>
    </section>
  );
}
