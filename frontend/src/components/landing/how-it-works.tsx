'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Globe, ListChecks, LogIn, Sparkles, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GoogleMark, SectionHeading } from './shared';

// Sticky scroll story: the copy scrolls, the visual on the left stays pinned and morphs per step.
const STEPS = [
  { icon: LogIn, title: 'Sign in with Google', body: 'One click. We request read-only Search Console access and never change your site without your approval.' },
  { icon: Target, title: 'Tell us about your business', body: 'Four short questions: what you sell, your site, your goal, your competitors. They pre-fill every review and research run.' },
  { icon: Sparkles, title: 'The agent investigates', body: 'It pulls Search Console, samples your pages, checks vitals when needed and reads what your market says on Reddit.' },
  { icon: ListChecks, title: 'Ship the plan', body: 'Work through a short ranked list. Send tasks to GitHub or Sheets, publish the content buyers ask for, and let the agent verify the result.' },
];

function Visual({ step }: { step: number }) {
  const card = 'w-full max-w-sm rounded-3xl bg-[#0c1311] p-6 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_40px_100px_-40px_rgba(16,185,129,0.6)]';
  if (step === 0) return (
    <div className={card}>
      <p className="text-center text-sm text-white/50">Continue to SeOup</p>
      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
        <span className="flex size-10 items-center justify-center rounded-full bg-linear-to-br from-emerald-400 to-teal-600 text-sm font-semibold text-emerald-950">MR</span>
        <div><p className="text-sm text-white">Maya Rahman</p><p className="text-xs text-white/40">maya@calmhabits.app</p></div>
      </div>
      <div className="mt-4 space-y-2 text-xs text-white/55">
        {['View Search Console data', 'Your email and profile'].map(scope => <p key={scope} className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-emerald-400" />{scope}</p>)}
      </div>
      <div className="mt-6 flex items-center justify-center gap-2 rounded-full bg-white py-2.5 text-sm font-medium text-zinc-900"><GoogleMark className="size-4" />Continue with Google</div>
    </div>
  );
  if (step === 1) return (
    <div className={card}>
      <div className="mb-5 grid grid-cols-4 gap-1.5">{[0, 1, 2, 3].map(n => <span key={n} className={cn('h-1 rounded-full', n <= 1 ? 'bg-emerald-400' : 'bg-white/10')} />)}</div>
      <p className="text-lg font-medium text-white">What&apos;s your main goal?</p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-[13px]">
        {['Grow organic traffic', 'More leads', 'Fix technical SEO', 'Understand my market'].map((goal, i) => (
          <span key={goal} className={cn('rounded-xl px-3 py-2.5 ring-1', i === 0 ? 'bg-emerald-400/15 text-emerald-200 ring-emerald-400/40' : 'bg-white/[0.03] text-white/60 ring-white/10')}>{goal}</span>
        ))}
      </div>
    </div>
  );
  if (step === 2) return (
    <div className={card}>
      <p className="flex items-center gap-2 text-sm text-white"><Sparkles className="size-4 text-emerald-300" />Reviewing calmhabits.app</p>
      <ul className="mt-5 space-y-3">
        {['Search Console · 1,842 queries', 'Pages · 12 sampled', 'Core Web Vitals · mobile', 'Reddit · 38 threads'].map((item, i) => (
          <motion.li key={item} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.25 }} className="flex items-center gap-3 text-sm text-white/70">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 + i * 0.25, type: 'spring' }}><CheckCircle2 className="size-4 text-emerald-400" /></motion.span>{item}
          </motion.li>
        ))}
      </ul>
      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-linear-to-r from-teal-400 to-emerald-300" initial={{ width: '10%' }} animate={{ width: '100%' }} transition={{ duration: 1.4 }} /></div>
    </div>
  );
  return (
    <div className={card}>
      <p className="text-sm font-medium text-white">This week · 7 tasks</p>
      <ul className="mt-4 space-y-2">
        {[['critical', 'Remove noindex from /pricing', true], ['high', 'Rewrite title for "crm for agencies"', true], ['quick win', 'Add FAQ from Reddit questions', false]].map(([tag, title, done]) => (
          <li key={title as string} className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.06]">
            <span className={cn('flex size-5 items-center justify-center rounded-md ring-1', done ? 'bg-emerald-400 text-emerald-950 ring-emerald-400' : 'ring-white/20')}>{done && <CheckCircle2 className="size-3.5" />}</span>
            <div className="min-w-0"><p className={cn('truncate text-[13px]', done ? 'text-white/40 line-through' : 'text-white/85')}>{title as string}</p><p className="text-[10px] text-white/35 uppercase">{tag as string}</p></div>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 text-xs text-emerald-300"><Globe className="size-3.5" />/pricing indexed again · verified Nov 28</p>
    </div>
  );
}

export function HowItWorks() {
  const [active, setActive] = useState(0);
  return (
    <section id="how" className="relative bg-[#030706] px-5 py-28 text-white sm:py-36">
      <SectionHeading eyebrow="How it works" title="From sign-in to your first plan in" accent="five minutes" />
      <div className="mx-auto mt-20 grid max-w-6xl gap-10 lg:grid-cols-2 lg:gap-20">
        <div className="relative hidden lg:block">
          <div className="sticky top-32 flex h-[calc(100vh-12rem)] max-h-[560px] items-center justify-center rounded-[32px] bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.16),transparent_65%)] ring-1 ring-white/[0.05]">
            <div aria-hidden="true" className="absolute inset-0 rounded-[32px] bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[20px_20px] mask-[radial-gradient(circle_at_center,black,transparent_75%)]" />
            <AnimatePresence mode="wait">
              <motion.div key={active} className="relative flex w-full justify-center px-8"
                initial={{ opacity: 0, y: 30, scale: 0.96, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -30, scale: 0.96, filter: 'blur(10px)' }} transition={{ type: 'spring', bounce: 0.2, duration: 0.7 }}>
                <Visual step={active} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <ol className="relative">
          <div aria-hidden="true" className="absolute top-2 bottom-2 left-[19px] w-px bg-white/[0.08]">
            <motion.div className="w-full bg-linear-to-b from-emerald-300 to-emerald-600" animate={{ height: `${((active + 1) / STEPS.length) * 100}%` }} transition={{ type: 'spring', bounce: 0.2 }} />
          </div>
          {STEPS.map((step, i) => (
            <motion.li key={step.title} onViewportEnter={() => setActive(i)} viewport={{ amount: 0.6, margin: '-20% 0px -20% 0px' }}
              className="relative flex gap-6 pb-16 last:pb-0 lg:min-h-[52vh]">
              <span className={cn('relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full transition-all duration-500',
                active >= i ? 'bg-emerald-400 text-emerald-950 shadow-[0_0_30px_rgba(52,211,153,0.6)]' : 'bg-[#0c1311] text-white/40 ring-1 ring-white/10')}>
                <step.icon className="size-4" />
              </span>
              <div className={cn('pt-1 transition-opacity duration-500', active === i ? 'opacity-100' : 'opacity-40')}>
                <p className="font-mono text-xs text-emerald-300">Step 0{i + 1}</p>
                <h3 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">{step.title}</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-white/55">{step.body}</p>
                <div className="mt-8 flex justify-center lg:hidden"><Visual step={i} /></div>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
