'use client';

import { motion } from 'motion/react';
import { PrimaryButton, reveal, stagger } from './shared';

// Dot-grid CTA with serif italic accent, adapted from Watermelon cta-2.
export function FinalCta() {
  return (
    <section className="relative bg-[#fbf4ec] px-4 pb-24">
      <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }}
        className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#06100d] px-6 py-20 text-center text-white sm:px-12 sm:py-24">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-size-[18px_18px] mask-[radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent_85%)]" />
        <div aria-hidden="true" className="absolute -bottom-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-emerald-500/30 blur-[100px]" />
        <motion.p variants={reveal} className="relative text-xs font-medium tracking-[0.2em] text-emerald-300 uppercase">Your SEO, handled</motion.p>
        <motion.h2 variants={reveal} className="relative mx-auto mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-light tracking-tight">
          Stop postponing SEO.<br />Let the agent <span className="font-serif text-emerald-300 italic">do the boring part.</span>
        </motion.h2>
        <motion.p variants={reveal} className="relative mx-auto mt-5 max-w-lg text-white/65">Connect Search Console, answer four questions and get your first plan today.</motion.p>
        <motion.div variants={reveal} className="relative mt-9 flex justify-center"><PrimaryButton google>Start free with Google</PrimaryButton></motion.div>
      </motion.div>
    </section>
  );
}
