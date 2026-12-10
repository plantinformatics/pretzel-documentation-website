'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { findProduct } from '@/lib/products';
import { getSelectedProduct } from '@/lib/selected-product';

/** Send people on to the product they read about last. */
export function StartPage({ movedHeadings }: { movedHeadings: string[] }) {
  const router = useRouter();
  const main = findProduct();

  useEffect(() => {
    const { hash } = window.location;
    router.replace(
      movedHeadings.includes(hash.slice(1)) ? main.home + hash : getSelectedProduct().home,
    );
  }, [router, main, movedHeadings]);

  return (
    <>
      {movedHeadings.map((id) => (
        <span key={id} id={id} />
      ))}
      <noscript>
        <a href={main.home}>Go to the {main.name} documentation</a>
      </noscript>
    </>
  );
}
