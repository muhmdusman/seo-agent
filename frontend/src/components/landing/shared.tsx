'use client';

import { ArrowRight } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { getGoogleLoginUrl } from '@/lib/api/auth';
import { cn } from '@/lib/utils';

export function signIn() {
  window.location.href = getGoogleLoginUrl();
}

// Spring + blur reveal used across Watermelon blocks (hero-16, bento-01).
export const reveal: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(10px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', bounce: 0.35, duration: 1.4 } },
};

export const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

// Layered inset shadow from Watermelon's bento cards: reads as a lit edge on warm surfaces.
export const cardSurface =
  'rounded-2xl bg-[#fbf3ea] shadow-[inset_0_0_2px_2px_rgba(255,255,255,1),inset_0_0_0_1px_rgba(60,35,20,0.14),0_0_0_1px_rgba(60,35,20,0.06),0_1px_2px_-1px_rgba(60,35,20,0.08),0_2px_4px_0_rgba(60,35,20,0.05)]';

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

export function PrimaryButton({ children, className, onClick = signIn, google = false }: {
  children: React.ReactNode; className?: string; onClick?: () => void; google?: boolean;
}) {
  return (
    <button type="button" onClick={onClick}
      className={cn(
        'group/cta inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-emerald-600 px-6 text-[15px] font-medium text-white',
        'shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),inset_0_-1px_0_0_rgba(0,0,0,0.25),0_10px_30px_-10px_rgba(5,150,105,0.7)]',
        'transition-[background-color,transform] duration-200 ease-out hover:bg-emerald-500 active:scale-[0.97]',
        className,
      )}>
      {google && <span className="flex size-6 items-center justify-center rounded-full bg-white"><GoogleMark className="size-3.5" /></span>}
      {children}
      <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
    </button>
  );
}

export function SectionHeading({ eyebrow, title, accent, body, align = 'center', dark = false }: {
  eyebrow: string; title: string; accent?: string; body?: string; align?: 'center' | 'left'; dark?: boolean;
}) {
  return (
    <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
      className={cn('flex flex-col gap-4', align === 'center' ? 'mx-auto max-w-2xl items-center text-center' : 'max-w-xl items-start')}>
      <motion.span variants={reveal}
        className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium',
          dark ? 'bg-white/10 text-emerald-300 ring-1 ring-white/15' : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200')}>
        <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]" />{eyebrow}
      </motion.span>
      <motion.h2 variants={reveal} className={cn('text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-medium tracking-tight text-balance', dark ? 'text-white' : 'text-zinc-950')}>
        {title}{accent && <> <span className="font-serif font-normal italic text-emerald-600">{accent}</span></>}
      </motion.h2>
      {body && <motion.p variants={reveal} className={cn('text-base leading-relaxed text-pretty sm:text-lg', dark ? 'text-white/65' : 'text-zinc-600')}>{body}</motion.p>}
    </motion.div>
  );
}
