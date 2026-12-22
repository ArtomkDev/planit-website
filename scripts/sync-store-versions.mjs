import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const bundleId = 'com.artomk.planit';
const appleId = 6844766017;
const snapshot = new URL('../src/content/store-versions.json', import.meta.url);

function readListing(platform, data) {
  let version, date;
  if (platform === 'ios') {
    const app = data.results?.find(item => item.trackId === appleId && item.bundleId === bundleId);
    version = app?.version;
    if (typeof app?.currentVersionReleaseDate === 'string') date = new Date(app.currentVersionReleaseDate);
  } else if (platform === 'android') {
    const chunk = data.match(/key: 'ds:5', hash: '\d+', data:(.*?), sideChannel: /)?.[1];
    const listing = chunk && JSON.parse(chunk)?.[1]?.[2];
    if (listing?.[77]?.[0] !== bundleId) throw new Error('Invalid Google Play listing.');
    version = listing[140]?.[0]?.[0]?.[0];
    const timestamp = listing[145]?.[0]?.[1]?.[0];
    if (Number.isSafeInteger(timestamp)) date = new Date(timestamp * 1000);
  }
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Cannot verify PlanIt version.');
  if (!Number.isFinite(date?.getTime())) throw new Error('Invalid store date.');
  return { platform, version, date: date.toISOString().slice(0, 10) };
}

export function parseVersions(lookup, html) {
  return { ios: readListing('ios', lookup).version, android: readListing('android', html).version };
}

export function updatePlatform(previous, platform, data, now = new Date()) {
  const entry = readListing(platform, data);
  const today = now.toISOString().slice(0, 10);
  if (entry.date < '2020-01-01' || entry.date > today) throw new Error('Invalid store date.');
  const history = [...previous.history];
  const latest = history.find(item => item.platform === platform);
  if (latest?.version !== entry.version) {
    const versionOrder = latest && entry.version.localeCompare(latest.version, 'en', { numeric: true });
    if (latest && (entry.date < latest.date || versionOrder <= 0)) throw new Error('Store returned an older release.');
    history.unshift(entry);
    history.sort((a, b) => b.date.localeCompare(a.date));
  }
  const checkedOn = typeof previous.checkedOn === 'string'
    ? { ios: previous.checkedOn, android: previous.checkedOn } : { ...previous.checkedOn };
  checkedOn[platform] = today;
  return { ...previous, checkedOn, [platform]: entry.version, history };
}

export function nextSnapshot(previous, lookup, html, now = new Date()) {
  return updatePlatform(updatePlatform(previous, 'ios', lookup, now), 'android', html, now);
}

async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${new URL(url).host} returned HTTP ${response.status}`);
  return response;
}

async function syncVersions() {
  let versions = JSON.parse(await readFile(snapshot, 'utf8'));
  const platforms = ['ios', 'android'];
  const results = await Promise.allSettled([
    request(`https://itunes.apple.com/lookup?id=${appleId}&country=ua`).then(response => response.json()),
    request(`https://play.google.com/store/apps/details?id=${bundleId}&hl=en&gl=UA`).then(response => response.text()),
  ]);
  for (const [index, result] of results.entries()) {
    const platform = platforms[index];
    try {
      if (result.status === 'rejected') throw result.reason;
      versions = updatePlatform(versions, platform, result.value);
      console.log('[versions]', platform, versions[platform], versions.checkedOn[platform]);
    } catch (error) {
      console.error('[versions]', platform, 'Keeping last verified listing.', error.message, error.cause?.message ?? '');
      process.exitCode = 1;
    }
  }
  await writeFile(snapshot, JSON.stringify(versions, null, 2) + '\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await syncVersions();
