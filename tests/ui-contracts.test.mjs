import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

async function loadModule(path) {
  const source = await readFile(path, 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop:true } });
  const compiledModule = {exports:{}};
  new Function('exports','require','module','process',outputText)(compiledModule.exports,createRequire(resolve(path)),compiledModule,process);
  return compiledModule.exports;
}
const { buildLocaleUrl, resolveSiteUrl, mobileStoreUrl } = await loadModule('src/lib/site.ts');
const { createMarketingEvent, dispatchMarketingEvent } = await loadModule('src/lib/marketing-events.ts');
const { getReadableCardStyle, contrastRatio } = await loadModule('src/lib/card-contrast.ts');
const { fromHex, toHex, gradientAngle } = await loadModule('src/lib/demo-color.ts');
const { createConsentGate, analyticsOnlyConsent, deniedConsent, isAnalyticsPage } = await loadModule('src/lib/analytics-consent.ts');
const { parseCookiePreference } = await loadModule('src/lib/cookie-preferences.ts');

test('download chooses the PlanIt store for a phone or iPad and leaves desktop visitors on the page', () => {
  const apple = 'https://apps.apple.com/app/id6844766017';
  const play = 'https://play.google.com/store/apps/details?id=com.artomk.planit';
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Version/17.0 Safari/605.1.15';
  assert.equal(mobileStoreUrl('Mozilla/5.0 (Linux; Android 14; Pixel 8)', 5), play);
  assert.equal(mobileStoreUrl('Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X)', 5), apple);
  assert.equal(mobileStoreUrl('Mozilla/5.0 (iPad; CPU OS 16_4 like Mac OS X)', 5), apple);
  assert.equal(mobileStoreUrl(mac, 5), apple);
  assert.equal(mobileStoreUrl(mac, 0), null);
  assert.equal(mobileStoreUrl('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10), null);
  assert.equal(mobileStoreUrl('', 0), null);
});

test('website identity uses the production domain and rejects ambiguous configured origins', () => {
  assert.equal(resolveSiteUrl(), 'https://planitflow.com');
  assert.equal(resolveSiteUrl(' https://example.com/ '), 'https://example.com');
  for (const invalid of ['http://example.com', 'https://example.com/app', 'https://example.com?locale=uk', 'https://example.com#top', 'https://user:secret@example.com']) assert.throws(() => resolveSiteUrl(invalid));
});

test('marketing events only accept known categories and never accept user content or URLs', () => {
  assert.deepEqual(createMarketingEvent('cta_click', {platform:'web', placement:'top'}), {name:'cta_click', parameters:{platform:'web', placement:'top'}});
  for (const feature of ['tasks', 'scan', 'assistant', 'week', 'orbit', 'reminder']) {
    assert.ok(createMarketingEvent('demo_interaction', {feature}));
  }
  assert.ok(createMarketingEvent('faq_open', {question:'price'}));
  for (const [name, parameters] of [['cta_click',{platform:'web',placement:'top',email:'private@example.test'}],['demo_interaction',{feature:'My private class'}],['faq_open',{question:'https://example.test/token'}],['constructor',{}],['unknown',{}]]) assert.equal(createMarketingEvent(name,parameters),null);
});

test('marketing dispatch checks consent before connecting and again after async initialization', async () => {
  const event=createMarketingEvent('cta_click',{platform:'android',placement:'platforms'});
  let allowed=false, connections=0, sent=0;
  const connection={isAllowed:()=>allowed, connect:async()=>{connections++;return {};},send:()=>{sent++;}};
  assert.equal(await dispatchMarketingEvent(event,connection),false);
  assert.equal(connections,0);
  allowed=true;
  assert.equal(await dispatchMarketingEvent(event,{...connection,connect:async()=>{allowed=false;return {};}}),false);
  assert.equal(sent,0);
  allowed=true;
  assert.equal(await dispatchMarketingEvent(event,connection),true);
  assert.equal(sent,1);
  assert.equal(await dispatchMarketingEvent({...event,parameters:{...event.parameters,content:'private'}},connection),false);
  assert.equal(sent,1);
});

test('cookie preferences renew after twelve months and reject invalid stored values', () => {
  const now = Date.parse('2026-10-13T12:00:00Z');
  const value = updatedAt => JSON.stringify({choice:'accepted', updatedAt});
  assert.equal(parseCookiePreference(value('2026-10-12T12:00:00Z'), now), 'accepted');
  assert.equal(parseCookiePreference(value('2025-10-12T12:00:00Z'), now), null);
  for (const invalid of ['accepted', '{}', '{', value('invalid'), value('2026-10-14T12:00:00Z')]) assert.equal(parseCookiePreference(invalid, now), null);
});

test('locale switch preserves feature anchors and ordinary query values', () => {
  assert.equal(buildLocaleUrl('/uk', '?source=footer', '#feature-appearance', 'en'), '/en?source=footer#feature-appearance');
  assert.equal(buildLocaleUrl('/uk/wiki/privacy', '', '#rights', 'en'), '/en/wiki/privacy#rights');
});
test('locale switch retains action code and updates nested continuation language', () => {
  const result = new URL(buildLocaleUrl('/uk/auth/action', '?mode=resetPassword&oobCode=test-code&continueUrl=https%3A%2F%2Fplanit-demo.web.app%2F%3Flang%3Duk', '', 'en'), 'https://example.test');
  assert.equal(result.pathname, '/en/auth/action');
  assert.equal(result.searchParams.get('oobCode'), 'test-code');
  assert.equal(result.searchParams.get('lang'), 'en');
  assert.equal(new URL(result.searchParams.get('continueUrl')).searchParams.get('lang'), 'en');
});
test('malformed continuation is preserved for the action validator', () => {
  const result = new URL(buildLocaleUrl('/uk/auth/action', '?continueUrl=invalid', '', 'en'), 'https://example.test');
  assert.equal(result.searchParams.get('continueUrl'), 'invalid');
});
test('pending analytics bootstrap cannot grant consent after rejection', async () => {
  const gate = createConsentGate();
  assert.equal(gate.canGrant(), false);
  gate.update('accepted');
  const delayedBootstrap = Promise.resolve().then(() => gate.canGrant());
  gate.update('rejected');
  assert.equal(await delayedBootstrap, false);
  gate.update('accepted');
  assert.equal(gate.canGrant(), true);
});
test('analytics consent never grants advertising permissions', () => {
  assert.equal(analyticsOnlyConsent.analytics_storage, 'granted');
  for (const key of ['ad_storage','ad_user_data','ad_personalization']) assert.equal(analyticsOnlyConsent[key], 'denied');
  assert.equal(deniedConsent.analytics_storage, 'denied');
});

test('analytics is restricted to marketing homepages, excluding legal and account pages', () => {
  for (const route of ['/uk','/en','/uk/']) assert.equal(isAnalyticsPage(route),true);
  for (const route of ['/','/uk/wiki','/en/wiki/privacy','/uk/auth/action','/auth/action','/uk/missing']) assert.equal(isAnalyticsPage(route),false);
});
test('the spectrum preserves exact RGB colours, including the hue on grey and black', () => {
  for (const hex of ['#000000','#ffffff','#808080','#990000','#ff0099','#abc123','#0131ad','#ffe0ae','#2afe00']) {
    assert.equal(toHex(fromHex(hex)), hex);
  }
  assert.equal(fromHex('#000000', 150).h, 150);
  assert.equal(fromHex('#ffffff', 240).h, 240);
  assert.equal(toHex({ h: 360, s: 1, v: 1 }), '#ff0000');
  assert.equal(toHex({ h: 180, s: 1, v: 1 }), '#00ffff');
});

test('the angle control attracts near quarter turns without losing the last degree', () => {
  assert.equal(gradientAngle(45, false), 45);
  assert.equal(gradientAngle(92, false), 90);
  assert.ok(gradientAngle(95, false) < 95);
  assert.equal(gradientAngle(174, true), 180);
  assert.equal(gradientAngle(277, true), 277);
  assert.equal(gradientAngle(359, true), 359);
});

test('card text remains readable across bright, dark, and mixed gradients', () => {
  const pairs = [['#4facfe','#00f2fe'],['#000000','#ffffff'],['#ec4899','#f97316'],['#3B82F6','#3B82F6'],['#111827','#111827']];
  const rgb = color => [1,3,5].map(offset => parseInt(color.slice(offset,offset+2),16));
  for (const colors of pairs) {
    const {textColor,scrimOpacity} = getReadableCardStyle(colors);
    const start = rgb(colors[0]), end = rgb(colors[1]);
    for (let index=0; index<=100; index++) {
      const background = '#'+start.map((value,component)=>Math.round((value+(end[component]-value)*index/100)*(1-scrimOpacity)).toString(16).padStart(2,'0')).join('');
      assert.ok(contrastRatio(textColor,background)>=4.5, `${colors} at ${index}%`);
    }
  }
  assert.equal(getReadableCardStyle(['hsl(180 100% 75%)','hsl(200 100% 80%)']).textColor, '#111827');
});
test('legal manifest matches all served documents and placeholders', async () => {
  const manifest=JSON.parse(await readFile('public/content/legal/manifest.json','utf8'));
  for (const [locale,localized] of Object.entries(manifest.locales)) {
    assert.deepEqual(Object.keys(localized.documents).sort(), ['cookies','delete','licenses','privacy','provider','terms'], locale);
    for (const [slug,entry] of Object.entries(localized.documents)) {
      for (const [pathKey,hashKey] of [['path','sha256'],['loadingPath','loadingSha256']]) {
        const content=await readFile('public'+entry[pathKey]);
        assert.equal(createHash('sha256').update(content).digest('hex'),entry[hashKey],slug+' '+pathKey);
      }
    }
  }
  assert.deepEqual(manifest.documents,manifest.locales.en.documents);
  assert.equal(manifest.version,createHash('sha256').update(JSON.stringify(manifest.locales)).digest('hex').slice(0,16));
});
test('Ukrainian legal translations match their English source revisions', async () => {
  const manifest=JSON.parse(await readFile('public/content/legal/manifest.json','utf8'));
  for (const [slug,entry] of Object.entries(manifest.locales.uk.documents)) {
    const source=await readFile('public'+manifest.locales.en.documents[slug].path,'utf8');
    assert.equal(entry.metadata.translationSourceHash,createHash('sha256').update(source.replace(/\r\n/g,'\n')).digest('hex'),slug);
    assert.equal(entry.metadata.slug,slug);
    assert.equal(entry.path,`/content/legal/uk/${slug}.mdx`);
  }
});
test('translations expose the same message keys in both languages', async () => {
  const keys=(value,prefix='')=>Object.entries(value).flatMap(([key,item])=>item && typeof item==='object' && !Array.isArray(item) ? keys(item,prefix+key+'.') : [prefix+key]).sort();
  const en=JSON.parse(await readFile('src/i18n/locales/en.json','utf8'));
  const uk=JSON.parse(await readFile('src/i18n/locales/uk.json','utf8'));
  assert.deepEqual(keys(uk),keys(en));
});

test('secondary and feedback text tokens meet contrast requirements in both themes', async () => {
  const css=await readFile('src/app/globals.css','utf8');
  for (const block of [css.match(/:root\s*\{([\s\S]*?)\}/)[1],css.match(/\.dark\s*\{([\s\S]*?)\}/)[1]]) {
    const tokens=Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*(#[\da-f]{6})/gi)].map(match=>[match[1],match[2]]));
    for (const role of ['--site-muted','--site-soft','--site-success','--site-error','--brand-strong']) {
      for (const background of ['--site-bg','--site-surface']) assert.ok(contrastRatio(tokens[role],tokens[background])>=4.5,role+' on '+background);
    }
  }
});

const { nextStudyDay, makeSlots, slots, classState, getDateKey, cycleDay, exampleEndTimes } = await loadModule('src/lib/demo-schedule.ts');

test('automatic day follows local class endings, weekends, year and both weeks', () => {
  for (const [at, expected, week] of [
    ['2026-12-28T08:59', '2026-12-28', 0],
    ['2026-12-29T10:30', '2026-12-29', 0],
    ['2026-12-30T12:09:59', '2026-12-30', 0],
    ['2026-12-30T12:10', '2026-12-31', 0],
    ['2027-01-01T13:50', '2027-01-04', 1],
    ['2027-01-03T14:00', '2027-01-04', 1],
    ['2027-01-08T12:10', '2027-01-11', 0],
    ['2026-03-27T23:59', '2026-03-30', 1],
    ['2026-10-23T23:59', '2026-10-26', 1],
  ]) {
    const selected = nextStudyDay(new Date(at), exampleEndTimes);
    assert.equal(getDateKey(selected), expected, at);
    assert.equal(cycleDay(selected).week, week, at);
  }
  const now = new Date(2026, 11, 28, 17);
  assert.equal(getDateKey(nextStudyDay(now, () => [])), '2026-12-28');
  assert.equal(getDateKey(nextStudyDay(now, date => date.getDate() === 11 ? [600] : [])), '2027-01-11');
});

test('the schedule editor respects custom timing and wraps at the selected cycle length', () => {
  const early = makeSlots({ start: 480, duration: 60, pause: 5 });
  const monday = new Date(2026, 8, 7, 10, 5);
  const custom = date => exampleEndTimes(date, early);
  assert.deepEqual(custom(monday), [540, 605]);
  assert.equal(getDateKey(nextStudyDay(monday, custom)), '2026-09-08');
  assert.equal(getDateKey(nextStudyDay(monday, exampleEndTimes)), '2026-09-07');
  for (const length of [1, 2, 3, 4]) {
    for (let week = -1; week <= length; week++) {
      const date = new Date(2026, 8, 7 + week * 7, 9);
      assert.equal(cycleDay(date, length).week, (week + length) % length);
      assert.equal(exampleEndTimes(date, early, length).length, 2);
    }
  }
});

test('elapsed classes, countdown and exact boundaries use the selected calendar date', () => {
  const date = new Date(2026, 11, 28, 12);
  const state = (hour, minute, day = 28) => classState(slots[0], date, new Date(2026, 11, day, hour, minute, 59));
  assert.equal(state(8, 59).isActive, false);
  assert.equal(state(9, 0).remaining, 90);
  assert.equal(state(9, 45).progress, .5);
  assert.equal(state(10, 29).remaining, 1);
  assert.equal(state(10, 30).isPast, true);
  assert.equal(state(10, 30).isActive, false);
  assert.equal(state(9, 5, 27).isPast, false);
  assert.equal(state(9, 5, 29).isPast, true);
});

test('ink can require a different foreground than the base gradient alone', () => {
  const readable = getReadableCardStyle(['#ffffff', '#ffeeff', '#000000']);
  assert.equal(readable.textColor, '#ffffff');
  assert.ok(readable.scrimOpacity > 0);
});
