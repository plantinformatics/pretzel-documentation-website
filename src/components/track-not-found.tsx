'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/** Records an address that doesn't exist, and the page that linked to it. */
export function TrackNotFound() {
  useEffect(() => {
    // addresses can have private details after the ?
    const from = document.referrer.split(/[?#]/)[0] || 'unknown';
    trackEvent('Page not found', { page: window.location.pathname, from });
  }, []);

  return null;
}
