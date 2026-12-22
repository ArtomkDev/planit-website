import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const bundleId = 'com.artomk.planit';
const appleId = 6844766017;
const snapshot = new URL('../src/content/store-versions.json', import.meta.url);

function parseListings(lookup, html) {
  const app = lookup.results?.find(item => item.trackId === appleId && item.bundleId === bundleId);
  // Play embeds listing data in the page. Check the package and field shape before accepting it.
  const chunk = html.match(/key: 'ds:5', hash: '\d+', data:(.*?), sideChannel: /)?.[1];
  const listing = chunk && JSON.parse(chunk)?.[1]?.[2];
  const ios = app?.version;
  const android = listing?.[140]?.[0]?.[0]?.[0];
  if (listing?.[77]?.[0] !== bundleId || ![ios, android].every(value =>
    typeof value === 'string' && /^\d+\.\d+\.\d+$/.test(value)
  )) throw new Error('Could not verify both PlanIt listings.');
  return { ios, android, iosDate: app.currentVersionReleaseDate, androidTime: listing[145]?.[0]?.[1]?.[0] };
}

export function parseVersions(lookup, html) {
  const { ios, android } = parseListings(lookup, html);
  return { ios, android };
}

export function nextSnapshot(previous, lookup, html, now = new Date()) {
  const { ios, android, iosDate, androidTime } = parseListings(lookup, html);
  const checkedOn = now.toISOString().slice(0, 10);
  const history = [...previous.history];
  function record(platform, version, released) {
    const date = released.toISOString().slice(0, 10);
    if (date < '2020-01-01' || date > checkedOn) throw new Error('Invalid store date.');
    const latest = history.find(entry => entry.platform === platform);
    if (latest?.version === version) return;
    if (latest && (date < latest.date || history.some(entry => entry.platform === platform && entry.version === version))) {
      throw new Error('Store returned an older release.');
    }
    history.unshift({ platform, version, date });
  }
  if (typeof iosDate !== 'string' || !Number.isSafeInteger(androidTime)) throw new Error('Missing store date.');
  record('ios', ios, new Date(iosDate));
  record('android', android, new Date(androidTime * 1000));
  history.sort((a, b) => b.date.localeCompare(a.date));
  return { checkedOn, ios, android, history };
}

async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`${new URL(url).host} returned HTTP ${response.status}`);
  return response;
}

async function syncVersions() {
  let versions;
  try {
    const [lookup, html] = await Promise.all([
      request(`https://itunes.apple.com/lookup?id=${appleId}&country=ua`).then(response => response.json()),
      request(`https://play.google.com/store/apps/details?id=${bundleId}&hl=en&gl=UA`).then(response => response.text()),
    ]);
    versions = nextSnapshot(JSON.parse(await readFile(snapshot, 'utf8')), lookup, html);
  } catch (error) {
    console.warn(`[versions] Keeping the previous dated snapshot. ${error.message}`);
    return;
  }
  await writeFile(snapshot, JSON.stringify(versions, null, 2) + '\n');
  console.log('[versions]', versions.checkedOn, versions.ios, versions.android);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await syncVersions();
