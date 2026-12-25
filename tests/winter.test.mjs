import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile('src/lib/winter-script.ts', 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
function load(mode) {
  const winter = {};
  new Function('exports', 'process', outputText)(winter, { env: { NEXT_PUBLIC_WINTER: mode } });
  return winter;
}

test('the winter setting follows the calendar, stays on or stays off, before and after first paint', () => {
  const winterMonths = { auto: [11, 0, 1], on: [...Array(12).keys()], off: [] };
  for (const [mode, months] of [...Object.entries(winterMonths), [undefined, winterMonths.auto], ['', winterMonths.auto]]) {
    const winter = load(mode);
    for (let month = 0; month < 12; month++) {
      const date = new Date(2027, month, 15);
      assert.equal(winter.isWinter(date), months.includes(month));
      const classes = new Set();
      new Function('Date', 'document', winter.winterInitializationScript)(
        function () { return date; }, { documentElement: { classList: classes } });
      assert.equal(classes.has('winter'), months.includes(month));
    }
  }
  assert.throws(() => load('false'), /auto, on or off/);
});
