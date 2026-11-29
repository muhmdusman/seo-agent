'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { FAQ } from '@/lib/landing-content';
import { cn } from '@/lib/utils';
import { PrimaryButton, SectionHeading } from './shared';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative bg-[#030706] px-5 py-28 text-white sm:py-36">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading align="left" eyebrow="FAQ" title="Questions," accent="answered"
            body="Still unsure? Start free; it takes five minutes and nothing changes on your site." />
          <PrimaryButton className="mt-8">Try it free</PrimaryButton>
        </div>
        <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left">
                  <span className={cn('text-lg transition-colors', isOpen ? 'text-white' : 'text-white/70 group-hover:text-white')}>{item.q}</span>
                  <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ type: 'spring', bounce: 0.4 }}
                    className={cn('flex size-8 shrink-0 items-center justify-center rounded-full transition-colors', isOpen ? 'bg-emerald-400 text-emerald-950' : 'bg-white/[0.06] text-white/70')}>
                    <Plus className="size-4" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0, filter: 'blur(4px)' }} animate={{ height: 'auto', opacity: 1, filter: 'blur(0px)' }}
                      exit={{ height: 0, opacity: 0, filter: 'blur(4px)' }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <p className="max-w-2xl pb-6 leading-relaxed text-white/55">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
