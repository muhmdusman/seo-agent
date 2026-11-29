'use client';

import { motion } from 'motion/react';
import { Copy, Gauge, GitBranch, Lock, Mail, Search, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { SiGithub, SiGooglesheets } from 'react-icons/si';
import { cn } from '@/lib/utils';
import { reveal, SectionHeading, SpotlightCard, stagger } from './shared';

function CardText({ icon: Icon, title, body }: { icon: typeof Search; title: string; body: string }) {
  return (
    <div className="relative z-10">
      <p className="flex items-center gap-2 text-sm font-medium text-emerald-300"><Icon className="size-4" />{title}</p>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/55">{body}</p>
    </div>
  );
}

const QUERIES = [
  { q: 'crm for agencies', pos: 6.2, imp: 1240, ctr: 0.8, flag: 'striking distance' },
  { q: 'agency crm pricing', pos: 11.4, imp: 860, ctr: 0.3, flag: 'page 2' },
  { q: 'best crm small agency', pos: 4.1, imp: 2210, ctr: 3.9, flag: '' },
  { q: 'hubspot alternative agency', pos: 8.7, imp: 640, ctr: 1.1, flag: 'striking distance' },
];

function SearchConsoleCard() {
  return (
    <SpotlightCard className="h-full">
      <div className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
        <CardText icon={Search} title="Search Console intelligence"
          body="It reads your real queries and pages, finds the ones one push away from page one, and explains why they stall." />
        <div className="overflow-hidden rounded-2xl bg-black/30 ring-1 ring-white/[0.06]">
          <div className="grid grid-cols-[1fr_60px_70px_60px] gap-2 border-b border-white/[0.06] px-4 py-2 text-[10px] tracking-wider text-white/35 uppercase">
            <span>Query</span><span className="text-right">Pos.</span><span className="text-right">Impr.</span><span className="text-right">CTR</span>
          </div>
          {QUERIES.map((row, i) => (
            <motion.div key={row.q} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 * i }}
              className={cn('grid grid-cols-[1fr_60px_70px_60px] items-center gap-2 px-4 py-2.5 text-[13px]', row.flag && 'bg-emerald-400/[0.04]')}>
              <span className="flex min-w-0 items-center gap-2 text-white/85">
                <span className="truncate">{row.q}</span>
                {row.flag && <span className="shrink-0 rounded-full bg-emerald-400/10 px-1.5 py-0.5 text-[9px] text-emerald-300 ring-1 ring-emerald-400/25">{row.flag}</span>}
              </span>
              <span className="text-right text-white/60 tabular-nums">{row.pos}</span>
              <span className="text-right text-white/60 tabular-nums">{row.imp.toLocaleString()}</span>
              <span className={cn('text-right tabular-nums', row.ctr < 1 ? 'text-rose-300' : 'text-white/60')}>{row.ctr}%</span>
            </motion.div>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
}

function SafetyCard() {
  return (
    <SpotlightCard className="h-full">
      <div className="flex h-full flex-col justify-between gap-6 p-6 sm:p-8">
        <div className="relative flex h-44 items-center justify-center">
          {[0, 1, 2].map(ring => (
            <motion.span key={ring} className="absolute rounded-full border border-emerald-400/20"
              style={{ width: 90 + ring * 60, height: 90 + ring * 60 }}
              animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.25, 0.6] }} transition={{ duration: 4, repeat: Infinity, delay: ring * 0.6 }} />
          ))}
          <div className="relative flex size-20 items-center justify-center rounded-[1.6rem] bg-linear-to-b from-emerald-400 to-emerald-700 shadow-[0_0_60px_-5px_rgba(52,211,153,0.6),inset_0_1px_0_rgba(255,255,255,0.4)]">
            <ShieldCheck className="absolute size-14 text-white/15" strokeWidth={1} />
            <Lock className="size-8 text-white" strokeWidth={2.4} />
          </div>
        </div>
        <CardText icon={ShieldCheck} title="Read-only by default" body="Nothing changes on your site without your approval. Tokens stay server-side, never in the browser." />
      </div>
    </SpotlightCard>
  );
}

function VitalsCard() {
  const gauges = [{ label: 'Perf.', value: 92 }, { label: 'SEO', value: 100 }, { label: 'A11y', value: 87 }];
  return (
    <SpotlightCard className="h-full" glow="rgba(251,146,60,0.14)">
      <div className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
        <div className="flex justify-between gap-2">
          {gauges.map((gauge, i) => (
            <div key={gauge.label} className="relative flex flex-col items-center gap-2">
              <svg viewBox="0 0 36 36" className="size-20 -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="2.5" />
                <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke={i === 0 ? '#fdba74' : '#34d399'} strokeWidth="2.5" strokeLinecap="round"
                  initial={{ pathLength: 0 }} whileInView={{ pathLength: gauge.value / 100 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: i * 0.15, ease: 'easeOut' }} />
              </svg>
              <span className="absolute top-[26px] text-lg font-medium text-white tabular-nums">{gauge.value}</span>
              <span className="text-[11px] text-white/45">{gauge.label}</span>
            </div>
          ))}
        </div>
        <CardText icon={Gauge} title="Core Web Vitals" body="PageSpeed and response headers, pulled only when performance is part of the question." />
      </div>
    </SpotlightCard>
  );
}

