'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from 'motion/react';
import {
  BarChart3, Bell, CheckCircle2, GitPullRequest, LayoutGrid, MessagesSquare, Plug, Search, Sparkles, TrendingUp,
} from 'lucide-react';
import { SiGithub, SiReddit } from 'react-icons/si';
import { GhostButton, PrimaryButton } from './shared';

const shell: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 26, filter: 'blur(12px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', bounce: 0.3, duration: 1.6 } },
};

const WORDS = ['ranked fixes', 'content ideas', 'Reddit insights', 'quick wins'];

function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* aurora */}
      <div className="absolute -top-[30%] left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 opacity-70 blur-[90px] [animation:aurora-drift_18s_ease-in-out_infinite]
        [background:radial-gradient(40%_50%_at_30%_40%,rgba(16,185,129,0.55),transparent_70%),radial-gradient(35%_45%_at_70%_35%,rgba(20,184,166,0.4),transparent_70%),radial-gradient(30%_40%_at_55%_60%,rgba(251,191,36,0.18),transparent_70%)]" />
      {/* spotlight cone from the top */}
      <div className="absolute top-0 left-1/2 h-[70vh] w-[60rem] -translate-x-1/2 [background:conic-gradient(from_180deg_at_50%_0%,transparent_160deg,rgba(167,243,208,0.18)_180deg,transparent_200deg)] blur-xl" />
      {/* perspective grid floor */}
      <div className="absolute inset-x-0 top-[42%] h-[70%] [perspective:900px]">
        <div className="absolute inset-0 origin-top [transform:rotateX(62deg)] bg-[linear-gradient(to_right,rgba(110,231,183,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(110,231,183,0.14)_1px,transparent_1px)] bg-size-[56px_56px] mask-[linear-gradient(to_bottom,black_0%,transparent_65%)]" />
      </div>
      {/* stars */}
      <div className="absolute inset-0 bg-[radial-gradient(1px_1px_at_20%_30%,rgba(255,255,255,0.5),transparent),radial-gradient(1px_1px_at_80%_20%,rgba(255,255,255,0.4),transparent),radial-gradient(1px_1px_at_60%_70%,rgba(255,255,255,0.3),transparent),radial-gradient(1px_1px_at_35%_80%,rgba(255,255,255,0.35),transparent),radial-gradient(1px_1px_at_90%_60%,rgba(255,255,255,0.3),transparent)]" />
    </div>
  );
}

