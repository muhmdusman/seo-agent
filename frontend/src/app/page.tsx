'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, BarChart3, CheckCircle2, GitBranch, LineChart, MessagesSquare, Search, ShieldCheck, Sparkles,
} from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { getGoogleLoginUrl } from '@/lib/api/auth';
import { getCurrentUserId } from '@/lib/auth';

const FEATURES = [
  { icon: BarChart3, title: 'SEO review & fixes', body: 'Reads your Search Console clicks, queries and indexing data, then checks your pages, Core Web Vitals and headers. You get ranked tasks with the evidence behind each one.' },
  { icon: MessagesSquare, title: 'Market research from Reddit', body: 'Scans Reddit threads and the web for what buyers say about your category. Pain points, feature requests, competitor complaints and the exact phrases people search.' },
  { icon: GitBranch, title: 'Tasks where your team works', body: 'Send fixes to GitHub issues or a Google Sheet. Each task includes manual steps and a prompt you can hand to a coding agent.' },
  { icon: LineChart, title: 'Keeps going after the audit', body: 'Re-checks the pages you fixed, compares later Search Console windows, and looks for the next visibility opportunity.' },
];

const STEPS = [
  { title: 'Sign in with Google', body: 'Read-only access to Search Console. Nothing changes on your site without your approval.' },
  { title: 'Tell us about your business', body: 'Four short questions set the defaults for reviews and research.' },
  { title: 'Get your plan', body: 'Run an SEO review, research your market, and work through prioritised tasks.' },
];

const FAQ = [
  { q: 'Do I need Search Console?', a: 'For SEO reviews, yes: the agent reads your real search data. Market research works without it.' },
  { q: 'Does it post on Reddit?', a: 'No. It reads public discussions and suggests threads worth answering. You decide what to post, and the report reminds you to disclose your affiliation.' },
  { q: 'What does the agent change on my site?', a: 'Nothing by default. Supported Search Console actions, such as submitting a sitemap, only run when you approve them. Code and content fixes become tasks.' },
  { q: 'Who is it for?', a: 'Founders, small teams, local businesses and agencies who need SEO direction without a full-time specialist.' },
];

const SAMPLE = {
  pains: [['too many notifications', 14], ['subscription price', 9], ['no offline mode', 6]],
  keywords: ['habit tracker for adhd', 'habitica alternative', 'best habit app without subscription'],
};

