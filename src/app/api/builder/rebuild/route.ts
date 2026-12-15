import { refuse, signedOut } from '@/lib/builder-api';
import { canUseBuilder } from '@/lib/builder-access';
import { startRebuild } from '@/lib/rebuild';

/** Try again to rebuild the live site, after a file was replaced but the rebuild couldn't start. */
export async function POST() {
  if (!(await canUseBuilder())) return signedOut();
  return (await startRebuild()) ? Response.json({ rebuilding: true }) : refuse('The site still couldn’t be updated.', 503);
}
