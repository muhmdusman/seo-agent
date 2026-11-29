'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { CheckCircle2, MessagesSquare, ShieldCheck, TrendingUp } from 'lucide-react';
import { PrimaryButton } from './shared';

// Adapted from Watermelon hero-16: staggered blur-in shell, pill badge, light-weight display type and
// glass CTAs. The photographic light burst is rebuilt in CSS so nothing is hotlinked.
const shell: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.16, delayChildren: 0.25 } } };
const content: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(10px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', bounce: 0.4, duration: 1.8 } },
};

const ROTATING = ['SEO fixes', 'content ideas', 'Reddit insights', 'ranked tasks'];

const TASKS = [
  { priority: 'critical', tone: 'bg-red-500/15 text-red-300 ring-red-400/30', title: 'Remove noindex from /pricing', evidence: 'Search Console: excluded by noindex · 0 impressions in 28 days' },
  { priority: 'high', tone: 'bg-amber-500/15 text-amber-200 ring-amber-400/30', title: 'Rewrite title for "crm for agencies"', evidence: '1,240 impressions · 0.8% CTR at position 6.2' },
  { priority: 'quick-win', tone: 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30', title: 'Answer 6 buyer questions from Reddit', evidence: 'Market research · r/agency, r/smallbusiness' },
];

function LightBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* rays fanning up from below the fold */}
      <motion.div initial={{ opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0.2, duration: 2.4 }}
        className="absolute -bottom-[38%] left-1/2 h-[120%] w-[180%] -translate-x-1/2 opacity-80 [background:conic-gradient(from_180deg_at_50%_100%,transparent_0deg,rgba(16,185,129,0.0)_40deg,rgba(52,211,153,0.35)_62deg,transparent_72deg,rgba(251,191,36,0.28)_84deg,rgba(255,237,213,0.55)_90deg,rgba(251,191,36,0.28)_96deg,transparent_108deg,rgba(45,212,191,0.32)_118deg,transparent_140deg,transparent_360deg)] mask-[radial-gradient(ellipse_55%_70%_at_50%_100%,black_20%,transparent_75%)] blur-[2px]" />
      <motion.div animate={{ opacity: [0.55, 0.85, 0.55] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-[30%] left-1/2 h-[70%] w-[80%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(255,237,213,0.9)_0%,rgba(251,146,60,0.35)_22%,rgba(16,185,129,0.25)_45%,transparent_70%)] blur-2xl" />
      <div className="absolute -top-40 -left-40 size-[38rem] rounded-full bg-emerald-500/20 blur-[120px]" />
      <div className="absolute -top-20 right-[-10rem] size-[32rem] rounded-full bg-teal-400/10 blur-[120px]" />
      {/* subtle grain + grid for depth */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[64px_64px] mask-[radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent_80%)]" />
    </div>
  );
}

