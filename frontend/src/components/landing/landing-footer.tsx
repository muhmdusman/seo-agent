'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { SiGithub } from 'react-icons/si';
import { BrandMark } from '@/components/brand-mark';

const COLUMNS = [
  { title: 'Product', links: [['Features', '#product'], ['The agent', '#agent'], ['Market research', '#research'], ['Pricing', '#pricing']] },
  { title: 'Resources', links: [['FAQ', '#faq'], ['How it works', '#how'], ['GitHub', 'https://github.com/muhmdusman/seo-agent']] },
  { title: 'Legal', links: [['Privacy', '/privacy'], ['Terms', '/terms']] },
];

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#030706] text-white">
      <div className="mx-auto grid max-w-6xl gap-12 border-t border-white/[0.07] px-6 pt-16 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <span className="inline-flex rounded-full bg-white/95 px-2.5 py-1"><BrandMark className="h-7 max-w-[110px]" /></span>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/45">The AI SEO agent for small teams. Evidence-backed fixes and market research, every week.</p>
        </div>
        {COLUMNS.map(column => (
          <div key={column.title}>
            <p className="text-xs font-medium tracking-widest text-white/35 uppercase">{column.title}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {column.links.map(([label, href]) => (
                <li key={label}>{href.startsWith('/') ? <Link href={href} className="text-white/65 transition hover:text-white">{label}</Link>
                  : <a href={href} className="text-white/65 transition hover:text-white">{label}</a>}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <motion.p aria-hidden="true" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: 'spring', bounce: 0.2, duration: 1.8 }}
        className="pointer-events-none mt-16 bg-linear-to-b from-white/[0.14] to-transparent bg-clip-text text-center text-[clamp(6rem,24vw,22rem)] leading-[0.75] font-semibold tracking-[-0.06em] text-transparent select-none">
        SeOup
      </motion.p>
      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-white/[0.07] px-6 py-7 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} SeOup Agent. All rights reserved.</span>
        <div className="flex items-center gap-4">
          <span>UI patterns adapted from <a href="https://ui.watermelon.sh" className="underline hover:text-white/70">Watermelon UI</a> (MIT)</span>
          <a href="https://github.com/muhmdusman/seo-agent" aria-label="GitHub" className="text-white/50 hover:text-white"><SiGithub className="size-4" /></a>
        </div>
      </div>
    </footer>
  );
}