function RotatingWords() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI(v => (v + 1) % WORDS.length), 2400);
    return () => window.clearInterval(id);
  }, [reduce]);
  return (
    <span className="relative inline-grid">
      <span className="invisible col-start-1 row-start-1 font-serif italic">Reddit insights</span>
      <AnimatePresence mode="popLayout">
        <motion.span key={WORDS[i]} className="shimmer-text col-start-1 row-start-1 justify-self-center pr-[0.08em] font-serif font-normal tracking-normal italic"
          initial={{ opacity: 0, y: '0.5em', rotateX: -60, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: '-0.5em', rotateX: 60, filter: 'blur(10px)' }} transition={{ type: 'spring', bounce: 0.25, duration: 0.9 }}>
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const KPIS = [
  { label: 'Clicks', value: '12.4k', delta: '+18%' },
  { label: 'Impressions', value: '386k', delta: '+24%' },
  { label: 'Avg. position', value: '8.1', delta: '-2.3' },
  { label: 'Open tasks', value: '7', delta: '3 quick wins' },
];

const TASKS = [
  { tag: 'critical', tone: 'bg-rose-400/15 text-rose-300 ring-rose-400/30', title: 'Remove noindex from /pricing', meta: 'Excluded by noindex · 0 impressions' },
  { tag: 'high', tone: 'bg-amber-400/15 text-amber-200 ring-amber-300/30', title: 'Rewrite title for "crm for agencies"', meta: '1,240 impressions · 0.8% CTR · pos 6.2' },
  { tag: 'quick win', tone: 'bg-emerald-400/15 text-emerald-200 ring-emerald-300/30', title: 'Answer 6 buyer questions from Reddit', meta: 'r/agency · r/smallbusiness' },
];

const CHART = 'M0 120 C40 112 60 118 90 104 S150 96 180 88 S240 92 270 72 S330 66 360 52 S420 40 450 34 S520 18 560 12';

function AppMock() {
  return (
    <div className="grid grid-cols-[180px_1fr] text-left max-md:grid-cols-1">
      <aside className="border-r border-white/[0.06] p-3 max-md:hidden">
        <div className="mb-4 flex items-center gap-2 px-2 pt-1 text-xs text-white/40"><span className="size-5 rounded-md bg-linear-to-br from-emerald-400 to-teal-600" />Calm Habits</div>
        {[[LayoutGrid, 'SEO workspace', true], [MessagesSquare, 'Market research', false], [Plug, 'Integrations', false], [Bell, 'Weekly email', false]].map(([Icon, label, on]) => {
          const I = Icon as typeof LayoutGrid;
          return (
            <div key={label as string} className={`mb-0.5 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] ${on ? 'bg-white/[0.06] text-white' : 'text-white/45'}`}>
              <I className="size-3.5" />{label as string}
            </div>
          );
        })}
      </aside>
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-white/40">sc-domain:calmhabits.app</p>
            <p className="text-sm font-medium text-white">Weekly review · Nov 24</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] text-emerald-300 ring-1 ring-emerald-400/25">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />Agent finished in 94s
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {KPIS.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 + i * 0.08 }}
              className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.06]">
              <p className="text-[10px] text-white/40">{kpi.label}</p>
              <p className="mt-1 text-lg font-medium tracking-tight text-white">{kpi.value}</p>
              <p className="text-[10px] text-emerald-300">{kpi.delta}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.06]">
            <p className="flex items-center gap-1.5 text-[11px] text-white/45"><TrendingUp className="size-3.5 text-emerald-300" />Organic clicks, 90 days</p>
            <svg viewBox="0 0 560 130" className="mt-2 h-32 w-full" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="hero-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#34d399" stopOpacity="0.35" /><stop offset="100%" stopColor="#34d399" stopOpacity="0" /></linearGradient>
                <linearGradient id="hero-line" x1="0" x2="1"><stop offset="0%" stopColor="#14b8a6" /><stop offset="70%" stopColor="#34d399" /><stop offset="100%" stopColor="#fde68a" /></linearGradient>
              </defs>
              {[30, 65, 100].map(y => <line key={y} x1="0" x2="560" y1={y} y2={y} stroke="rgba(255,255,255,0.05)" />)}
              <motion.path d={`${CHART} L560 130 L0 130Z`} fill="url(#hero-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2, duration: 1 }} />
              <motion.path d={CHART} fill="none" stroke="url(#hero-line)" strokeWidth="2.5" strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.5, duration: 2, ease: 'easeInOut' }} />
              <motion.circle cx="560" cy="12" r="4" fill="#fde68a" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 3.4 }} />
            </svg>
          </div>
          <ul className="space-y-2">
            {TASKS.map((task, i) => (
              <motion.li key={task.title} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.8 + i * 0.15, type: 'spring', bounce: 0.3 }}
                className="rounded-xl bg-white/[0.03] p-2.5 ring-1 ring-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase ring-1 ${task.tone}`}>{task.tag}</span>
                  <span className="truncate text-[12px] text-white/90">{task.title}</span>
                </div>
                <p className="mt-1 truncate text-[10px] text-white/40">{task.meta}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function FloatingChip({ className, delay, children }: { className: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay, type: 'spring', bounce: 0.4 }}
      className={`absolute z-20 hidden lg:block ${className}`}>
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay }}
        className="flex items-center gap-3 rounded-2xl bg-[#0d1513]/85 px-3.5 py-2.5 text-left shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_20px_50px_-15px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        {children}
      </motion.div>
    </motion.div>
  );
}

