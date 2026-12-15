/**
 * Ask Vercel to build the live site again, so that its pages use the current list of files.
 * Gives whether it has started. `DEPLOY_HOOK_URL` is a secret, as anyone who has it can start a build.
 */
export async function startRebuild(): Promise<boolean> {
  const hook = process.env.DEPLOY_HOOK_URL;
  if (!hook) {
    console.error('The live site can’t be rebuilt without DEPLOY_HOOK_URL');
    return false;
  }
  try {
    const { ok, status } = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(10_000) });
    if (!ok) console.error(`The deploy hook answered ${status}`);
    return ok;
  } catch {
    // the error isn't logged, as it can contain the hook's address
    console.error('The deploy hook couldn’t be reached');
    return false;
  }
}
