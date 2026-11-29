'use client';

import { useEffect, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform } from 'motion/react';
import { ClipboardList, LogIn, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cardSurface, reveal, SectionHeading, stagger } from './shared';

const STEPS = [
  { icon: LogIn, title: 'Sign in with Google', body: 'One click. Read-only access to Search Console; we never change your site without approval.' },
  { icon: ClipboardList, title: 'Answer four questions', body: 'Business, website, goal and competitors. They pre-fill every review and research run.' },
  { icon: Rocket, title: 'Ship the plan', body: 'Work through ranked tasks, send them to GitHub or Sheets, and publish content buyers ask for.' },
];

// Product facts rather than vanity metrics (adapted from Watermelon stats-4's counter cards).
const FACTS = [
  { value: 9, suffix: '', label: 'stage SEO framework', body: 'from technical foundation to AI search visibility' },
  { value: 60, suffix: '', label: 'sources per deep research run', body: 'Reddit threads, reviews and forums' },
  { value: 5, suffix: ' min', label: 'to your first plan', body: 'from sign-in to ranked tasks' },
  { value: 0, suffix: '', label: 'changes without approval', body: 'code and content fixes become tasks' },
];

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const value = useMotionValue(0);
  const rounded = useTransform(value, v => `${Math.round(v)}${suffix}`);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(value, to, { duration: 1.4, ease: 'easeOut' });
    return () => controls.stop();
  }, [inView, to, value]);
  return <motion.span ref={ref}>{rounded}</motion.span>;
}

export function HowItWorks() {
  return (
    <section id="how" className="relative bg-[#fbf4ec] px-4 py-24 sm:py-32">
      <SectionHeading eyebrow="How it works" title="From sign-in to your first plan in" accent="five minutes" />
      <motion.ol variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}
        className="relative mx-auto mt-16 grid max-w-6xl gap-4 md:grid-cols-3">
        <div aria-hidden="true" className="absolute top-12 right-[16%] left-[16%] hidden h-px overflow-hidden md:block">
          <div className="absolute inset-0 bg-[#e5d2bf]" />
          <motion.div className="absolute inset-y-0 left-0 bg-linear-to-r from-emerald-500 to-emerald-700"
            initial={{ width: '0%' }} whileInView={{ width: '100%' }} viewport={{ once: true }} transition={{ duration: 1.6, delay: 0.4, ease: 'easeInOut' }} />
        </div>
        {STEPS.map((step, i) => (
          <motion.li key={step.title} variants={reveal} className={cn(cardSurface, 'relative p-6 pt-5')}>
            <div className="flex items-center gap-3">
              <span className="relative z-10 flex size-14 items-center justify-center rounded-2xl bg-linear-to-b from-emerald-500 to-emerald-700 text-white shadow-[0_10px_24px_-10px_rgba(4,120,87,0.7),inset_0_1px_0_rgba(255,255,255,0.35)]">
                <step.icon className="size-6" />
              </span>
              <span className="font-serif text-4xl text-[#d9c2ad] italic">0{i + 1}</span>
            </div>
            <h3 className="mt-5 text-lg font-semibold text-zinc-950">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600">{step.body}</p>
          </motion.li>
        ))}
      </motion.ol>

      <div className="mx-auto mt-6 grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
        {FACTS.map(fact => (
          <div key={fact.label} className="rounded-2xl bg-white/60 p-5 shadow-[inset_0_0_0_1px_rgba(60,35,20,0.1)]">
            <p className="text-4xl font-light tracking-tight text-zinc-950 sm:text-5xl"><Counter to={fact.value} suffix={fact.suffix} /></p>
            <p className="mt-2 text-sm font-medium text-zinc-800">{fact.label}</p>
            <p className="text-xs text-zinc-500">{fact.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
