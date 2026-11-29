'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { cn } from '@/lib/utils';
import { signIn } from './shared';

const LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'Market research', href: '#research' },
  { label: 'How it works', href: '#how' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

/** Floating pill nav: transparent over the dark hero, frosted warm glass after scrolling. */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header initial={{ opacity: 0, y: -14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ type: 'spring', bounce: 0.4, duration: 1.4 }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav aria-label="Main"
        className={cn('mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-3 py-2 pl-4 transition-[background-color,box-shadow,color] duration-300',
          scrolled
            ? 'bg-[#fff8f1]/80 text-zinc-900 shadow-[0_0_0_1px_rgba(60,35,20,0.1),0_12px_40px_-12px_rgba(60,35,20,0.25)] backdrop-blur-xl'
            : 'bg-white/5 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] backdrop-blur-md')}>
        <a href="#top" aria-label="SeOup Agent home" className={cn('flex items-center rounded-full px-2 py-0.5 transition', !scrolled && 'bg-white/90')}>
          <BrandMark className="h-7 max-w-[110px]" />
        </a>
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map(link => (
            <a key={link.href} href={link.href}
              className={cn('rounded-full px-3.5 py-2 text-sm transition-colors', scrolled ? 'text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-950' : 'text-white/75 hover:bg-white/10 hover:text-white')}>
              {link.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={signIn}
            className={cn('hidden min-h-10 rounded-full px-4 text-sm font-medium transition sm:block', scrolled ? 'text-zinc-700 hover:text-zinc-950' : 'text-white/85 hover:text-white')}>
            Sign in
          </button>
          <button type="button" onClick={signIn}
            className="min-h-10 rounded-full bg-emerald-600 px-4 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition hover:bg-emerald-500 active:scale-[0.97]">
            Start free
          </button>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(v => !v)}
            className={cn('flex size-10 items-center justify-center rounded-full md:hidden', scrolled ? 'hover:bg-zinc-900/5' : 'hover:bg-white/10')}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl bg-[#fff8f1]/95 p-3 shadow-[0_0_0_1px_rgba(60,35,20,0.1),0_20px_50px_-20px_rgba(60,35,20,0.35)] backdrop-blur-xl md:hidden">
            {LINKS.map(link => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-sm text-zinc-800 hover:bg-zinc-900/5">{link.label}</a>
            ))}
            <button type="button" onClick={signIn} className="mt-1 w-full rounded-2xl px-4 py-3 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50">Sign in with Google</button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
