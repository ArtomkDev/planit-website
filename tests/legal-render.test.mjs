import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import * as parse5 from 'parse5';

const source = await readFile('src/components/legal/render-legal.ts', 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const api = {};
new Function('exports', 'require', outputText)(api, module =>
  module === 'parse5' ? parse5 : { APP_URL: 'https://app.planitflow.com' });

function render(body) {
  return api.renderLegalHtml('export const legalMetadata = {};\n' + body,
    { locale: 'uk', summary: '<strong>Plain text</strong>' }, n => 'Table ' + n, 'Move sideways');
}

test('static legal HTML serializes text, localizes document links and keeps public anchors', () => {
  const html = render('<section id="notice"><p>{legalMetadata.summary}</p><a href="./privacy#rights">Rights</a></section>');
  assert.match(html, /&lt;strong&gt;Plain text&lt;\/strong&gt;/);
  assert.match(html, /href="\/uk\/wiki\/privacy#rights"/);
  assert.match(html, /id="notice"/);
  assert.match(render('<div className="table-scroll"><table></table></div>'), /role="region" aria-label="Table 1"/);
});

test('unapproved legal markup stops the export', () => {
  for (const markup of [
    '<script>void 0</script>', '<a href="javascript:void(0)">link</a>',
    '<a href="data:text/plain,test">link</a>', '<p onclick="handler()">text</p>',
    '<p className="unsupported">text</p>',
  ]) assert.throws(() => render(markup));
});
