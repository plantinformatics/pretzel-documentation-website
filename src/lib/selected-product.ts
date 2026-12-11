import { findProduct, findProductByName } from './products';

const key = 'product';

/** Remember the product someone is reading about, for when they come back. */
export function saveSelectedProduct(name: string) {
  try {
    localStorage.setItem(key, name);
  } catch {
    // the browser doesn't allow storage, so they'll start at the main product
  }
}

/** The product they read about last, or the main product on their first visit. */
export function getSelectedProduct() {
  try {
    return findProductByName(localStorage.getItem(key)) ?? findProduct();
  } catch {
    return findProduct();
  }
}
