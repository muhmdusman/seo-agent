'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { cn } from '@/lib/utils';
import { signIn } from './shared';

const LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'Agent', href: '#agent' },
  { label: 'Market research', href: '#research' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

/** Floating glass pill. Tightens and gains a border once the page scrolls; tracks the active section. */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(`#${entry.target.id}`); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    LINKS.forEach(link => { const el = document.querySelector(link.href); if (el) observer.observe(el); });
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect(); };
  }, []);

  return (
    <motion.header initial={{ opacity: 0, y: -16, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ type: 'spring', bounce: 0.35, duration: 1.2 }} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav aria-label="Main"
        className={cn('mx-auto flex items-center justify-between gap-4 rounded-full py-2 pr-2 pl-3 transition-all duration-500',
          scrolled
            ? 'max-w-5xl bg-[#07100d]/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl'
            : 'max-w-6xl bg-transparent')}>
        <a href="#top" aria-label="SeOup Agent home" className="flex items-center rounded-full bg-white/95 px-2.5 py-1 shadow-[0_0_24px_rgba(52,211,153,0.25)]">
          <BrandMark className="h-6 max-w-[96px]" />
        </a>
        <div className="hidden items-center md:flex">
          {LINKS.map(link => (
            <a key={link.href} href={link.href}
              className={cn('relative rounded-full px-3.5 py-2 text-sm transition-colors', active === link.href ? 'text-white' : 'text-white/55 hover:text-white')}>
              {active === link.href && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }} />}
              <span className="relative">{link.label}</span>
            </a>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={signIn} className="hidden min-h-10 rounded-full px-4 text-sm font-medium text-white/70 transition hover:text-white sm:block">Sign in</button>
          <button type="button" onClick={signIn}
            className="min-h-10 rounded-full bg-white px-4 text-sm font-semibold text-zinc-950 shadow-[inset_0_-1px_0_rgba(0,0,0,0.15),0_0_30px_-4px_rgba(255,255,255,0.35)] transition hover:bg-emerald-50 active:scale-[0.97]">
            Get started
          </button>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(v => !v)}
            className="flex size-10 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl bg-[#07100d]/95 p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)] backdrop-blur-2xl md:hidden">
            {LINKS.map(link => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-sm text-white/80 hover:bg-white/5">{link.label}</a>
            ))}
            <button type="button" onClick={signIn} className="mt-1 w-full rounded-2xl px-4 py-3 text-left text-sm font-medium text-emerald-300 hover:bg-emerald-400/10">Sign in with Google</button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
