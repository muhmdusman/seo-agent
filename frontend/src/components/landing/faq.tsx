'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FAQ } from '@/lib/landing-content';
import { SectionHeading } from './shared';

// Two-column animated accordion, adapted from Watermelon faq-4.


function Item({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className={cn('rounded-2xl transition-colors', open ? 'bg-white shadow-[0_10px_30px_-18px_rgba(60,35,20,0.4),inset_0_0_0_1px_rgba(5,150,105,0.35)]' : 'bg-white/60 shadow-[inset_0_0_0_1px_rgba(60,35,20,0.1)] hover:bg-white')}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
        <span className="text-[15px] font-medium text-zinc-900">{q}</span>
        <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ type: 'spring', bounce: 0.4 }}
          className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', open ? 'bg-emerald-600 text-white' : 'bg-[#f1e3d5] text-zinc-700')}>
          <Plus className="size-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }} className="overflow-hidden">
            <p className="px-5 pb-5 text-sm leading-relaxed text-zinc-600">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const columns = [FAQ.filter((_, i) => i % 2 === 0), FAQ.filter((_, i) => i % 2 === 1)];
  return (
    <section id="faq" className="relative bg-[#fbf4ec] px-4 py-24 sm:py-32">
      <SectionHeading eyebrow="FAQ" title="Questions, " accent="answered" />
      <div className="mx-auto mt-12 grid max-w-5xl items-start gap-3 md:grid-cols-2">
        {columns.map((column, c) => (
          <div key={c} className="space-y-3">
            {column.map((item, i) => {
              const index = i * 2 + c;
              return <Item key={item.q} {...item} open={open === index} onToggle={() => setOpen(open === index ? null : index)} />;
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
