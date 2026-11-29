import type { Metadata } from 'next';
import { FAQ } from '@/lib/landing-content';
import { AgentTerminal } from '@/components/landing/agent-terminal';
import { Comparison } from '@/components/landing/comparison';
import { PLANS } from '@/lib/plans';
import { Faq } from '@/components/landing/faq';
import { FeatureBento } from '@/components/landing/feature-bento';
import { FinalCta } from '@/components/landing/final-cta';
import { Hero } from '@/components/landing/hero';
import { HowItWorks } from '@/components/landing/how-it-works';
import { IntegrationsMarquee } from '@/components/landing/integrations-marquee';
import { LandingFooter } from '@/components/landing/landing-footer';
import { LandingNav } from '@/components/landing/landing-nav';
import { Pricing } from '@/components/landing/pricing';
import { ResearchShowcase } from '@/components/landing/research-showcase';
import { SessionRedirect } from '@/components/landing/session-redirect';

export const metadata: Metadata = {
  title: { absolute: 'SeOup Agent | AI SEO agent with Reddit market research' },
  description:
    'SeOup reads your Google Search Console data and pages, researches what buyers say on Reddit, and gives you a short, evidence-backed list of SEO fixes and content to ship every week.',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: 'SeOup Agent',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: metadata.description,
      offers: PLANS.map(plan => ({ '@type': 'Offer', name: plan.name, price: plan.monthly, priceCurrency: 'USD' })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
    },
  ],
};

export default function Home() {
  return (
    <div className="bg-[#030706] text-white [color-scheme:dark]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <SessionRedirect />
      <LandingNav />
      <main>
        <Hero />
        <IntegrationsMarquee />
        <AgentTerminal />
        <FeatureBento />
        <ResearchShowcase />
        <HowItWorks />
        <Comparison />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
