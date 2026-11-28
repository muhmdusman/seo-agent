'use client';

import { CheckCircle2, Circle, X } from 'lucide-react';
import type { DashboardTab } from '@/components/app-header';

export type ChecklistItem = {
  id: string;
  label: string;
  description: string;
  done: boolean;
  action?: { label: string; tab?: DashboardTab; href?: string };
};

export function GettingStarted({ items, onTab, onDismiss }: {
  items: ChecklistItem[];
  onTab: (tab: DashboardTab) => void;
  onDismiss: () => void;
}) {
  const done = items.filter(item => item.done).length;
  if (done === items.length) return null;
  return (
    <section className="glass rounded-lg p-4 sm:p-5" aria-labelledby="getting-started-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="getting-started-title" className="text-sm font-semibold text-zinc-950">Getting started</h2>
          <p className="text-xs text-zinc-500">{done} of {items.length} done</p>
        </div>
        <button type="button" onClick={onDismiss} aria-label="Hide getting started" className="text-zinc-400 hover:text-zinc-700"><X className="h-4 w-4" /></button>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-[#f1e2d3]">
        <div className="h-1.5 rounded-full bg-emerald-700 transition-all" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map(item => (
          <li key={item.id} className="flex items-start gap-3 rounded-lg border border-[#ead7c4] bg-[#fffaf6] p-3">
            {item.done ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-zinc-300" />}
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium ${item.done ? 'text-zinc-500 line-through' : 'text-zinc-900'}`}>{item.label}</p>
              <p className="text-xs text-zinc-600">{item.description}</p>
              {!item.done && item.action && (item.action.href ? (
                <a href={item.action.href} target="_blank" rel="noreferrer noopener" className="mt-2 inline-block text-xs font-medium text-emerald-700 hover:underline">{item.action.label}</a>
              ) : (
                <button type="button" onClick={() => item.action?.tab && onTab(item.action.tab)} className="mt-2 text-xs font-medium text-emerald-700 hover:underline">{item.action.label}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
