'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { PLANS } from '@/lib/plans';
import { cn } from '@/lib/utils';
import { SectionHeading, signIn } from './shared';

// Adapted from Watermelon's changeable-pricing-section: spring billing toggle, animated price swap and a
// shared-layout highlight that follows the plan you hover or pick.
export function Pricing() {
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [focus, setFocus] = useState<string>('pro');

  return (
    <section id="pricing" className="relative bg-[#fbf4ec] px-4 py-24 sm:py-32">
      <SectionHeading eyebrow="Pricing" title="Start free. Upgrade when it" accent="pays for itself"
        body="Every account starts on Starter today. Paid plans are in early access; join now and you keep the early price." />

      <div className="mt-10 flex justify-center">
        <div className="relative z-0 flex items-center rounded-full bg-[#efe0d1] p-1 shadow-[inset_0_1px_2px_rgba(60,35,20,0.12)]">
          <motion.div className="absolute top-1 bottom-1 -z-10 w-[calc(50%-4px)] rounded-full bg-white shadow-sm" style={{ left: 4 }}
            animate={{ x: cycle === 'monthly' ? 0 : '100%' }} transition={{ type: 'spring', bounce: 0.4, duration: 0.7 }} />
          {(['monthly', 'yearly'] as const).map(value => (
            <button key={value} type="button" aria-pressed={cycle === value} onClick={() => setCycle(value)}
              className={cn('w-32 rounded-full py-2 text-xs font-semibold tracking-widest uppercase transition-colors', cycle === value ? 'text-zinc-900' : 'text-zinc-500')}>
              {value}{value === 'yearly' && <span className="ml-1.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] text-emerald-800">-20%</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-6xl gap-4 lg:grid-cols-3" onMouseLeave={() => setFocus('pro')}>
        {PLANS.map(plan => {
          const price = cycle === 'monthly' ? plan.monthly : plan.yearly;
          const highlighted = focus === plan.id;
          return (
            <div key={plan.id} onMouseEnter={() => setFocus(plan.id)} onFocus={() => setFocus(plan.id)}
              className={cn('relative flex flex-col rounded-[26px] p-1.5 transition-colors', plan.id === 'pro' ? 'bg-zinc-950' : 'bg-[#f3e6d8]')}>
              {highlighted && <motion.div layoutId="pricing-glow" className="absolute -inset-px -z-0 rounded-[27px] ring-2 ring-emerald-500/70 shadow-[0_30px_80px_-30px_rgba(5,150,105,0.6)]" transition={{ type: 'spring', bounce: 0.25, duration: 0.6 }} />}
              <div className={cn('relative flex flex-1 flex-col rounded-[20px] p-6', plan.id === 'pro' ? 'bg-linear-to-b from-zinc-900 to-zinc-950 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'bg-white text-zinc-900 shadow-[inset_0_0_0_1px_rgba(60,35,20,0.08)]')}>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  {plan.badge && <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-medium text-white">{plan.badge}</span>}
                </div>
                <p className={cn('mt-1 text-sm', plan.id === 'pro' ? 'text-white/60' : 'text-zinc-500')}>{plan.tagline}</p>
                <div className="mt-6 flex items-end gap-2">
                  <span className="relative inline-flex h-[3.25rem] overflow-hidden text-5xl leading-[1.05] font-light tracking-tight">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={price} initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}>
                        ${price}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className={cn('mb-1.5 text-sm', plan.id === 'pro' ? 'text-white/50' : 'text-zinc-500')}>{price ? `/ month${cycle === 'yearly' ? ', billed yearly' : ''}` : 'forever'}</span>
                </div>
                <button type="button" onClick={signIn}
                  className={cn('mt-6 min-h-11 rounded-full text-sm font-medium transition active:scale-[0.98]',
                    plan.id === 'pro' ? 'bg-emerald-500 text-white hover:bg-emerald-400' : 'bg-zinc-950 text-white hover:bg-zinc-800')}>
                  {plan.cta}
                </button>
                {!plan.available && <p className={cn('mt-2 text-center text-[11px]', plan.id === 'pro' ? 'text-white/45' : 'text-zinc-500')}>Starts on Starter. No card needed.</p>}
                <ul className="mt-6 space-y-3 border-t border-current/10 pt-6 text-sm">
                  {plan.features.map(feature => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span className={cn('mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full', plan.id === 'pro' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700')}><Check className="size-3" strokeWidth={3} /></span>
                      <span className={plan.id === 'pro' ? 'text-white/80' : 'text-zinc-700'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-8 text-center text-xs text-zinc-500">Prices in USD. Cancel any time. AI model usage is included.</p>
    </section>
  );
}