function PromptCard() {
  return (
    <SpotlightCard className="h-full" glow="rgba(167,139,250,0.14)">
      <div className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
        <div className="rounded-2xl bg-black/40 p-4 font-mono text-[11.5px] leading-relaxed ring-1 ring-white/[0.06]">
          <div className="mb-2 flex items-center justify-between text-[10px] text-white/35"><span className="flex items-center gap-1.5"><Terminal className="size-3" />agent_prompt</span><Copy className="size-3" /></div>
          <p className="text-violet-300">In <span className="text-white/80">app/pricing/page.tsx</span>,</p>
          <p className="text-white/60">remove <span className="text-amber-200">robots: &#123; index: false &#125;</span></p>
          <p className="text-white/60">from metadata, then confirm the</p>
          <p className="text-white/60">page returns <span className="text-emerald-300">index, follow</span>.</p>
        </div>
        <CardText icon={Sparkles} title="Hand it to your coding agent" body="Every task ships with evidence, manual steps and a ready-to-paste prompt for Cursor, Claude or Codex." />
      </div>
    </SpotlightCard>
  );
}

function SyncCard() {
  return (
    <SpotlightCard className="h-full">
      <div className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
        <div className="relative flex h-40 items-center justify-between px-2">
          <div className="z-10 flex size-14 items-center justify-center rounded-2xl bg-linear-to-b from-emerald-400 to-emerald-700 text-sm font-bold text-emerald-950 shadow-[0_0_40px_-6px_rgba(52,211,153,0.6)]">SE</div>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true">
            {[40, 120].map((y, i) => (
              <g key={y}>
                <path d={`M50 80 C150 80 150 ${y} 250 ${y}`} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
                <motion.path d={`M50 80 C150 80 150 ${y} 250 ${y}`} fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="8 120"
                  animate={{ strokeDashoffset: [128, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'linear', delay: i * 0.9 }} />
              </g>
            ))}
          </svg>
          <div className="z-10 flex flex-col gap-10">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10"><SiGithub className="size-5 text-white" /></span>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10"><SiGooglesheets className="size-5 text-emerald-400" /></span>
          </div>
        </div>
        <CardText icon={GitBranch} title="Tasks where your team works" body="Send fixes to GitHub issues or a shared Google Sheet. Optional, and set up per property." />
      </div>
    </SpotlightCard>
  );
}

const WEEKS = [34, 41, 39, 52, 58, 61, 72, 80, 86, 97];

function LoopCard() {
  return (
    <SpotlightCard className="h-full">
      <div className="grid items-end gap-8 p-6 sm:p-8 md:grid-cols-[1fr_1.4fr]">
        <CardText icon={Mail} title="Keeps going after the audit"
          body="It re-checks the pages you fixed, compares later Search Console windows, and emails a weekly summary so you stay on top without logging in." />
        <div className="flex h-40 items-end gap-2">
          {WEEKS.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <motion.div className={cn('w-full rounded-t-lg', i >= 6 ? 'bg-linear-to-t from-emerald-600 to-emerald-300 shadow-[0_0_30px_-6px_rgba(52,211,153,0.7)]' : 'bg-white/[0.08]')}
                initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: i * 0.06, type: 'spring', bounce: 0.25 }} />
              <span className="text-[9px] text-white/30">W{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
}

const CARDS: [() => React.JSX.Element, string][] = [
  [SearchConsoleCard, 'md:col-span-4'], [SafetyCard, 'md:col-span-2'], [VitalsCard, 'md:col-span-2'],
  [PromptCard, 'md:col-span-2'], [SyncCard, 'md:col-span-2'], [LoopCard, 'md:col-span-6'],
];

export function FeatureBento() {
  return (
    <section id="product" className="relative bg-[#030706] px-5 py-28 text-white sm:py-36">
      <SectionHeading eyebrow="Product" title="Everything a senior SEO would do," accent="on autopilot"
        body="One agent covers the whole loop: collect evidence, reason about it, fix what it safely can, and turn the rest into tasks." />
      <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}
        className="mx-auto mt-16 grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-6">
        {CARDS.map(([Card, span], i) => (
          <motion.div key={i} variants={reveal} className={span}><Card /></motion.div>
        ))}
      </motion.div>
    </section>
  );
}
