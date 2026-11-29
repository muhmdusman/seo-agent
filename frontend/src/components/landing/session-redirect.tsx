'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUserId } from '@/lib/auth';

/** Sends signed-in visitors to the dashboard without hiding the page from crawlers. */
export function SessionRedirect() {
  const router = useRouter();
  useEffect(() => {
    let cancelled = false;
    void getCurrentUserId({ redirectOnUnauthorized: false }).then(userId => {
      if (!cancelled && userId) router.replace('/dashboard');
    });
    return () => { cancelled = true; };
  }, [router]);
  return null;
}
