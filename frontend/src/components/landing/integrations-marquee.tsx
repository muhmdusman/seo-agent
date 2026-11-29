'use client';

import { SiGithub, SiGmail, SiGoogle, SiGooglesearchconsole, SiGooglesheets, SiLighthouse, SiReddit } from 'react-icons/si';
import type { IconType } from 'react-icons';

// Only services the product actually connects to; no invented customer logos.
const SOURCES: { name: string; icon: IconType; color: string }[] = [
  { name: 'Search Console', icon: SiGooglesearchconsole, color: '#5b9bff' },
  { name: 'Reddit', icon: SiReddit, color: '#ff5722' },
  { name: 'PageSpeed Insights', icon: SiLighthouse, color: '#ff7a59' },
  { name: 'GitHub', icon: SiGithub, color: '#ffffff' },
  { name: 'Google Sheets', icon: SiGooglesheets, color: '#34d399' },
  { name: 'Google Sign-In', icon: SiGoogle, color: '#8ab4f8' },
  { name: 'Email digests', icon: SiGmail, color: '#f87171' },
];

export function IntegrationsMarquee() {
  const row = [...SOURCES, ...SOURCES];
  return (
    <section aria-label="Data sources and integrations" className="relative bg-[#030706] pb-20">
      <p className="text-center text-[11px] font-medium tracking-[0.25em] text-white/35 uppercase">Evidence pulled from the tools you already use</p>
      <div className="group relative mx-auto mt-8 max-w-6xl overflow-hidden mask-[linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
        <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-12 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row.map(({ name, icon: Icon, color }, i) => (
            <div key={`${name}-${i}`} aria-hidden={i >= SOURCES.length}
              className="flex shrink-0 items-center gap-3 text-lg font-medium text-white/40 grayscale transition hover:text-white hover:grayscale-0">
              <Icon className="size-6" style={{ color }} />{name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
