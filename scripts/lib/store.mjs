import { put } from '@vercel/blob';
import { imageSize } from 'image-size';
import { addFile } from '../../src/media/registry.ts';
import { storeAddress } from './media.mjs';

/**
 * Put a file in the Blob store, and add it to the list. It's permanent, unlike uploads from the page builder.
 * Gives its permanent name, and when it will be deleted if it was already uploaded in the page builder.
 *
 * An existing file is never replaced, because browsers keep copies for 30 days.
 */
export async function store(path, content) {
  // measured first, so that a file which isn't an image is never uploaded
  const details = path.startsWith('images/') ? dimensions(content) : {};

  const url = storeAddress(path);
  await put(path, content, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: false,
    multipart: content.length > 5_000_000,
  }).catch(async (error) => {
    // carry on if this is the same file again, as it may not have reached the list last time
    const existing = await fetch(url);
    if (!existing.ok || !content.equals(Buffer.from(await existing.arrayBuffer()))) throw error;
  });

  return addFile({ url, ...details });
}

function dimensions(content) {
  const { width, height } = imageSize(content);
  return { width: Math.round(width), height: Math.round(height) };
}
