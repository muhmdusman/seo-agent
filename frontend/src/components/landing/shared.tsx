'use client';

import { useCallback, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { getGoogleLoginUrl } from '@/lib/api/auth';
import { cn } from '@/lib/utils';

export function signIn() {
  window.location.href = getGoogleLoginUrl();
}

export const reveal: Variants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(10px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', bounce: 0.3, duration: 1.3 } },
};

export const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

export function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.94-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.96H1.29v3.12A11.99 11.99 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56V6.6H1.29a12 12 0 0 0 0 10.8l3.99-3.12Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.31 0 3.26 2.69 1.29 6.6l3.99 3.12C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  );
}

/** Emerald pill with an inner top highlight, outer glow and a sheen that sweeps on hover. */
export function PrimaryButton({ children, className, onClick = signIn, google = false }: {
  children: React.ReactNode; className?: string; onClick?: () => void; google?: boolean;
}) {
  return (
    <button type="button" onClick={onClick}
      className={cn(
        'group/cta relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-b from-emerald-400 to-emerald-600 px-6 text-[15px] font-semibold text-emerald-950',
        'shadow-[inset_0_1px_0_0_rgba(255,255,255,0.55),inset_0_-2px_0_0_rgba(0,0,0,0.15),0_0_0_1px_rgba(16,185,129,0.6),0_12px_40px_-8px_rgba(16,185,129,0.65)]',
        'transition-[transform,box-shadow] duration-300 ease-out hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6),inset_0_-2px_0_0_rgba(0,0,0,0.15),0_0_0_1px_rgba(52,211,153,0.8),0_18px_60px_-6px_rgba(16,185,129,0.85)] active:scale-[0.97]',
        className,
      )}>
      <span aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 blur-md transition-transform duration-700 ease-out group-hover/cta:translate-x-[400%]" />
      {google && <span className="relative flex size-6 items-center justify-center rounded-full bg-white shadow-sm"><GoogleMark className="size-3.5" /></span>}
      <span className="relative">{children}</span>
      <ArrowRight className="relative size-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
    </button>
  );
}

export function GhostButton({ children, href, className }: { children: React.ReactNode; href: string; className?: string }) {
  return (
    <a href={href}
      className={cn('inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white/[0.04] px-6 text-[15px] font-medium text-white/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md transition hover:bg-white/[0.08] active:scale-[0.97]', className)}>
      {children}
    </a>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/[0.07] px-3 py-1 text-xs font-medium text-emerald-300 shadow-[inset_0_0_0_1px_rgba(52,211,153,0.25)]">
      <span className="relative flex size-1.5">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
        <span className="relative size-1.5 rounded-full bg-emerald-400" />
      </span>
      {children}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, accent, body, align = 'center', className }: {
  eyebrow: string; title: string; accent?: string; body?: string; align?: 'center' | 'left'; className?: string;
}) {
  return (
    <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
      className={cn('flex flex-col gap-5', align === 'center' ? 'mx-auto max-w-3xl items-center text-center' : 'max-w-xl items-start', className)}>
      <motion.div variants={reveal}><Eyebrow>{eyebrow}</Eyebrow></motion.div>
      <motion.h2 variants={reveal}
        className="bg-linear-to-b from-white via-white to-white/55 bg-clip-text text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.02] font-medium tracking-[-0.035em] text-balance text-transparent">
        {title}{accent && <> <span className="font-serif font-normal tracking-normal text-emerald-300 italic">{accent}</span></>}
      </motion.h2>
      {body && <motion.p variants={reveal} className="max-w-2xl text-base leading-relaxed text-pretty text-white/55 sm:text-lg">{body}</motion.p>}
    </motion.div>
  );
}

/**
 * Card with a cursor-following spotlight on the surface and on the border, the effect used by
 * Linear/Vercel-style bentos. Pure CSS variables, so it never re-renders on mouse move.
 */
export function SpotlightCard({ children, className, glow = 'rgba(52,211,153,0.16)' }: {
  children: React.ReactNode; className?: string; glow?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--y', `${event.clientY - rect.top}px`);
  }, []);
  return (
    <div ref={ref} onPointerMove={onMove}
      style={{ '--glow': glow } as React.CSSProperties}
      className={cn(
        'group/spot relative overflow-hidden rounded-3xl bg-[#0b1110] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07),inset_0_1px_0_0_rgba(255,255,255,0.06),0_30px_80px_-40px_rgba(0,0,0,0.8)]',
        className,
      )}>
      <div aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100 [background:radial-gradient(500px_circle_at_var(--x,50%)_var(--y,50%),var(--glow),transparent_45%)]" />
      <div aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-px opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100 [background:radial-gradient(300px_circle_at_var(--x,50%)_var(--y,50%),rgba(110,231,183,0.55),transparent_60%)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
