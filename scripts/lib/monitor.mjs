import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';

const { hosting } = JSON.parse(await readFile(new URL('../../site.config.json', import.meta.url), 'utf8'));
const config = JSON.parse(await readFile(new URL('../../src/lib/origins.json', import.meta.url), 'utf8'));
const project = hosting.project;
const historyDir = new URL('../../.firebase/', import.meta.url);
const historyFile = new URL('service-checks.json', historyDir);
const marker = `projects/${project}/databases/(default)/documents/public_shared_schedules/PLANITMONITORREADONLYCHECK000001`;
export const interval = 5 * 60_000;
const day = 24 * 60 * 60_000;
const retention = 30 * day;

async function checkPage(request, origin, path, fingerprint, bundlePattern) {
  const page = await request(origin + path);
  if (page.status !== 200 || !page.headers.get('content-type')?.startsWith('text/html')) return false;
  const html = await page.text();
  const bundle = html.match(bundlePattern)?.[1];
  if (!html.includes(fingerprint) || !bundle) return false;
  // Only request the expected site-relative bundle, never arbitrary URLs from the HTML.
  const script = await request(origin + bundle, { method: 'HEAD' });
  return script.status === 200 && /javascript/.test(script.headers.get('content-type'));
}

const probes = {
  website: request => checkPage(request, config.origin, '/uk', `rel="canonical" href="${config.origin}/uk"`,
    /<script[^>]* src="(\/_next\/static\/chunks\/[\w./-]+\.js)"/),
  web: request => checkPage(request, config.appOrigin, '/', 'id="root"',
    /<script[^>]* src="(\/_expo\/static\/js\/web\/index-[\w-]+\.js)"/),
  async auth(request) {
    // Use the public web configuration. No user, password or session is involved.
    const configResponse = await request(`https://${project}.firebaseapp.com/__/firebase/init.json`);
    if (configResponse.status !== 200) return false;
    const { apiKey, projectId, messagingSenderId } = await configResponse.json();
    if (!apiKey || projectId !== project || !messagingSenderId) return false;
    const response = await request(`https://identitytoolkit.googleapis.com/v1/projects?key=${encodeURIComponent(apiKey)}`);
    if (response.status !== 200) return false;
    const settings = await response.json();
    return settings.projectId === messagingSenderId && settings.authorizedDomains?.includes(new URL(config.appOrigin).hostname);
  },
  async schedules(request) {
    // PlanIt's rules allow reads of absent share codes. Verify this specific lookup,
    // not just any HTTP 404. Request no schedule fields other than the ID.
    const response = await request(`https://firestore.googleapis.com/v1/${marker}?mask.fieldPaths=id`);
    if (response.status !== 404) return false;
    const { error } = await response.json();
    return error?.status === 'NOT_FOUND' && error.message === `Document "${marker}" not found.`;
  },
  async storage(request) {
    // PlanIt denies anonymous metadata reads. Only check the service response
    // at a fixed path outside user attachments, without requesting file data.
    const response = await request(`https://firebasestorage.googleapis.com/v0/b/${project}.firebasestorage.app/o/planit-monitor%2Fread-only-check`);
    if (response.status !== 403 || !response.headers.get('content-type')?.startsWith('application/json')) return false;
    const { error } = await response.json();
    return error?.code === 403 && error.message === 'Permission denied.';
  },
};
const services = Object.keys(probes);

export async function collectChecks(fetcher = fetch, timeout = 12000) {
  const timed = await Promise.all(services.map(async id => {
    const signal = AbortSignal.timeout(timeout);
    const start = performance.now();
    const request = (url, options) => fetcher(url, { ...options, redirect: 'error', cache: 'no-store', signal });
    try {
      if (await probes[id](request)) return Math.round(performance.now() - start);
    } catch {
      // A failed probe must not suppress the other results or leak response data.
    }
    return null;
  }));
  return { at: Date.now(), results: Object.fromEntries(services.map((id, i) => [id, timed[i]])) };
}

function validateHistory(rows) {
  // Records from before the Storage probe have no value for this service.
  const firstStorage = Array.isArray(rows) ? rows.findIndex(row => row?.results?.storage !== undefined) : -1;
  if (!Array.isArray(rows) || rows.some((row, i) => !Number.isSafeInteger(row?.at)
      || (i && rows[i-1].at >= row.at) || services.some(id => {
        const ms = row.results?.[id];
        if (id === 'storage' && ms === undefined && (firstStorage === -1 || i < firstStorage)) return false;
        return ms !== null && (!Number.isSafeInteger(ms) || ms < 0);
      }))) throw new Error('Invalid monitor history');
  return rows;
}

export async function readHistory(file = historyFile) {
  try {
    return validateHistory(JSON.parse(await readFile(file, 'utf8')));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export async function saveCheck(check, file = historyFile) {
  const previous = await readHistory(file);
  if (previous.length && check.at <= previous.at(-1).at) return;
  const rows = previous.filter(row => row.at >= check.at - retention);
  rows.push(check);
  validateHistory(rows);
  await mkdir(new URL('.', file), { recursive: true });
  const temp = new URL(file.href + '.' + process.pid + '.tmp');
  await writeFile(temp, JSON.stringify(rows), { mode: 0o600 });
  await rename(temp, file);
}

// null = probe failed. If every independent target failed, the monitor may be offline.
// A gap in sampling cannot confirm either an outage or recovery.
export function summarize(rows, now = Date.now()) {
  const samples = rows.filter(row => row.at >= now - retention && row.at <= now);
  const last = samples.at(-1);
  if (!last) return null;
  const stale = now - last.at >= interval * 2;
  const incidents = [];
  const checks = services.map(id => {
    let previousFailure = null;
    let incident = null;
    let passed = 0;
    let total = 0;
    let state = 'unknown';
    for (const { at, results } of samples) {
      const missing = results[id] === undefined || services.every(key => results[key] == null);
      if (missing || (previousFailure && at - previousFailure > interval * 1.5)) {
        previousFailure = null;
        incident = null;
      }
      if (missing) {
        state = 'unknown';
        continue;
      }
      const ok = results[id] !== null;
      if (at > now - day) {
        total++;
        if (ok) passed++;
      }
      if (ok) {
        if (incident) incident.recoveredAt = at;
        previousFailure = null;
        incident = null;
        state = 'up';
      } else {
        if (previousFailure && !incident) {
          incident = { id, startedAt: previousFailure, lastFailedAt: at, recoveredAt: null };
          incidents.push(incident);
        }
        if (incident) incident.lastFailedAt = at;
        state = incident ? 'down' : 'retrying';
        previousFailure = at;
      }
    }
    return { id, state: stale ? 'unknown' : state, ms: stale ? null : last.results[id] ?? null, passed, total };
  });
  return {
    checkedAt: last.at,
    stale,
    startedAt: samples[0].at,
    checks,
    incidents: incidents.sort((a, b) => b.lastFailedAt - a.lastFailedAt).slice(0, 10),
  };
}
