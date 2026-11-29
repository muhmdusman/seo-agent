'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { PLANS } from '@/lib/plans';
import { cn } from '@/lib/utils';
import { SectionHeading, SpotlightCard, signIn } from './shared';

export function Pricing() {
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('yearly');
  return (
    <section id="pricing" className="relative isolate overflow-hidden bg-[#030706] px-5 py-28 text-white sm:py-36">
      <div aria-hidden="true" className="absolute top-1/3 left-1/2 -z-10 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[140px]" />
      <SectionHeading eyebrow="Pricing" title="Start free. Upgrade when it" accent="pays for itself"
        body="Every account starts on Starter today. Paid plans are in early access; join now and keep the early price." />

      <div className="mt-12 flex justify-center">
        <div className="relative z-0 flex items-center rounded-full bg-white/[0.04] p-1 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <motion.div className="absolute top-1 bottom-1 -z-10 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.25)]" style={{ left: 4 }}
            animate={{ x: cycle === 'monthly' ? 0 : '100%' }} transition={{ type: 'spring', bounce: 0.35, duration: 0.6 }} />
          {(['monthly', 'yearly'] as const).map(value => (
            <button key={value} type="button" aria-pressed={cycle === value} onClick={() => setCycle(value)}
              className={cn('flex w-36 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium capitalize transition-colors', cycle === value ? 'text-zinc-950' : 'text-white/55')}>
              {value}{value === 'yearly' && <span className={cn('rounded-full px-1.5 py-0.5 text-[10px]', cycle === value ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-400/15 text-emerald-300')}>-20%</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-14 grid max-w-6xl items-stretch gap-5 lg:grid-cols-3">
        {PLANS.map(plan => {
          const price = cycle === 'monthly' ? plan.monthly : plan.yearly;
          const featured = plan.id === 'pro';
          const body = (
            <div className="flex h-full flex-col p-7">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">{plan.name}</h3>
                {plan.badge && <span className="rounded-full bg-linear-to-r from-emerald-300 to-teal-300 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-950">{plan.badge}</span>}
              </div>
              <p className="mt-1.5 text-sm text-white/50">{plan.tagline}</p>
              <div className="mt-8 flex items-end gap-2">
                <span className="relative inline-flex h-[3.5rem] overflow-hidden text-[3.4rem] leading-none font-medium tracking-tight">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={price} initial={{ y: '100%', opacity: 0, filter: 'blur(6px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} exit={{ y: '-100%', opacity: 0, filter: 'blur(6px)' }}
                      transition={{ type: 'spring', bounce: 0.3, duration: 0.55 }}>${price}</motion.span>
                  </AnimatePresence>
                </span>
                <span className="mb-1.5 text-sm text-white/40">{price ? `/ mo${cycle === 'yearly' ? ', billed yearly' : ''}` : 'forever'}</span>
              </div>
              <button type="button" onClick={signIn}
                className={cn('mt-8 min-h-11 rounded-full text-sm font-semibold transition active:scale-[0.98]',
                  featured ? 'bg-linear-to-b from-emerald-300 to-emerald-500 text-emerald-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_10px_30px_-8px_rgba(52,211,153,0.7)] hover:brightness-110'
                    : 'bg-white/[0.06] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] hover:bg-white/[0.1]')}>
                {plan.cta}
              </button>
              {!plan.available && <p className="mt-2.5 text-center text-[11px] text-white/35">Starts on Starter. No card needed.</p>}
              <ul className="mt-8 space-y-3.5 border-t border-white/[0.07] pt-7 text-sm">
                {plan.features.map(feature => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className={cn('mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full', featured ? 'bg-emerald-400 text-emerald-950' : 'bg-white/10 text-white/80')}><Check className="size-2.5" strokeWidth={4} /></span>
                    <span className="text-white/70">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
          return featured ? (
            <div key={plan.id} className="border-beam relative rounded-3xl bg-linear-to-b from-emerald-400/30 via-white/10 to-white/[0.03] p-px lg:-my-4">
              <div className="h-full rounded-[23px] bg-[radial-gradient(120%_60%_at_50%_0%,rgba(16,185,129,0.25),#08100e_60%)] shadow-[0_40px_120px_-30px_rgba(16,185,129,0.55)] lg:py-4">{body}</div>
            </div>
          ) : (
            <SpotlightCard key={plan.id}>{body}</SpotlightCard>
          );
        })}
      </div>
      <p className="mt-10 text-center text-xs text-white/35">Prices in USD. Cancel any time. AI model usage included.</p>
    </section>
  );
}
