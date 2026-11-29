import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/"><BrandMark className="h-9 max-w-[150px]" /></Link>
        <article className="glass mt-8 rounded-2xl p-6 sm:p-10 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-zinc-950 [&_li]:mt-1 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 text-sm text-zinc-700">
          <h1 className="text-3xl font-semibold text-zinc-950">{title}</h1>
          <p className="text-xs text-zinc-500">Last updated {updated}</p>
          {children}
        </article>
      </div>
    </div>
  );
}
