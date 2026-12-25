import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile('src/components/ui/Loaders.module.css', 'utf8');

test('Blym, his ball and his drooping rays have matching points, so the browser can flow one into the other', () => {
  const points = Object.fromEntries([...css.matchAll(/--([a-z-]+): polygon\(([^)]+)\)/g)]
    .map(([, name, list]) => [name, list.split(',').map(point => point.trim())]));
  assert.deepEqual(Object.keys(points).sort(), ['body-ball', 'body-sad', 'body-star', 'edge-ball', 'edge-star']);
  for (const list of Object.values(points)) {
    for (const point of list) assert.match(point, /^\d+(\.\d+)?% \d+(\.\d+)?%$/);
  }
  assert.equal(points['body-star'].length, points['body-ball'].length);
  assert.equal(points['body-star'].length, points['body-sad'].length);
  assert.equal(points['edge-star'].length, points['edge-ball'].length);
});
