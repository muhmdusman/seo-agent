'use client';

import { motion } from 'motion/react';
import { Check, Minus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SectionHeading } from './shared';

type Mark = 'yes' | 'no' | 'partial';
const ROWS: { label: string; values: [Mark, Mark, Mark] }[] = [
  { label: 'Reads your real Search Console data', values: ['yes', 'partial', 'yes'] },
  { label: 'Short ranked list instead of hundreds of warnings', values: ['yes', 'no', 'yes'] },
  { label: 'Evidence behind every recommendation', values: ['partial', 'partial', 'yes'] },
  { label: 'Reddit and web market research', values: ['partial', 'no', 'yes'] },
  { label: 'Prompts your coding agent can run', values: ['no', 'no', 'yes'] },
  { label: 'Verifies whether fixes worked', values: ['partial', 'no', 'yes'] },
  { label: 'Works every week without a meeting', values: ['no', 'yes', 'yes'] },
];
const COLUMNS = ['SEO agency', 'Audit tools', 'SeOup'];

function Cell({ mark, highlight }: { mark: Mark; highlight: boolean }) {
  const icon = mark === 'yes' ? <Check className="size-4" strokeWidth={3} /> : mark === 'no' ? <X className="size-4" /> : <Minus className="size-4" />;
  return (
    <span className={cn('mx-auto flex size-7 items-center justify-center rounded-full',
      mark === 'yes' ? (highlight ? 'bg-emerald-400 text-emerald-950 shadow-[0_0_20px_rgba(52,211,153,0.6)]' : 'bg-white/10 text-white/80')
        : mark === 'no' ? 'text-white/25' : 'text-white/45')}>
      <span className="sr-only">{mark === 'yes' ? 'Yes' : mark === 'no' ? 'No' : 'Partly'}</span>{icon}
    </span>
  );
}

export function Comparison() {
  return (
    <section className="relative bg-[#030706] px-5 py-28 text-white sm:py-36">
      <SectionHeading eyebrow="Why SeOup" title="Senior-SEO judgment without the" accent="retainer" />
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: 'spring', bounce: 0.2, duration: 1 }}
        className="relative mx-auto mt-16 max-w-4xl overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="w-1/2 p-4 text-left font-normal text-white/40" />
              {COLUMNS.map((col, i) => (
                <th key={col} className={cn('p-4 text-center font-medium', i === 2 ? 'rounded-t-2xl bg-emerald-400/[0.07] text-emerald-300 shadow-[inset_1px_0_0_rgba(52,211,153,0.3),inset_-1px_0_0_rgba(52,211,153,0.3),inset_0_1px_0_rgba(52,211,153,0.3)]' : 'text-white/55')}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, r) => (
              <tr key={row.label} className="group">
                <td className="border-t border-white/[0.06] p-4 text-white/75 group-hover:text-white">{row.label}</td>
                {row.values.map((mark, i) => (
                  <td key={i} className={cn('border-t border-white/[0.06] p-4', i === 2 && 'bg-emerald-400/[0.07] shadow-[inset_1px_0_0_rgba(52,211,153,0.3),inset_-1px_0_0_rgba(52,211,153,0.3)]', i === 2 && r === ROWS.length - 1 && 'rounded-b-2xl shadow-[inset_1px_0_0_rgba(52,211,153,0.3),inset_-1px_0_0_rgba(52,211,153,0.3),inset_0_-1px_0_rgba(52,211,153,0.3)]')}>
                    <Cell mark={mark} highlight={i === 2} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </section>
  );
}