function RotatingWord() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIndex(i => (i + 1) % ROTATING.length), 2600);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="relative inline-grid align-baseline">
      {/* reserves the width of the longest word so the line never jumps */}
      <span className="invisible col-start-1 row-start-1 font-serif italic">{ROTATING.reduce((a, b) => (a.length > b.length ? a : b))}</span>
      <AnimatePresence mode="popLayout">
        <motion.span key={ROTATING[index]}
          initial={{ opacity: 0, y: '0.4em', filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: '-0.4em', filter: 'blur(8px)' }}
          transition={{ type: 'spring', bounce: 0.3, duration: 0.8 }}
          className="col-start-1 row-start-1 justify-self-center bg-linear-to-r from-emerald-200 via-amber-100 to-emerald-300 bg-clip-text font-serif font-normal text-transparent italic">
          {ROTATING[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function ProductPreview() {
  return (
    <motion.div initial={{ opacity: 0, y: 60, rotateX: 18, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
      transition={{ type: 'spring', bounce: 0.25, duration: 2, delay: 1 }} style={{ transformPerspective: 1400 }}
      className="relative mx-auto w-full max-w-5xl">
      <div className="absolute -inset-px rounded-[22px] bg-linear-to-b from-white/25 via-white/5 to-transparent" />
      <div className="relative overflow-hidden rounded-[22px] bg-[#0c1412]/85 shadow-[0_40px_120px_-30px_rgba(16,185,129,0.45),inset_0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="size-2.5 rounded-full bg-white/20" /><span className="size-2.5 rounded-full bg-white/20" /><span className="size-2.5 rounded-full bg-white/20" />
          <div className="mx-auto flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[11px] text-white/50 ring-1 ring-white/10">
            <ShieldCheck className="size-3 text-emerald-400" />app.seoup.agent / dashboard
          </div>
        </div>
        <div className="grid gap-4 p-4 text-left sm:p-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-white">This week&apos;s plan</p>
              <span className="text-[11px] text-white/40">sc-domain:example.com</span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {TASKS.map((task, i) => (
                <motion.li key={task.title} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.6 + i * 0.25, type: 'spring', bounce: 0.3 }}
                  className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${task.tone}`}>{task.priority}</span>
                    <span className="truncate text-sm text-white/90">{task.title}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-white/45">{task.evidence}</p>
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="hidden gap-4 sm:grid">
            <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
              <p className="flex items-center gap-1.5 text-xs text-white/50"><TrendingUp className="size-3.5 text-emerald-400" />Clicks, last 28 days</p>
              <svg viewBox="0 0 200 60" className="mt-2 h-16 w-full" aria-hidden="true">
                <defs><linearGradient id="hero-spark" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="rgb(52,211,153)" stopOpacity="0.45" /><stop offset="100%" stopColor="rgb(52,211,153)" stopOpacity="0" /></linearGradient></defs>
                <motion.path d="M0 50 L20 46 L40 48 L60 40 L80 42 L100 33 L120 35 L140 24 L160 26 L180 14 L200 10" fill="none" stroke="rgb(52,211,153)" strokeWidth="2"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, delay: 1.8, ease: 'easeOut' }} />
                <path d="M0 50 L20 46 L40 48 L60 40 L80 42 L100 33 L120 35 L140 24 L160 26 L180 14 L200 10 L200 60 L0 60Z" fill="url(#hero-spark)" />
              </svg>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
              <p className="flex items-center gap-1.5 text-xs text-white/50"><MessagesSquare className="size-3.5 text-amber-300" />What Reddit complains about</p>
              {[['too many notifications', 92], ['pricing per seat', 64], ['no offline mode', 41]].map(([term, width], i) => (
                <div key={term as string} className="mt-2 text-[11px] text-white/70">
                  <div className="flex justify-between"><span>{term}</span></div>
                  <div className="mt-1 h-1 rounded-full bg-white/10">
                    <motion.div className="h-1 rounded-full bg-linear-to-r from-amber-300 to-emerald-400" initial={{ width: 0 }} animate={{ width: `${width}%` }} transition={{ delay: 2 + i * 0.15, duration: 1, ease: 'easeOut' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-[#050b09] text-white antialiased">
      <LightBurst />
      <motion.div variants={shell} initial="hidden" animate="visible"
        className="relative z-10 mx-auto flex w-full max-w-[78rem] flex-col items-center px-6 pt-36 pb-20 text-center sm:px-10 sm:pt-40 lg:px-12">
        <motion.a variants={content} href="#research"
          className="group inline-flex min-h-8 items-center gap-2 rounded-full bg-white/10 pr-4 pl-1.5 text-sm font-light text-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] backdrop-blur-md transition hover:bg-white/15">
          <span className="rounded-full bg-emerald-500/90 px-2 py-0.5 text-[11px] font-medium text-white">New</span>
          Market research from Reddit is live
          <span className="text-white/50 transition-transform group-hover:translate-x-0.5">→</span>
        </motion.a>

        <motion.h1 variants={content}
          className="mt-7 max-w-5xl text-[clamp(2.6rem,6vw,5.6rem)] leading-[1] font-light tracking-[-0.02em] text-balance text-white/95">
          Your AI SEO agent that ships <RotatingWord /> every week
        </motion.h1>

        <motion.p variants={content} className="mt-7 max-w-xl text-base leading-7 font-light text-pretty text-white/70 sm:text-lg">
          SeOup reads your Search Console data and pages, listens to what buyers say on Reddit, and hands you a short, evidence-backed list of what to fix and what to publish next.
        </motion.p>

        <motion.div variants={content} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton google>Start free with Google</PrimaryButton>
          <a href="#how"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-6 text-[15px] font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15),0_16px_40px_rgba(15,23,42,0.18)] backdrop-blur-sm transition-[background-color,transform] duration-200 ease-out hover:bg-white/15 active:scale-[0.97]">
            See how it works
          </a>
        </motion.div>

        <motion.ul variants={content} className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/55">
          {['Free to start, no card', 'Read-only Search Console access', 'Set up in under 5 minutes'].map(item => (
            <li key={item} className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-emerald-400" />{item}</li>
          ))}
        </motion.ul>

        <div className="mt-16 w-full sm:mt-20"><ProductPreview /></div>
      </motion.div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-[#fbf4ec]" />
    </section>
  );
}
