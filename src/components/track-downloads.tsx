'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

const folder = '/downloads/';

/** Records clicks on links to files, wherever they are on the site. */
export function TrackDownloads() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      // a right click opens a menu, which isn't a download
      if (event.button > 1 || !(event.target instanceof Element)) return;

      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (link?.pathname.startsWith(folder)) {
        trackEvent('Download', { file: link.pathname.slice(folder.length) });
      }
    }

    document.addEventListener('click', onClick);
    // middle clicks
    document.addEventListener('auxclick', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('auxclick', onClick);
    };
  }, []);

  return null;
}
