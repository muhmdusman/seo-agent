'use client';

import { useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { Avatar } from '@/components/app-header';
import {
  GOAL_OPTIONS, WEBSITE_TYPES, updateOnboarding, type Account, type PrimaryGoal, type WebsiteType,
} from '@/lib/account';

const control = 'glass-strong min-h-10 w-full min-w-0 rounded-lg px-3 py-2 text-sm text-zinc-800 outline-none transition focus:ring-2 focus:ring-emerald-500/40';

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-700">{label}</span>
        <span className="text-zinc-500">{used}{limit ? ` / ${limit}` : ''}</span>
      </div>
      {limit ? (
        <div className="mt-1 h-1.5 rounded-full bg-[#f1e2d3]">
          <div className={`h-1.5 rounded-full ${used >= limit ? 'bg-red-600' : 'bg-emerald-700'}`} style={{ width: `${Math.min(used / limit, 1) * 100}%` }} />
        </div>
      ) : <p className="text-[11px] text-zinc-500">No monthly limit</p>}
    </div>
  );
}

export function AccountPanel({ account, onChange }: { account: Account; onChange: (account: Account) => void }) {
  const profile = account.onboarding;
  const [businessName, setBusinessName] = useState(profile.business_name ?? '');
  const [product, setProduct] = useState(profile.product ?? '');
  const [audience, setAudience] = useState(profile.audience ?? '');
  const [goal, setGoal] = useState<PrimaryGoal | ''>(profile.primary_goal ?? '');
  const [websiteType, setWebsiteType] = useState<WebsiteType | ''>(profile.website_type ?? '');
  const [competitors, setCompetitors] = useState((profile.competitors ?? []).join(', '));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      const updated = await updateOnboarding({
        business_name: businessName, product, audience,
        ...(goal ? { primary_goal: goal } : {}),
        ...(websiteType ? { website_type: websiteType } : {}),
        competitors: competitors.split(',').map(x => x.trim()).filter(Boolean).slice(0, 8),
      });
      onChange(updated);
      setStatus('Saved');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  }

  const period = new Date(account.period_start).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={save} className="glass rounded-lg p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-zinc-950">Business profile</h2>
        <p className="mt-1 text-sm text-zinc-600">Used to pre-fill SEO reviews and market research.</p>
        <fieldset disabled={saving} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs text-zinc-600"><span>Business name</span>
            <input maxLength={120} className={control} value={businessName} onChange={e => setBusinessName(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs text-zinc-600"><span>What you sell</span>
            <input maxLength={120} className={control} value={product} onChange={e => setProduct(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs text-zinc-600"><span>Target audience</span>
            <input maxLength={200} className={control} value={audience} onChange={e => setAudience(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs text-zinc-600"><span>Website type</span>
            <select className={control} value={websiteType} onChange={e => setWebsiteType(e.target.value as WebsiteType)}>
              <option value="">Select type</option>
              {WEBSITE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs text-zinc-600"><span>Main goal</span>
            <select className={control} value={goal} onChange={e => setGoal(e.target.value as PrimaryGoal)}>
              <option value="">Select goal</option>
              {GOAL_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs text-zinc-600"><span>Competitors (comma separated)</span>
            <input className={control} value={competitors} onChange={e => setCompetitors(e.target.value)} />
          </label>
        </fieldset>
        <div className="mt-4 flex items-center gap-3">
          <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-medium text-white disabled:opacity-50" disabled={saving}>
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save profile
          </button>
          {status && <span role="status" className="text-xs text-zinc-600">{status}</span>}
        </div>
      </form>
      <div className="space-y-6">
        <div className="glass rounded-lg p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <Avatar account={account} size="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-900">{account.full_name || account.username}</p>
              <p className="truncate text-xs text-zinc-500">{account.email}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-zinc-500">Signed in with Google · member since {new Date(account.created_at).toLocaleDateString()}</p>
        </div>
        <div className="glass space-y-4 rounded-lg p-4 sm:p-5">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Usage</h3>
            <p className="text-xs text-zinc-500">{period}</p>
          </div>
          <UsageBar label="SEO reviews" used={account.usage.seo_reviews.used} limit={account.usage.seo_reviews.limit} />
          <UsageBar label="Market research runs" used={account.usage.market_research.used} limit={account.usage.market_research.limit} />
        </div>
      </div>
    </div>
  );
}