function ProductStage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const rotateX = useTransform(smooth, [0, 1], [24, 0]);
  const scale = useTransform(smooth, [0, 1], [0.9, 1]);
  const y = useTransform(smooth, [0, 1], [40, 0]);
  return (
    <div ref={ref} className="relative mx-auto mt-20 w-full max-w-6xl [perspective:1600px] sm:mt-24">
      <div aria-hidden="true" className="absolute -inset-x-20 -top-10 bottom-0 rounded-[50%] bg-emerald-500/25 blur-[100px]" />
      <FloatingChip className="-top-6 -left-10" delay={2.4}>
        <span className="flex size-9 items-center justify-center rounded-xl bg-[#ff4500]/15"><SiReddit className="size-4 text-[#ff5722]" /></span>
        <div><p className="text-[12px] font-medium text-white">14 complaints about pricing</p><p className="text-[10px] text-white/45">from 38 Reddit threads</p></div>
      </FloatingChip>
      <FloatingChip className="top-1/3 -right-14" delay={2.8}>
        <span className="flex size-9 items-center justify-center rounded-xl bg-white/10"><SiGithub className="size-4 text-white" /></span>
        <div><p className="text-[12px] font-medium text-white">Issue #42 opened</p><p className="text-[10px] text-white/45">Fix canonical on /blog/*</p></div>
        <GitPullRequest className="size-4 text-emerald-300" />
      </FloatingChip>
      <FloatingChip className="-bottom-8 left-[12%]" delay={3.2}>
        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-400/15"><CheckCircle2 className="size-4 text-emerald-300" /></span>
        <div><p className="text-[12px] font-medium text-white">Fix verified</p><p className="text-[10px] text-white/45">/pricing indexed again</p></div>
      </FloatingChip>
      <motion.div style={{ rotateX, scale, y }} initial={{ opacity: 0, filter: 'blur(14px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ delay: 0.9, duration: 1.2 }} className="border-beam relative rounded-[24px] bg-linear-to-b from-white/[0.14] to-white/[0.02] p-px">
        <div className="overflow-hidden rounded-[23px] bg-[#070c0b]/95 shadow-[0_50px_140px_-30px_rgba(16,185,129,0.5)] backdrop-blur-xl">
          <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
            <span className="size-2.5 rounded-full bg-[#ff5f57]/80" /><span className="size-2.5 rounded-full bg-[#febc2e]/80" /><span className="size-2.5 rounded-full bg-[#28c840]/80" />
            <div className="mx-auto flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-1 text-[11px] text-white/45 ring-1 ring-white/[0.06]">
              <Search className="size-3" />seoup.app/dashboard
            </div>
            <Sparkles className="size-3.5 text-emerald-300" />
          </div>
          <AppMock />
        </div>
      </motion.div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="noise relative isolate overflow-hidden bg-[#030706] text-white">
      <Backdrop />
      <motion.div variants={shell} initial="hidden" animate="visible"
        className="relative z-10 mx-auto flex max-w-[80rem] flex-col items-center px-5 pt-36 pb-28 text-center sm:px-10 sm:pt-44">
        <motion.a variants={rise} href="#research"
          className="group relative inline-flex items-center gap-2 rounded-full bg-white/[0.04] py-1 pr-3.5 pl-1 text-[13px] text-white/75 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] backdrop-blur-md transition hover:bg-white/[0.08]">
          <span className="rounded-full bg-linear-to-r from-emerald-400 to-teal-400 px-2 py-0.5 text-[11px] font-semibold text-emerald-950">New</span>
          Reddit market research is live
          <span className="text-white/40 transition-transform group-hover:translate-x-0.5">→</span>
        </motion.a>

        <motion.h1 variants={rise}
          className="mt-8 max-w-6xl bg-linear-to-b from-white via-white to-white/50 bg-clip-text text-[clamp(2.9rem,7.4vw,6.8rem)] leading-[0.95] font-medium tracking-[-0.045em] text-balance text-transparent [perspective:600px]">
          The AI SEO agent that ships <RotatingWords /> every week
        </motion.h1>

        <motion.p variants={rise} className="mt-8 max-w-2xl text-lg leading-relaxed text-pretty text-white/55 sm:text-xl">
          SeOup reads your Search Console data, audits your pages and listens to what buyers say on Reddit. Then it hands you a short, evidence-backed plan of what to fix and what to publish.
        </motion.p>

        <motion.div variants={rise} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton google>Start free with Google</PrimaryButton>
          <GhostButton href="#agent">Watch the agent work</GhostButton>
        </motion.div>

        <motion.div variants={rise} className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-white/45">
          <span className="flex items-center gap-1.5"><Sparkles className="size-3.5 text-amber-300" />Free while in early access</span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" />
          <span className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-emerald-400" />Read-only Search Console</span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" />
          <span className="flex items-center gap-1.5"><BarChart3 className="size-3.5 text-emerald-400" />First plan in 5 minutes</span>
        </motion.div>

        <ProductStage />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-[#030706]" />
    </section>
  );
}
