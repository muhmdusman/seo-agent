'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { SiGithub } from 'react-icons/si';
import { BrandMark } from '@/components/brand-mark';

// Big outlined wordmark footer, adapted from Watermelon footer-14.
const COLUMNS = [
  { title: 'Product', links: [['Features', '#product'], ['Market research', '#research'], ['Pricing', '#pricing'], ['FAQ', '#faq']] },
  { title: 'Company', links: [['GitHub', 'https://github.com/muhmdusman/seo-agent'], ['Privacy', '/privacy'], ['Terms', '/terms']] },
];

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#e8d2bd] bg-[#f7ede2]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <BrandMark className="h-9 max-w-[140px]" />
          <p className="mt-4 max-w-xs text-sm text-zinc-600">The AI SEO agent for small teams. Evidence-backed fixes and market research, every week.</p>
          <a href="https://github.com/muhmdusman/seo-agent" className="mt-5 inline-flex size-9 items-center justify-center rounded-full bg-white text-zinc-700 shadow-[inset_0_0_0_1px_rgba(60,35,20,0.12)] hover:text-zinc-950" aria-label="GitHub">
            <SiGithub className="size-4" />
          </a>
        </div>
        {COLUMNS.map(column => (
          <div key={column.title}>
            <p className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">{column.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map(([label, href]) => (
                <li key={label}>{href.startsWith('/') ? <Link href={href} className="text-zinc-700 hover:text-emerald-700">{label}</Link>
                  : <a href={href} className="text-zinc-700 hover:text-emerald-700">{label}</a>}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <motion.p aria-hidden="true" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: 'spring', bounce: 0.2, duration: 1.6 }}
        className="pointer-events-none mt-10 text-center text-[clamp(5rem,20vw,17rem)] leading-[0.8] font-semibold tracking-tighter text-transparent select-none [-webkit-text-stroke:1.5px_rgba(120,80,50,0.22)] bg-linear-to-b from-emerald-600/15 to-transparent bg-clip-text">
        SeOup
      </motion.p>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-[#e8d2bd] px-6 py-6 text-xs text-zinc-500 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} SeOup Agent. All rights reserved.</span>
        <span>UI patterns adapted from <a href="https://ui.watermelon.sh" className="underline hover:text-zinc-800">Watermelon UI</a> (MIT).</span>
      </div>
    </footer>
  );
}
