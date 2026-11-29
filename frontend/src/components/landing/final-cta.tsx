'use client';

import { motion } from 'motion/react';
import { SiGithub, SiGmail, SiGooglesearchconsole, SiGooglesheets, SiLighthouse, SiReddit } from 'react-icons/si';
import { PrimaryButton, reveal, stagger } from './shared';

const ORBIT = [
  { icon: SiGooglesearchconsole, color: '#5b9bff' }, { icon: SiReddit, color: '#ff5722' }, { icon: SiGithub, color: '#ffffff' },
  { icon: SiGooglesheets, color: '#34d399' }, { icon: SiLighthouse, color: '#ff7a59' }, { icon: SiGmail, color: '#f87171' },
];

function Orbit({ radius, duration, reverse = false, items }: { radius: number; duration: number; reverse?: boolean; items: typeof ORBIT }) {
  return (
    <div aria-hidden="true" className="absolute top-1/2 left-1/2 rounded-full border border-white/[0.06]"
      style={{ width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius, animation: `orbit ${duration}s linear infinite${reverse ? ' reverse' : ''}` }}>
      {items.map(({ icon: Icon, color }, i) => {
        const angle = (i / items.length) * Math.PI * 2;
        return (
          <span key={i} className="absolute flex size-11 items-center justify-center rounded-2xl bg-[#0c1311] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_10px_30px_-10px_rgba(0,0,0,0.9)]"
            style={{ left: radius + Math.cos(angle) * radius - 22, top: radius + Math.sin(angle) * radius - 22, animation: `orbit ${duration}s linear infinite${reverse ? '' : ' reverse'}` }}>
            <Icon className="size-5" style={{ color }} />
          </span>
        );
      })}
    </div>
  );
}

export function FinalCta() {
  return (
    <section className="relative bg-[#030706] px-5 pb-28">
      <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}
        className="noise relative mx-auto flex min-h-[620px] max-w-6xl flex-col items-center justify-center overflow-hidden rounded-[40px] bg-[#050b09] px-6 py-24 text-center text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]">
        <div aria-hidden="true" className="absolute inset-0 [background:radial-gradient(50%_60%_at_50%_50%,rgba(16,185,129,0.28),transparent_70%)]" />
        <div className="absolute inset-0 opacity-70 max-sm:hidden">
          <Orbit radius={250} duration={60} items={ORBIT.slice(0, 3)} />
          <Orbit radius={380} duration={90} reverse items={ORBIT.slice(3)} />
        </div>
        <motion.h2 variants={reveal}
          className="relative max-w-3xl bg-linear-to-b from-white to-white/60 bg-clip-text text-[clamp(2.4rem,5.6vw,4.8rem)] leading-[0.98] font-medium tracking-[-0.04em] text-transparent">
          Stop postponing SEO. Let the agent <span className="shimmer-text font-serif font-normal tracking-normal italic">do the boring part.</span>
        </motion.h2>
        <motion.p variants={reveal} className="relative mx-auto mt-6 max-w-lg text-lg text-white/55">Connect Search Console, answer four questions, get your first plan today.</motion.p>
        <motion.div variants={reveal} className="relative mt-10"><PrimaryButton google>Start free with Google</PrimaryButton></motion.div>
        <motion.p variants={reveal} className="relative mt-5 text-xs text-white/35">No card required · read-only access · cancel any time</motion.p>
      </motion.div>
    </section>
  );
}
