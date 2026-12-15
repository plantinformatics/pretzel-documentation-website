import { useEffect, useState } from 'react';

/** Goes up each time someone comes back to this tab. It can be left open for days, and files it uses may have been deleted. */
export function useVisits() {
  const [visits, setVisits] = useState(0);
  useEffect(() => {
    const count = () => {
      if (document.visibilityState === 'visible') setVisits((visits) => visits + 1);
    };
    document.addEventListener('visibilitychange', count);
    return () => document.removeEventListener('visibilitychange', count);
  }, []);
  return visits;
}
