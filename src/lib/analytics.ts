import { track } from '@vercel/analytics';

/** The custom events in Vercel Web Analytics. Our plan allows two properties for each. */
interface Events {
  'Search with no results': { query: string };
  'Page feedback': { helpful: 'yes' | 'no'; page: string };
  Download: { file: string };
  'Page not found': { page: string; from: string };
}

export function trackEvent<Name extends keyof Events>(name: Name, properties: Events[Name]) {
  // events from before the analytics script starts would be lost without a queue
  window.va ??= (...event) => {
    (window.vaq ??= []).push(event);
  };
  // Vercel rejects values over 255 characters
  track(
    name,
    Object.fromEntries(
      Object.entries(properties).map(([key, value]) => [key, value.slice(0, 255)]),
    ),
  );
}
