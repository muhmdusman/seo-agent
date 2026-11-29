import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';

export const metadata: Metadata = { title: 'Privacy policy' };

// Plain-language summary of what the app actually stores. Have it reviewed
// before relying on it for compliance (GDPR/CCPA, Google OAuth verification).
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="November 2026">
      <p>This page explains what SeOup Agent collects, why, and how you can remove it.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Your Google account email, name and profile picture, used to sign you in.</li>
        <li>Google OAuth tokens that let the agent read your Search Console data. They are stored server-side and never exposed to the browser.</li>
        <li>Search Console performance and indexing data for the properties you choose, plus public pages, headers and Core Web Vitals for those sites.</li>
        <li>Your onboarding answers (business name, product, audience, goals, competitors) and the reports, tasks and market research you generate.</li>
        <li>For market research, public Reddit and web content that matches your searches. We store titles, short excerpts and links, not full pages.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to produce your SEO reviews, tasks, market research and email summaries. Evidence is sent to the AI model provider configured for the service to generate the analysis. We do not sell your data or use it for advertising.</p>
      <h2>Integrations</h2>
      <p>If you connect GitHub or Google Sheets, tasks you choose are sent there through our integration provider. Disconnect them at any time from the Integrations tab.</p>
      <h2>Retention and deletion</h2>
      <p>You can delete market research reports from the dashboard. To delete your account and all associated data, contact the site operator; deleting a user removes their reports, tasks, sessions and research.</p>
      <h2>Security</h2>
      <p>Sessions use HttpOnly cookies. Tokens and refresh-token hashes are stored server-side. Access to Search Console is read-only unless you approve a supported action.</p>
    </LegalPage>
  );
}