function GoogleButton({ label = 'Get started with Google' }: { label?: string }) {
  return (
    <button type="button" onClick={() => { window.location.href = getGoogleLoginUrl(); }}
      className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-emerald-700 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-800">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] rounded-sm bg-white p-[1px]">
        <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.94-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.96H1.29v3.12A11.99 11.99 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.28 14.28a7.2 7.2 0 0 1 0-4.56V6.6H1.29a12 12 0 0 0 0 10.8l3.99-3.12Z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.31 0 3.26 2.69 1.29 6.6l3.99 3.12C6.22 6.86 8.87 4.75 12 4.75Z" />
      </svg>
      {label}<ArrowRight className="h-4 w-4" />
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void getCurrentUserId({ redirectOnUnauthorized: false }).then(userId => {
      if (cancelled) return;
      if (userId) router.replace('/dashboard');
      else setIsChecking(false);
    });
    return () => { cancelled = true; };
  }, [router]);

  // Avoid flashing the marketing page for signed-in users.
  if (isChecking) return null;

  return (
    <div className="min-h-screen text-zinc-900">
      <header className="sticky top-0 z-20 border-b border-[#e8d2bd] bg-[#fff7ef]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <BrandMark className="h-9 max-w-[150px]" />
          <nav className="hidden items-center gap-6 text-sm text-zinc-600 md:flex">
            <a href="#features" className="hover:text-zinc-900">Features</a>
            <a href="#research" className="hover:text-zinc-900">Market research</a>
            <a href="#how" className="hover:text-zinc-900">How it works</a>
            <a href="#faq" className="hover:text-zinc-900">FAQ</a>
          </nav>
          <button type="button" onClick={() => { window.location.href = getGoogleLoginUrl(); }} className="rounded-lg border border-[#e4cdb8] bg-[#fffaf6] px-4 py-2 text-sm font-medium text-[#6f5543] hover:text-[#2d2118]">
            Sign in
          </button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />AI SEO agent for small teams
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl">
              The SEO work you keep postponing, done every week.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-600">
              SeOup Agent reviews your Search Console data and pages, researches what your market says on Reddit, and turns it into a short list of fixes and content to ship.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <GoogleButton />
              <span className="flex items-center gap-2 text-xs text-zinc-500"><ShieldCheck className="h-4 w-4 text-emerald-700" />Read-only by default · no card required</span>
            </div>
          </div>
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-zinc-900">This week</p>
              <span className="text-xs text-zinc-500">example.com</span>
            </div>
            <ul className="mt-4 space-y-3">
              {[
                ['critical', 'Fix noindex on /pricing', 'Search Console reports the page as excluded by noindex.'],
                ['high', 'Rewrite title for “crm for agencies”', '1,240 impressions, 0.8% CTR at position 6.'],
                ['quick-win', 'Add FAQ answering 6 Reddit questions', 'From market research on r/agency and r/smallbusiness.'],
              ].map(([priority, title, evidence]) => (
                <li key={title} className="rounded-lg border border-[#ead7c4] bg-[#fffaf6] p-3">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${priority === 'critical' ? 'bg-red-50 text-red-700' : priority === 'high' ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}`}>{priority}</span>
                    <span className="text-sm font-medium text-zinc-900">{title}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">{evidence}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold text-zinc-950">One agent, the whole loop</h2>
          <p className="mt-2 max-w-2xl text-zinc-600">Collect, analyse, fix what it safely can, and turn the rest into clear tasks.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="glass rounded-xl p-5">
                <Icon className="h-6 w-6 text-emerald-700" />
                <h3 className="mt-3 text-base font-semibold text-zinc-950">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="research" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-700">Market research</p>
            <h2 className="mt-2 text-3xl font-semibold text-zinc-950">Hear what buyers say when you&apos;re not in the room</h2>
            <p className="mt-3 text-zinc-600">Enter your product category and competitors. The agent plans searches, reads Reddit threads and web reviews, and reports:</p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-700">
              {['Top pain points and feature requests, each linked to its source', 'Competitors people complain about, and why', 'Keywords with likely search intent, ready for content', 'Open Reddit questions worth answering, plus an FAQ schema draft'].map(item => (
                <li key={item} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-sm font-semibold text-zinc-900">habit tracker app · 38 relevant discussions</p>
            <p className="mt-4 text-xs font-medium text-zinc-500">Pain points</p>
            <ul className="mt-2 space-y-2">
              {SAMPLE.pains.map(([term, count]) => (
                <li key={term as string} className="text-sm">
                  <div className="flex justify-between"><span>{term}</span><span className="text-xs text-zinc-500">{count}</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-[#f1e2d3]"><div className="h-1.5 rounded-full bg-emerald-700" style={{ width: `${((count as number) / 14) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs font-medium text-zinc-500">Keyword opportunities</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLE.keywords.map(k => <span key={k} className="inline-flex items-center gap-1 rounded-full bg-[#f6e8da] px-3 py-1 text-xs text-[#6f5543]"><Search className="h-3 w-3" />{k}</span>)}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold text-zinc-950">Up and running in five minutes</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="glass rounded-xl p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">{index + 1}</span>
                <h3 className="mt-3 font-semibold text-zinc-950">{step.title}</h3>
                <p className="mt-1 text-sm text-zinc-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold text-zinc-950">Questions</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map(item => (
              <details key={item.q} className="glass rounded-xl p-4">
                <summary className="cursor-pointer text-sm font-medium text-zinc-900">{item.q}</summary>
                <p className="mt-2 text-sm text-zinc-600">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="rounded-2xl bg-emerald-800 px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-2xl font-semibold sm:text-3xl">Let the agent handle the boring SEO work</h2>
            <p className="mx-auto mt-2 max-w-xl text-emerald-50">Connect Search Console, answer four questions, and get your first plan today.</p>
            <div className="mt-6 flex justify-center"><GoogleButton label="Start free with Google" /></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e8d2bd]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} SeOup Agent</span>
          <nav className="flex gap-4">
            <Link href="/privacy" className="hover:text-zinc-800">Privacy</Link>
            <Link href="/terms" className="hover:text-zinc-800">Terms</Link>
            <a href="https://github.com/muhmdusman/seo-agent" className="hover:text-zinc-800">GitHub</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
