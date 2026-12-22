import test from 'node:test';
import assert from 'node:assert/strict';
import { nextSnapshot, parseVersions, updatePlatform } from '../scripts/sync-store-versions.mjs';

const bundleId = 'com.artomk.planit';
const lookup = { results: [{ trackId: 6844766017, bundleId, version: '0.2.9', currentVersionReleaseDate: '2026-12-10T05:29:01Z' }] };

function play(packageName, version) {
  const listing = [];
  listing[145] = [['Nov 8, 2026', [1794157932, 0]]];
  listing[77] = [packageName];
  listing[140] = [[[version]]];
  const data = JSON.stringify([null, [null, null, listing]]);
  return `AF_initDataCallback({key: 'ds:5', hash: '10', data:${data}, sideChannel: {}});`;
}

test('read separate release numbers only for the two PlanIt listings', () => {
  const html = play(bundleId, '0.2.5');
  assert.deepEqual(parseVersions(lookup, html), { ios: '0.2.9', android: '0.2.5' });
  assert.throws(() => parseVersions({results: []}, html));
  assert.throws(() => parseVersions(lookup, play('other.app', '1.0.0')));
  assert.throws(() => parseVersions(lookup, play(bundleId, 'varies')));
  assert.throws(() => parseVersions(lookup, '<html>1.2.3</html>'));
});

test('store sync retains separate histories, newest first, without duplicates or guessed dates', () => {
  const now = new Date('2026-12-15');
  const html = play(bundleId, '0.2.5');
  const snapshot = nextSnapshot({ history: [] }, lookup, html, now);
  assert.deepEqual(snapshot.history.map(entry => entry.date), ['2026-12-10', '2026-11-08']);
  assert.deepEqual(nextSnapshot(snapshot, lookup, html, now), snapshot);
  const newer = { results: [{ ...lookup.results[0], version: '0.2.10', currentVersionReleaseDate: '2026-12-14' }] };
  const updated = nextSnapshot(snapshot, newer, html, now);
  assert.deepEqual(updated.history.map(entry => entry.version), ['0.2.10', '0.2.9', '0.2.5']);
  assert.throws(() => nextSnapshot(updated, lookup, html, now));
  assert.throws(() => nextSnapshot(snapshot, lookup, html.replace('1794157932', 'null'), now));
});

test('one verified platform can advance independently of a failed or stale listing', () => {
  const snapshot = nextSnapshot({ history: [] }, lookup, play(bundleId, '0.2.5'), new Date('2026-12-15'));
  const current = new Date('2026-12-22');
  const newer = { results: [{ ...lookup.results[0], version: '0.3.0', currentVersionReleaseDate: '2026-12-16' }] };
  const ios = updatePlatform(snapshot, 'ios', newer, current);
  assert.throws(() => updatePlatform(ios, 'android', '<html>unavailable</html>', current));
  assert.equal(ios.android, snapshot.android);
  assert.deepEqual(ios.checkedOn, { ios: '2026-12-22', android: '2026-12-15' });
  assert.deepEqual(ios.history.slice(1), snapshot.history);
  assert.throws(() => updatePlatform(ios, 'ios', { results: [{ ...newer.results[0], version: '0.2.8' }] }, current));
  const android = updatePlatform(snapshot, 'android', play(bundleId, '0.2.6'), current);
  assert.equal(android.ios, snapshot.ios);
  assert.deepEqual(android.checkedOn, { ios: '2026-12-15', android: '2026-12-22' });
});
