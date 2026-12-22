import { collectChecks, interval, saveCheck } from './lib/monitor.mjs';

const once = process.argv.includes('--once');
async function sample() {
  const started = Date.now();
  try {
    const check = await collectChecks();
    await saveCheck(check);
    console.log(new Date(check.at).toISOString(), check.results);
    if (once && Object.values(check.results).some(ms => ms === null)) process.exitCode = 1;
  } catch (error) {
    console.error('[monitor] Could not update local history.', error.code ?? error.message);
    if (once) process.exitCode = 1;
  }
  if (!once) setTimeout(sample, Math.max(1000, interval - (Date.now() - started)));
}
await sample();
