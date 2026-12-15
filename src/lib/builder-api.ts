import { z } from 'zod';

const pixels = z.number().int().positive().max(100_000).optional();

export const uploadSchema = z.object({ path: z.string().max(300) });
/** A file that the browser has sent to the store, with its size if it's an image. */
export const uploadedSchema = uploadSchema.extend({ width: pixels, height: pixels });

/** Say why something can't be done, for the page builder to show. */
export const refuse = (error: string, status: number) => Response.json({ error }, { status });

export const signedOut = () => refuse('You need to enter the password again. Reload this page. Your draft is saved in this browser.', 401);
