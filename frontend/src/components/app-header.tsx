'use client';

import { BarChart3, LogOut, MessagesSquare, Plug, UserRound } from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { logout } from '@/lib/auth';
import type { Account } from '@/lib/account';

export type DashboardTab = 'seo' | 'research' | 'integrations' | 'account';

export const TABS: { id: DashboardTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'seo', label: 'SEO workspace', icon: BarChart3 },
  { id: 'research', label: 'Market research', icon: MessagesSquare },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'account', label: 'Account', icon: UserRound },
];

export function initials(account: Account | null) {
  const source = account?.full_name || account?.email || '?';
  return source.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('');
}

export function Avatar({ account, size = 'h-8 w-8' }: { account: Account | null; size?: string }) {
  if (account?.avatar_url) {
    // Google avatars are on an external host; a plain img avoids next/image domain config.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={account.avatar_url} alt="" referrerPolicy="no-referrer" className={`${size} rounded-full object-cover ring-1 ring-[#e4cdb8]`} />;
  }
  return <span className={`${size} inline-flex items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white`}>{initials(account)}</span>;
}

export function AppHeader({ account, tab, onTab }: { account: Account | null; tab: DashboardTab; onTab: (tab: DashboardTab) => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#e8d2bd] bg-[#fff7ef]/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-3 sm:px-6">
        <BrandMark className="h-9 max-w-[150px] shrink-0" />
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="max-w-[220px] truncate text-xs font-medium text-zinc-900">{account?.full_name || account?.username || ''}</p>
            <p className="max-w-[220px] truncate text-[11px] text-zinc-500">{account?.email}</p>
          </div>
          <Avatar account={account} />
          <button onClick={() => void logout()} className="flex min-h-9 shrink-0 items-center gap-2 rounded-lg border border-[#e4cdb8] bg-[#fffaf6] px-3 text-xs font-medium text-[#6f5543] shadow-sm transition hover:border-[#d1b89f] hover:text-[#2d2118]">
            <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </div>
      <nav aria-label="Dashboard sections" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 sm:px-4">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => onTab(id)} aria-current={tab === id ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm transition ${tab === id ? 'border-emerald-700 font-medium text-zinc-950' : 'border-transparent text-zinc-600 hover:text-zinc-900'}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </nav>
    </header>
  );
}
