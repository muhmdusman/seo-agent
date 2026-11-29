'use client';

import { SiGithub, SiGmail, SiGoogle, SiGooglesearchconsole, SiGooglesheets, SiLighthouse, SiReddit } from 'react-icons/si';
import type { IconType } from 'react-icons';

// Only services the product actually talks to; no invented customer logos.
const SOURCES: { name: string; icon: IconType; color: string }[] = [
  { name: 'Google Search Console', icon: SiGooglesearchconsole, color: '#458CF5' },
  { name: 'Reddit', icon: SiReddit, color: '#FF4500' },
  { name: 'PageSpeed Insights', icon: SiLighthouse, color: '#F44B21' },
  { name: 'GitHub Issues', icon: SiGithub, color: '#181717' },
  { name: 'Google Sheets', icon: SiGooglesheets, color: '#34A853' },
  { name: 'Google Sign-In', icon: SiGoogle, color: '#4285F4' },
  { name: 'Email reports', icon: SiGmail, color: '#EA4335' },
];

export function IntegrationsMarquee() {
  const row = [...SOURCES, ...SOURCES];
  return (
    <section aria-label="Data sources and integrations" className="relative bg-[#fbf4ec] py-10">
      <p className="text-center text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">Evidence from the tools you already use</p>
      <div className="group relative mt-6 overflow-hidden mask-[linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-[marquee_38s_linear_infinite] gap-4 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row.map(({ name, icon: Icon, color }, i) => (
            <div key={`${name}-${i}`} aria-hidden={i >= SOURCES.length}
              className="flex shrink-0 items-center gap-2.5 rounded-full bg-white/70 px-4 py-2.5 text-sm text-zinc-700 shadow-[inset_0_0_0_1px_rgba(60,35,20,0.1)]">
              <Icon className="size-4" style={{ color }} />{name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
