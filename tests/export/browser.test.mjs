import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import test from 'node:test';
import { chromium } from 'playwright-core';

const executablePath = process.env.PLANIT_CHROMIUM || chromium.executablePath();
const skip = !process.env.PLANIT_CHROMIUM && !existsSync(executablePath)
  ? 'Install Chromium with npx playwright-core install chromium or set PLANIT_CHROMIUM.' : false;
const site = 'http://127.0.0.1:4176';
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const qrReader = createRequire(import.meta.url).resolve('jsqr');
const storageKey = 'planit-cookie-consent';
const view = { width: 360, height: 640 };
const docs = { privacy: 'rights', terms: 'ads', cookies: 'manage', licenses: 'inventory', provider: 'registration', delete: 'on-website' };

async function open(page, path) {
  const response = await page.goto(site + path);
  assert.equal(response.status(), path.endsWith('/missing') ? 404 : 200, path);
  await page.evaluate(() => document.fonts.ready);
}

// Decode the painted pixels, including any overlays.
async function decodeQr(page, png) {
  await page.addScriptTag({ path: qrReader });
  return page.evaluate(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const { width, height } = image;
    const ctx = new OffscreenCanvas(width, height).getContext('2d');
    ctx.drawImage(image, 0, 0);
    return window.jsQR(ctx.getImageData(0, 0, width, height).data, width, height)?.data;
  }, 'data:image/png;base64,' + png);
}

async function checkTarget(page, id) {
  await page.waitForFunction(id => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top >= 64 && top < 180;
  }, id);
}

// On a phone the long forms of the demos are folded.
async function openEditors(page) {
  const folded = page.locator('[data-open-editor][aria-expanded=false]:visible');
  await folded.first().waitFor();
  while (await folded.count()) await folded.first().click();
}

async function checkAccessibility(page) {
  await page.addScriptTag({ path: axe });
  const issues = await page.evaluate(async () => {
    const result = await window.axe.run({ runOnly: { type: 'rule', values: [
      'heading-order', 'color-contrast', 'scrollable-region-focusable', 'button-name', 'link-name',
    ] } });
    return result.violations.map(v => [v.id, v.nodes.map(node => node.target)]);
  });
  assert.deepEqual(issues, []);
}

test('browser regressions in the static export', { skip, timeout: 240000 }, async t => {
  const server = spawn(process.execPath, ['scripts/serve-static-export.mjs', '4176'], { stdio: ['ignore', 'pipe', 'inherit'] });
  t.after(() => server.kill());
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('Preview failed to start'); })]);
  const browser = await chromium.launch({ executablePath, args: ['--disable-dev-shm-usage', '--disable-gpu'] });
  t.after(() => browser.close());
  async function scenario(name, locale, run, options = {}) {
    await t.test(locale + ' ' + name, async () => {
      const context = await browser.newContext({ locale, reducedMotion: 'reduce', viewport: view, ...options });
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      // No analytics, account or store requests leave the test browser.
      await page.route('**/*', route => route.request().url().startsWith(site + '/') ? route.continue() : route.abort());
      try {
        await run(page, '/' + locale);
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    });
  }

  for (const locale of ['uk', 'en']) {
    const messages = JSON.parse(await readFile('src/i18n/locales/' + locale + '.json', 'utf8'));
    await scenario('Orbit shows the regional total with tax independently of the page language', locale, async (p, base) => {
      const amount = locale === 'en' ? '89.99 ₴' : '$1.99';
      await p.route('https://api.paddle.com/pricing-preview', route => {
        const request = route.request();
        const body = request.postDataJSON();
        assert.deepEqual(Object.keys(body), ['items']);
        assert.equal(body.items.length, 1);
        const [{ price_id: id, quantity }] = body.items;
        assert.match(id, /^pri_[a-z0-9]+$/);
        assert.equal(quantity, 1);
        assert.ok(request.headers()['paddle-clienttoken'].startsWith('live_'));
        return route.fulfill({ json: { data: { details: { line_items: [
          { price: { id }, formatted_totals: { subtotal: '74.99 ₴', total: amount } },
        ] } } } });
      });
      const price = p.locator('[data-orbit-price]');
      await open(p, base + '/orbit');
      await price.first().filter({ hasText: amount }).waitFor();
      assert.ok((await price.first().innerText()).includes(messages.Orbit.period));
      await price.last().scrollIntoViewIfNeeded();
      await price.last().filter({ hasText: amount }).waitFor();
      assert.equal(await price.last().innerText(), amount);
      await open(p, base + '/getting-started');
      await price.scrollIntoViewIfNeeded();
      await price.filter({ hasText: amount }).waitFor();
      await open(p, base);
      await p.locator('[data-faq="price"] summary').click();
      await p.locator('[data-faq="price"][open] a').scrollIntoViewIfNeeded();
      await price.filter({ hasText: amount }).waitFor();
    });

    await scenario('eight different QR patterns lead to the same download', locale, async (p, base) => {
      await open(p, base + '/download');
      const code = p.getByRole('img', { name: messages.Download.codeAlt });
      const copy = p.getByRole('button', { name: messages.Download.copy, exact: true });
      assert.equal(await code.isVisible(), false);
      assert.equal(await copy.isVisible(), false);
      await p.setViewportSize({ width: 1024, height: 768 });

      const images = new Set();
      for (let visit = 0; visit < 8; visit++) {
        if (visit) await p.reload();
        await p.locator('[data-mask]').waitFor();
        await copy.waitFor();
        if (locale === 'uk') {
          assert.equal(await code.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
        } else {
          await p.waitForFunction(el => el.getAnimations({ subtree: true }).every(a => a.playState === 'finished'), await code.elementHandle());
        }
        const png = (await code.screenshot()).toString('base64');
        images.add(png);
        const url = await decodeQr(p, png);
        assert.equal(url, 'https://planitflow.com/download');
        await p.getByText(url, { exact: true }).waitFor();
      }
      assert.equal(images.size, 8);
    }, locale === 'en' ? { reducedMotion: 'no-preference', colorScheme: 'dark' } : {});

    await scenario('legacy links keep the selected language, query and fragment', locale, async (p, base) => {
      const other = locale === 'uk' ? 'en' : 'uk';
      await open(p, '/' + other + '?src=help#assistant');
      await p.locator('#cookie-consent-title').waitFor();
      await p.locator('header a[hreflang="' + locale + '"]').click();
      await p.waitForURL(site + base + '?src=help#assistant');
      await checkTarget(p, 'assistant');
      const manifest = p.waitForResponse(site + '/content/legal/manifest.json');
      await p.goto(site + '/privacy');
      await p.waitForURL(site + '/en/wiki/privacy');
      await manifest;
      assert.equal(await p.evaluate(() => localStorage.getItem('planit:locale')), locale);
      await p.goto(site + '/wiki/index.html?src=help#ads');
      await p.waitForURL(site + base + '/wiki/terms?src=help#ads');
      await p.locator('#ads').waitFor();
    });

    await scenario('first visit, keyboard, cookie controls and mobile support', locale, async (p, base) => {
      await open(p, base + '#features');
      const panel = p.locator('#cookie-consent-title');
      await panel.waitFor();
      await checkTarget(p, 'features');
      await p.evaluate(() => scrollTo(0, 0));
      const links = p.locator('[data-hero-actions] a:visible');
      const orbit = p.locator('#top a[href="' + base + '/orbit"]');
      const assistant = p.locator('#top a[href="#assistant"]');
      const targets = () => links.evaluateAll(list => list.map(link => new URL(link.href).host + new URL(link.href).pathname));
      assert.deepEqual(await targets(), ['app.planitflow.com/', 'apps.apple.com/app/id6844766017', 'play.google.com/store/apps/details']);
      assert.ok((await orbit.innerText()).includes(messages.Hero.trial));
      for (const viewport of [{ width: 320, height: 640 }, view, { width: 1366, height: 650 }]) {
        await p.setViewportSize(viewport);
        // Apple: one App Store badge per layout, first, at least 40 px high. Google: its badge is no smaller.
        const [apple, google, ...others] = await p.locator('[data-store-badge]:visible').evaluateAll(list => list.map(link => {
          const { x, right, height } = link.firstElementChild.getBoundingClientRect();
          return { platform: link.dataset.storeBadge, x, right, height };
        }));
        assert.deepEqual([apple.platform, google.platform, others.length], ['ios', 'android', 0]);
        assert.ok(apple.height >= 40 && google.height >= apple.height - 0.1, JSON.stringify({ viewport, apple, google }));
        assert.ok(google.x - apple.right >= apple.height / 4 && google.right <= viewport.width, JSON.stringify({ viewport, apple, google }));
        // A phone shows the actions and the app. The second sentence and Orbit join them on a wide screen.
        const [action, sheet, row] = await p.evaluate(() =>
          ['[data-hero-actions]', '#hero-example', '#top a[href$="/orbit"]']
            .map(selector => document.querySelector(selector).getBoundingClientRect().toJSON()));
        const wide = viewport.width >= 768;
        assert.equal(await assistant.isVisible(), wide);
        assert.ok(row.x + row.width <= viewport.width);
        if (wide) {
          assert.ok((await assistant.boundingBox()).height >= 44);
          assert.ok((await assistant.innerText()).includes(messages.Hero.examples.assistant));
          assert.ok(Math.abs(row.x - action.x) < 1 && row.y > action.y + action.height && row.y + row.height <= viewport.height);
          assert.ok(sheet.x > action.x + action.width && sheet.y + sheet.height <= viewport.height);
          assert.deepEqual(await targets(), ['app.planitflow.com/', '127.0.0.1:4176' + base + '/download']);
        } else {
          assert.ok(sheet.y >= action.y + action.height && sheet.y < viewport.height - 80, JSON.stringify({ viewport, action, sheet }));
          assert.ok(row.y >= sheet.y + sheet.height);
        }
        assert.ok(await orbit.evaluate(el => [...el.children].every(child => {
          const box = child.getBoundingClientRect();
          return box.height <= 32 && Math.abs(box.top + box.height / 2 - (el.getBoundingClientRect().top + el.clientHeight / 2)) < 1;
        })));
      }
      for (const viewport of [view, { width: 375, height: 667 }, { width: 720, height: 450 }]) {
        await p.setViewportSize(viewport);
        for (const link of await links.all()) {
          assert.ok(await link.evaluate(el => {
            const r = el.getBoundingClientRect();
            return r.bottom <= innerHeight && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }), JSON.stringify(viewport));
          await link.tap({ trial: true });
        }
      }
      await p.setViewportSize(view);
      await links.first().focus();
      for (const link of (await links.all()).slice(1)) {
        await p.keyboard.press('Tab');
        assert.ok(await link.evaluate(el => el === document.activeElement));
      }
      // The main action and the language stay in the header further down the page.
      for (const width of [320, 360, 430]) {
        await p.setViewportSize({ width, height: 640 });
        await p.locator('#why').scrollIntoViewIfNeeded();
        await p.locator('header').getByRole('link', { name: messages.Navigation.try, exact: true }).waitFor();
        assert.ok(await p.locator('header a[hreflang]').isVisible());
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      }
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await p.locator('header').getByRole('button', { name: messages.Navigation.theme }).waitFor();
      await p.setViewportSize(view);
      const details = p.locator('[aria-controls="cookie-categories"]');
      await details.click();
      await p.keyboard.press('Escape');
      assert.equal(await details.getAttribute('aria-expanded'), 'false');
      await p.getByRole('button', { name: messages.CookieConsent.reject, exact: true }).click();
      await panel.waitFor({ state: 'hidden' });
      await p.locator('#why-title:focus').waitFor();
      const settings = p.locator('footer button');
      await settings.click();
      await p.locator('dialog[open] button:focus').waitFor();
      await p.keyboard.press('Escape');
      await p.locator('footer button:focus').waitFor();
      assert.equal(await p.evaluate(key => JSON.parse(localStorage.getItem(key)).choice, storageKey), 'rejected');
      await p.locator('[aria-controls="mobile-navigation"]').click();
      const groups = p.locator('#mobile-navigation button');
      assert.equal(await groups.count(), 3);
      for (const group of await groups.all()) assert.ok((await group.boundingBox()).y < view.height);
      await p.locator('[aria-controls="mobile-support"]').click();
      for (const suffix of ['#faq', '/status', '/wiki/delete']) {
        const link = p.locator('#mobile-support a[href="' + base + suffix + '"]');
        const rect = await link.boundingBox();
        assert.ok(rect && rect.y + rect.height < view.height);
      }
      await p.locator('#mobile-support a[href$="#faq"]').click();
      await checkTarget(p, 'faq');
      const faq = await p.locator('#faq details').evaluateAll(items => items.map(item =>
        [item.querySelector('summary').textContent, item.querySelector('p').textContent]));
      const structured = await p.locator('script[type="application/ld+json"]').evaluateAll(tags =>
        tags.map(tag => JSON.parse(tag.textContent)).find(data => data['@type'] === 'FAQPage'));
      assert.deepEqual(structured.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), faq);
      await p.locator('[data-faq="price"] summary').click();
      await p.locator('[data-faq="price"] a').click();
      await p.waitForURL(site + base + '/orbit#compare');
      await p.locator('#compare label').last().click();
      const rows = p.locator('#compare tbody tr:visible');
      assert.equal(await rows.count(), 30);
      await rows.nth(15).evaluate(el => el.scrollIntoView());
      const rect = await p.locator('#compare thead').boundingBox();
      assert.ok(rect.y >= 63 && rect.y <= 66);
      await open(p, base + '/getting-started');
      assert.ok((await p.locator('main').innerText()).includes(messages.Orbit.price));
      assert.equal(await p.locator('main section a[href="https://app.planitflow.com"]').count(), 3);
      await p.locator('main nav a[href="#assistant"]').click();
      await checkTarget(p, 'assistant');
      await p.locator('#assistant a[href="https://app.planitflow.com/assistant"]').waitFor();
      await p.locator('main a[href$="/orbit#compare"]').waitFor();
    }, { hasTouch: true });

    await scenario('character names keep their colors, Orbi follows motion preferences and Back restores the story', locale, async (p, base) => {
      await open(p, base + '/characters');
      assert.equal(await p.locator('main h1').textContent(), messages.Navigation.characters);
      const colors = await p.locator('main [data-character]').evaluateAll(nodes => {
        const palette = { sky: {}, page: {} };
        for (const node of nodes) {
          const surface = node.closest('header, article > section:last-child') ? palette.sky : palette.page;
          const name = node.dataset.character;
          const color = getComputedStyle(node).color;
          if (surface[name] && surface[name] !== color) throw new Error('Inconsistent name color for ' + name);
          surface[name] = color;
        }
        return palette;
      });
      for (const palette of Object.values(colors)) assert.equal(new Set(Object.values(palette)).size, 3);
      const portrait = p.locator('#orbi svg[data-state="thinking"]');
      await portrait.scrollIntoViewIfNeeded();
      const picture = p.locator('#orbi img');
      await picture.evaluate(img => img.decode());
      assert.ok(await picture.evaluate(img => img.currentSrc.endsWith('#still')));
      assert.equal(await portrait.evaluate(svg => svg.getAnimations({ subtree: true }).length), 0);
      await p.emulateMedia({ reducedMotion: 'no-preference' });
      await p.waitForFunction(() => document.querySelector('#orbi img').currentSrc.endsWith('#play')
        && document.querySelector('#orbi svg').getAnimations({ subtree: true }).some(a => a.playState === 'running'));
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.locator('main a[href="#story"]').press('Enter');
      await checkTarget(p, 'story');
      await p.locator('main a[href="' + base + '/orbit"]').click();
      await p.locator('#compare').waitFor();
      await p.goBack();
      await p.waitForURL(site + base + '/characters#story');
      await p.getByRole('heading', { name: messages.Characters.orbi.name, exact: true }).waitFor();
    });

    await scenario('floating notice keeps the phone visible and closing it saves no choice', locale, async (p, base) => {
      await open(p, base);
      const notice = p.locator('.floating-cookie');
      const panel = notice.locator('aside');
      const hero = p.locator('#hero-example');
      await panel.waitFor();
      const initial = await hero.boundingBox();
      assert.ok((await panel.boundingBox()).y > initial.y + initial.height);
      const details = panel.locator('[aria-controls=cookie-categories]');
      await details.click();
      await p.keyboard.press('Escape');
      assert.equal(await details.getAttribute('aria-expanded'), 'false');
      await p.keyboard.press('Escape');
      assert.equal(await panel.isVisible(), false);
      assert.equal(await p.evaluate(key => localStorage.getItem(key), storageKey), null);
      await notice.getByRole('button', { name: messages.CookieConsent.title }).click();
      await panel.getByRole('button', { name: messages.CookieConsent.reject, exact: true }).click();
      assert.deepEqual(await hero.boundingBox(), initial);
      assert.equal(await p.evaluate(key => JSON.parse(localStorage.getItem(key)).choice, storageKey), 'rejected');
    }, { viewport: { width: 1440, height: 900 } });

    await scenario('live local time, manual browsing and next study day', locale, async (p, base) => {
      // 10:29 in Kyiv. The class ends one minute later and a ten-minute break starts.
      await p.clock.install({ time: new Date('2026-12-29T08:28:00Z') });
      await p.clock.pauseAt(new Date('2026-12-29T08:29:00Z'));
      await open(p, base);
      const phone = p.locator('#hero-example');
      const days = phone.getByRole('group', { name: messages.Hero.phone.days });
      const selected = days.locator('[aria-pressed=true]');
      const day = () => selected.locator('b').innerText();
      await days.locator('[aria-current=date]').waitFor();
      assert.equal(await day(), '29');
      assert.equal(await selected.getAttribute('aria-current'), 'date');
      const remaining = messages.Hero.preview.activeLabel.replace('{minutes}', '1');
      await phone.locator('[data-class-state=active]').getByText(remaining, { exact: true }).waitFor();
      const widget = p.locator('#why li').first();
      const week = p.locator('[data-demo=week]');
      const subjects = messages.DecorativeCards.subjects;
      await widget.getByText(subjects[1], { exact: true }).waitFor();
      await week.locator('[data-class-state=active]').getByText(subjects[1], { exact: true }).waitFor();
      await p.clock.fastForward(61000);
      await phone.getByText('9:59', { exact: true }).waitFor();
      await widget.getByText(subjects[6], { exact: true }).waitFor();
      await week.getByText('9:59', { exact: true }).waitFor();
      assert.equal(await phone.locator('[data-class-state=past]').count(), 1);
      await p.clock.fastForward(599000);
      await phone.locator('[data-class-state=active]').waitFor();
      await days.getByRole('button').last().press('Enter');
      assert.equal(await day(), '3');
      await p.clock.fastForward(90 * 60000);
      assert.equal(await day(), '3');
      await phone.getByRole('button', { name: messages.Hero.preview.resetDay }).press('Enter');
      assert.equal(await day(), '30');
      assert.equal(await selected.getAttribute('aria-current'), null);
      await p.clock.fastForward(4 * 86400000);
      assert.equal(await day(), '4');
      assert.equal(await days.locator('[aria-current=date]').count(), 0);
    }, { timezoneId: 'Europe/Kyiv' });

    await scenario('schedule scan, assistant drafts, week and plan differences', locale, async (p, base) => {
      // The examples below exercise week one before Monday's first class.
      await p.clock.setFixedTime(new Date('2026-12-28T08:15:00Z'));
      const copy = messages.Hero.examples;
      await open(p, base);
      const preview = p.locator('#hero-example');
      assert.equal(await p.locator('#features article:visible').count(), 4);
      await p.locator('#cookie-consent-title').waitFor();
      const source = index => copy.source.replace('{day}', messages.Hero.phone.weekdays[index]);
      await preview.getByText(source(0)).waitFor();
      // The phone works like the app: days, a class, its task, the task list and the look.
      const phone = messages.Hero.phone;
      const press = name => preview.getByRole('button', { name, exact: true });
      const day = id => preview.getByRole('button', { name: new RegExp('^' + messages.Hero.preview.days[id]) });
      const subjects = messages.DecorativeCards.subjects;
      const originalHeight = (await preview.boundingBox()).height;
      const week = number => press(phone.switchWeek.replace('{current}', phone.week.replace('{number}', String(number)))
        .replace('{next}', String(3 - number)));
      const monday = await day('mon').locator('b').innerText();
      await week(1).press('Space');
      await press(subjects[6]).waitFor();
      assert.notEqual(await day('mon').locator('b').innerText(), monday);
      assert.equal(await day('mon').getAttribute('aria-pressed'), 'true');
      for (const name of [subjects[6], subjects[0]]) {
        // Each class must appear on both the paper and the phone.
        assert.equal(await preview.getByText(name, { exact: true }).count(), 2);
      }
      await day('wed').click();
      await preview.getByText(source(2)).waitFor();
      const physics = press(subjects[3]);
      assert.ok((await physics.innerText()).toLowerCase().includes(messages.DecorativeCards.types[2].toLowerCase()));
      await week(2).press('Enter');
      assert.equal(await day('wed').getAttribute('aria-pressed'), 'true');
      assert.ok((await physics.innerText()).toLowerCase().includes(messages.DecorativeCards.types[0].toLowerCase()));
      assert.equal(await day('mon').locator('b').innerText(), monday);
      await day('tue').press('Enter');
      await press(subjects[1]).waitFor();
      await day('sat').click();
      await preview.getByText(phone.free, { exact: true }).waitFor();
      await preview.getByText(source(5)).waitFor();
      assert.equal((await preview.boundingBox()).height, originalHeight);
      await day('mon').click();
      await press(subjects[0]).press('Enter');
      const done = preview.getByRole('checkbox').first();
      await done.press('Space');
      assert.equal(await done.getAttribute('aria-checked'), 'true');
      await checkAccessibility(p);
      await p.keyboard.press('Escape');
      assert.equal(await preview.getByRole('checkbox').count(), 0);
      // Focus returns on the next frame, once the class list is no longer inert.
      await p.waitForFunction(name => document.activeElement?.getAttribute('aria-label') === name, subjects[0]);
      await press(phone.tasks).click();
      assert.equal(await preview.getByRole('checkbox').count(), 3);
      await preview.getByText(phone.progress.replace('{done}', '1').replace('{total}', '3')).waitFor();
      assert.equal(await preview.getByRole('checkbox').first().getAttribute('aria-checked'), 'true');
      const lab = p.locator('#why').getByRole('checkbox');
      await lab.press('Space');
      const phoneLab = preview.getByRole('checkbox').last();
      assert.equal(await phoneLab.getAttribute('aria-checked'), 'true');
      await phoneLab.click();
      assert.equal(await lab.isChecked(), false);
      await press(phone.settings).click();
      await press(phone.dark).click();
      assert.equal(await press(phone.dark).getAttribute('aria-pressed'), 'true');
      for (const color of phone.colors) {
        await press(color).press('Space');
        assert.equal(await press(color).getAttribute('aria-pressed'), 'true');
      }
      await checkAccessibility(p);
      await press(phone.schedule).click();
      assert.equal((await preview.boundingBox()).height, originalHeight);
      await p.goto(site + base + '#assistant');
      await checkTarget(p, 'feature-tasks');
      const assistant = p.locator('#feature-tasks');
      await assistant.getByText(copy.homework.first, { exact: true }).waitFor();
      const task = assistant.getByRole('checkbox').first();
      await task.press('Space');
      assert.equal(await task.getAttribute('aria-checked'), 'true');
      await assistant.getByText(copy.homework.first, { exact: true }).waitFor();
      await assistant.getByRole('button', { name: copy.another }).press('Enter');
      assert.equal(await task.getAttribute('aria-checked'), 'false');
      await assistant.getByText(copy.lab.second, { exact: true }).waitFor();
      assert.equal(await assistant.locator('a').getAttribute('href'), 'https://app.planitflow.com/assistant');
      await p.goto(site + base + '#week');
      await checkTarget(p, 'feature-schedule');
      assert.equal(new URL(p.url()).hash, '#week');
      const days = p.locator('[data-demo="week"] button[aria-pressed]');
      await days.first().waitFor();
      assert.equal(await days.count(), 7);
      for (const width of [320, 360, 375, 390, 768]) {
        await p.setViewportSize({ width, height: 740 });
        assert.ok(await days.evaluateAll(list => list.every(el =>
          el.offsetWidth >= 44 && el.offsetHeight >= 44)), 'week buttons at ' + width);
      }
      await p.setViewportSize(view);
      await days.last().click();
      assert.equal(await days.last().getAttribute('aria-pressed'), 'true');
      await days.nth(await days.first().getAttribute("aria-current") ? 1 : 0).click();
      // Tapping the result opens its settings, and the photo and the last card lead to the app.
      await p.locator('#feature-lesson [role=group]').first().click({ position: { x: 20, y: 40 } });
      assert.equal(await p.locator('#feature-lesson [data-open-editor]').getAttribute('aria-expanded'), 'true');
      for (const target of [preview.getByText(source(0)), p.locator('#get-started-title')]) {
        await target.scrollIntoViewIfNeeded();
        assert.equal(await target.evaluate(element => {
          const box = element.getBoundingClientRect();
          return document.elementFromPoint(box.left + 30, box.top + box.height / 2)?.closest('a')?.href;
        }), 'https://app.planitflow.com/');
      }
      await openEditors(p);
      await p.locator('#feature-schedule input[type=number]').first().fill('60');
      await p.locator('[data-demo="week"]').getByText('10:10 - 11:10', { exact: true }).waitFor();
      await p.locator('#feature-schedule').getByRole('button', { name: messages.Features.ui.cancel }).click();
      await p.locator('[data-demo="week"]').getByText('10:40 - 12:10', { exact: true }).waitFor();
      const plan = p.locator('#orbit-plan');
      await p.locator('#features a[href="#orbit-plan"]').press('Enter');
      await checkTarget(p, 'orbit-plan');
      const checkSky = moving => p.waitForFunction(expected =>
        getComputedStyle(document.getElementById('orbit-plan')).backgroundImage.includes('#play') === expected, moving);
      await checkSky(false);
      const chat = messages.OrbitChat;
      const phase = value => plan.locator('[data-phase="' + value + '"]').waitFor();
      await phase('done');
      const chatHeight = (await plan.boundingBox()).height;
      for (const id of ['move', 'attach', 'style']) {
        const button = plan.getByRole('button', { name: chat[id].chip, exact: true });
        await button.press('Enter');
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        await plan.getByRole('status').getByText(chat[id].answer).waitFor();
        assert.equal((await plan.boundingBox()).height, chatHeight);
      }
      await checkAccessibility(p);
      await p.emulateMedia({ reducedMotion: 'no-preference' });
      await checkSky(true);
      await plan.getByRole('button', { name: chat.move.chip, exact: true }).click();
      await phase('typing');
      await phase('thinking');
      await phase('done');
      assert.equal((await plan.boundingBox()).height, chatHeight);
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await checkSky(false);
      await plan.scrollIntoViewIfNeeded();
      await checkSky(true);
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await checkSky(false);
      await p.locator('#top a[href="' + base + '/orbit"]').click();
      await p.waitForURL(site + base + '/orbit');
      await plan.getByRole('button').press('Space');
      await plan.getByText(messages.Orbit.demo.after).waitFor();
      const movedHeight = (await plan.boundingBox()).height;
      const changes = plan.getByRole('radio', { name: messages.Orbit.demo.compare });
      await changes.press('Space');
      const difference = plan.getByRole('table');
      await difference.waitFor();
      assert.equal((await plan.boundingBox()).height, movedHeight);
      assert.deepEqual(await difference.locator('tbody td').allTextContents(), ['204', '310', '10:40', '12:20']);
      await checkAccessibility(p);
      await changes.press('ArrowLeft');
      await plan.getByText(messages.Orbit.demo.after).waitFor();
      await plan.getByRole('button').click();
      await plan.getByText(messages.Orbit.demo.before).waitFor();
      await p.locator('#compare a[href="https://app.planitflow.com/orbit"]').waitFor();
      await p.locator('#compare a[href="https://app.planitflow.com"]').waitFor();
      const filter = p.getByRole('radio', { name: messages.Orbit.onlyDifferences, exact: true });
      const showAll = p.getByRole('radio', { name: messages.Orbit.all, exact: true });
      const rows = p.locator('#plans tbody tr:visible');
      assert.equal(await rows.count(), 6);
      await showAll.press('Space');
      const all = await rows.count();
      assert.equal(all, 30);
      await filter.press('Space');
      assert.equal(await rows.count(), 19);
      assert.deepEqual(await rows.evaluateAll(list => list.filter(row =>
        row.cells[1].textContent === row.cells[2].textContent).map(row => row.innerText)), []);
      await p.getByText(messages.Orbit.assistant, { exact: true }).waitFor();
      await showAll.press('Space');
      assert.equal(await rows.count(), all);
    }, { timezoneId: 'UTC' });

    await scenario('phone preview, extra questions and explicit sharing', locale, async (p, base) => {
      await p.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { value: async ({url}) => { window.shared = url; } });
      });
      await open(p, base + '?utm_source=preview#assistant');
      await p.locator('#feature-tasks a[href="https://app.planitflow.com/assistant"]').waitFor();
      await p.locator('#cookie-consent-title').waitFor();
      await p.locator('#everyday [aria-pressed]').first().click();
      await p.locator('#everyday button[aria-pressed=true]').filter({hasText: /10/}).waitFor();
      assert.match(await p.locator('#everyday [role=status]').first().innerText(), /08:50/);
      assert.equal(await p.locator('#faq details:visible').count(), 6);
      await p.locator('[data-more-faq]').press('Space');
      await p.locator('[data-faq="files"] summary').click();
      await p.locator('[data-faq="files"] p').waitFor();
      assert.equal(await p.evaluate(() => window.shared), undefined);
      await p.locator('#get-started button').click();
      assert.equal(await p.evaluate(() => window.shared), 'https://planitflow.com' + base + '#assistant');
    });

    await scenario('colour spectrum and continuous page with no nested demo scrolling', locale, async (p, base) => {
      const copy = messages.Features.ui;
      await open(p, base + '#feature-appearance');
      await p.locator('#cookie-consent-title').waitFor();
      await checkTarget(p, 'feature-appearance');
      const frame = p.locator('#feature-appearance');
      const plane = frame.locator('[data-spectrum]');
      const hex = frame.locator('input[type=text]');
      const press = name => frame.getByRole('button', { name, exact: true }).click();
      assert.equal(await p.locator('[data-demo-body]:visible').count(), 1);
      const ui = copy.patterns;
      const card = frame.getByRole('group', { name: copy.cardPreview, exact: true });
      const visiblePattern = card.locator('[data-pattern]').first();
      assert.equal(await visiblePattern.getAttribute('data-pattern'), 'waves');
      await press(ui.presetsByKind.petals);
      assert.equal(await visiblePattern.getAttribute('data-pattern'), 'petals');
      const type = p.locator('#feature-lesson').getByRole('button', { name: copy.practice, exact: true });
      await type.click();
      assert.equal(await type.getAttribute('aria-pressed'), 'true');
      await openEditors(p);
      for (const viewport of [view, { width: 1366, height: 650 }]) {
        await p.setViewportSize(viewport);
        assert.equal(await p.locator('[data-demo-body]:visible').count(), 4);
        assert.deepEqual(await p.locator('#features *, #hero-example *').evaluateAll(elements =>
          elements.filter(el => el.clientHeight && el.scrollHeight > el.clientHeight + 1 &&
            ['scroll','auto'].includes(getComputedStyle(el).overflowY)).map(el => el.className)), []);
      }
      const shapes = frame.getByRole('group', { name: ui.shapes, exact: true });
      assert.equal(await shapes.getByRole('button').count(), 20);
      await press(ui.kinds.diamonds);
      assert.equal(await visiblePattern.getAttribute('data-pattern'), 'diamonds');
      await press(ui.position);
      await press(ui.center);
      assert.equal(await frame.getByRole('slider', { name: ui.zoom }).inputValue(), '100');
      await frame.getByRole('slider', { name: ui.zoom }).press('End');
      await frame.getByRole('slider', { name: ui.rotation }).press('ArrowRight');
      assert.match(await visiblePattern.locator('pattern').getAttribute('patternTransform'), /rotate\(1\) scale\(2.5\)/);
      await press(ui.colors);
      await hex.fill('#484D68');
      await hex.press('Enter');
      await press(copy.save);
      await press(ui.presetsByKind.stars);
      await press(copy.cancel);
      assert.equal(await visiblePattern.getAttribute('data-pattern'), 'diamonds');
      assert.equal(await hex.inputValue(), '#484D68');
      await press(copy.picture);
      await press(copy.nextPicture);
      await press(copy.previousPicture);
      assert.equal(await frame.getByRole('button', { name: copy.pictures.sakura, exact: true }).getAttribute('aria-pressed'), 'true');
      await press(copy.gradient);
      assert.equal(await hex.inputValue(), '#990000');
      await plane.click();
      assert.notEqual(await hex.inputValue(), '#990000');
      await plane.locator('input').first().press('Home');
      await plane.locator('input').last().press('End');
      assert.equal(await hex.inputValue(), '#FFFFFF');
      await press(copy.secondColor);
      assert.equal(await hex.inputValue(), '#FF0099');
      await hex.fill('00ff00');
      await hex.press('Enter');
      assert.equal(await hex.inputValue(), '#00FF00');
      const hue = frame.getByRole('slider', { name: copy.secondColor + ' · ' + copy.hue });
      await hue.press('Shift+ArrowRight');
      assert.equal(await hue.inputValue(), '130');
      await frame.getByRole('slider', { name: copy.angle }).press('End');
      await press(copy.save);
      await press(copy.firstColor);
      await hex.fill('#123456');
      await press(copy.cancel);
      assert.equal(await hex.inputValue(), '#FFFFFF');
      await press(copy.color);
      await hex.fill('#00FFFF');
      await press(copy.gradient);
      assert.equal(await hex.inputValue(), '#FFFFFF');
      await press(copy.picture);
      const pictures = frame.locator('[data-count] button');
      assert.equal(await pictures.count(), 13);
      assert.ok(await pictures.locator('img').evaluateAll(async images => {
        await Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); }));
        return images.every(image => image.complete);
      }));
      await press(copy.pictures.frog);
      await press(copy.save);
      await press(copy.nextPicture);
      assert.equal(await frame.getByRole('button', { name: copy.pictures.sakura, exact: true }).getAttribute('aria-pressed'), 'true');
      await press(copy.cancel);
      assert.equal(await frame.getByRole('button', { name: copy.pictures.frog, exact: true }).getAttribute('aria-pressed'), 'true');
      await checkAccessibility(p);
      await press(copy.reset);
      assert.equal(await visiblePattern.getAttribute('data-pattern'), 'waves');
      await press(copy.picture);
      assert.equal(await frame.getByRole('button', { name: copy.pictures.sakura, exact: true }).getAttribute('aria-pressed'), 'true');
      await press(copy.gradient);
      assert.equal(await hex.inputValue(), '#990000');
      await checkAccessibility(p);
    });

    await scenario('task cards stay editable, keyboard labels and duration errors', locale, async (p, base) => {
      const copy = messages.Features.ui;
      await open(p, base);
      const demo = id => p.locator('#features a[href="#feature-' + id + '"]');
      assert.equal(await p.locator('#features article:visible').count(), 4);
      await p.locator('#cookie-consent-title').waitFor();
      await openEditors(p);
      await p.locator('#feature-appearance').getByRole('button', { name: copy.gradient, exact: true }).click();
      const presets = p.locator('[data-presets] button');
      await presets.nth(2).click();
      assert.equal(await presets.nth(2).getAttribute('aria-pressed'), 'true');
      await demo('tasks').click();
      await p.waitForURL(site + base + '#feature-tasks');
      const tasks = p.locator('#feature-tasks');
      const byName = (parent, name) => parent.getByRole('button', { name, exact: true });
      const check = tasks.getByRole('checkbox').first();
      await check.press('Space');
      assert.equal(await check.getAttribute('aria-checked'), 'true');
      await byName(tasks, copy.reset).click();
      assert.equal(await check.getAttribute('aria-checked'), 'false');
      await byName(tasks, copy.addTask).click();
      assert.equal(await byName(tasks, copy.save).isDisabled(), true);
      const field = tasks.locator('textarea');
      await field.fill('Calculus 25 '.repeat(80));
      assert.ok(await field.evaluate(el => el.clientHeight >= el.scrollHeight - 1));
      const draft = 'Calculus 25';
      await tasks.locator('textarea').fill(draft);
      await byName(tasks, copy.save).click();
      await tasks.getByText(draft, { exact: true }).waitFor();
      await demo('lesson').press('Enter');
      await p.locator('#feature-lesson').waitFor();
      await p.goBack();
      await tasks.getByText(draft, { exact: true }).waitFor();
      await byName(tasks, copy.reset).click();
      assert.equal(await tasks.getByText(draft, { exact: true }).count(), 0);
      await demo('schedule').click();
      const schedule = p.locator('#feature-schedule');
      const duration = schedule.locator('input[type=number]').first();
      const saved = await duration.inputValue();
      await duration.fill('0');
      assert.equal(await duration.getAttribute('aria-invalid'), 'true');
      await schedule.getByRole('alert').first().waitFor();
      await byName(schedule, copy.cancel).click();
      assert.equal(await duration.inputValue(), saved);
      const language = p.locator('[data-site-header] [hreflang]');
      assert.ok((await language.getAttribute('aria-label')).includes(messages.Navigation.language));
      const glyphs = p.locator('[data-schedule-code]');
      assert.ok((await glyphs.locator('..').getAttribute('aria-label')).includes(await glyphs.textContent()));
    });

    await scenario('search document sections with the keyboard and follow the result', locale, async (p, base) => {
      const manifest = p.waitForResponse(site + '/content/legal/manifest.json');
      await open(p, base + '/wiki/privacy');
      await manifest;
      const trigger = p.getByRole('button', { name: messages.LegalDocument.sections, exact: true });
      const input = p.locator('dialog[open] input[type=search]');
      await trigger.press('Enter');
      await input.waitFor();
      assert.ok(await input.evaluate(el => el === document.activeElement));
      await input.fill('xyzzy-000');
      await p.getByText(messages.LegalDocument.empty, { exact: true }).waitFor();
      await input.clear();
      await p.keyboard.press('Escape');
      await p.locator('dialog[open]').waitFor({ state: 'hidden' });
      assert.ok(await trigger.evaluate(el => el === document.activeElement));
      await trigger.click();
      await checkAccessibility(p);
      const label = await p.locator('article #rights h2').innerText();
      await input.fill(label.trim().toUpperCase());
      assert.equal(await p.locator('dialog[open] nav a').count(), 1);
      await p.keyboard.press('Tab');
      await p.keyboard.press('Enter');
      await p.waitForURL(site + base + '/wiki/privacy#rights');
      await checkTarget(p, 'rights');
      assert.equal(await p.evaluate(() => document.activeElement.id), 'rights');
    });

    await scenario('verified documents, deep links, metadata and table navigation', locale, async (p, base) => {
      const requests = [];
      p.on('request', r => { if (r.url().includes('/content/legal/')) requests.push(r.url()); });
      for (const [kind, id] of Object.entries(docs)) {
        const path = base + '/wiki/' + kind;
        const manifest = p.waitForResponse(site + '/content/legal/manifest.json');
        await open(p, path + '#' + id);
        await manifest;
        await checkTarget(p, id);
        assert.equal(await p.locator('meta[name="description"]').getAttribute('content'), messages.SEO[kind].description);
        for (const table of await p.locator('article .table-scroll').all()) {
          await table.focus();
          await p.keyboard.press('ArrowRight');
          await p.waitForFunction(() => document.activeElement.scrollLeft > 0);
          assert.ok(await table.getAttribute('aria-label'));
        }
        if (kind === 'cookies') await checkAccessibility(p);
      }
      assert.deepEqual(requests, Array(Object.keys(docs).length).fill(site + '/content/legal/manifest.json'));
      await open(p, base + '/wiki/cookies');
      await p.locator('article a[href$="/privacy#rights"]').first().click();
      await checkTarget(p, 'rights');
      await p.setViewportSize({ width: 1440, height: 900 });
      await p.evaluate(() => scrollTo(0, 1400));
      await p.waitForFunction(() => Math.round(document.querySelector('main aside').getBoundingClientRect().top) === 96);
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
      const sidebar = await p.locator('main aside').boundingBox();
      assert.ok(sidebar.y + sidebar.height <= (await p.locator('footer').boundingBox()).y);
      await open(p, '/delete');
      await p.waitForURL(site + base + '/wiki/delete');
      await p.locator('main header a[href="https://app.planitflow.com/settings/account/delete"]').waitFor();
    });

await scenario('account deletion stays on the website and requires explicit confirmation', locale, async (p, base) => {
      const copy = messages.AccountDeletion;
      const email = 'student@example.org';
      const password = 'Example-only!';
      const panel = p.locator('#delete-account');
      const button = name => panel.getByRole('button', { name, exact: true });
      const post = [];
      const commits = [];
      const uid = 'demo-website-student';
      const user = { localId: uid, email, providerUserInfo: [{ providerId: 'password', email }] };
      const json = object => Buffer.from(JSON.stringify(object)).toString('base64url');
      const now = Math.floor(Date.now() / 1000);
      const claims = { sub: uid, user_id: uid, iat: now, exp: now + 3600, auth_time: now, firebase: { sign_in_provider: 'password' } };
      const idToken = json({ alg: 'none' }) + '.' + json(claims) + '.';
      await p.route('https://*.cloudfunctions.net/sendPasswordResetEmail', route => {
        post.push(route.request().postDataJSON());
        return route.fulfill({ status: 204 });
      });
      await p.route('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword**', route => {
        if (route.request().postDataJSON().password !== password) {
          return route.fulfill({ status: 400, json: { error: { code: 400, message: 'INVALID_LOGIN_CREDENTIALS' } } });
        }
        return route.fulfill({ json: { ...user, idToken, refreshToken: 'demo-only', expiresIn: '3600' } });
      });
      await p.route('https://identitytoolkit.googleapis.com/v1/accounts:lookup**', route =>
        route.fulfill({ json: { users: [user] } }));
      await p.route('https://firestore.googleapis.com/**/documents:batchGet**', route => {
        const [path] = route.request().postDataJSON().documents;
        return route.fulfill({ json: [{ missing: path, readTime: new Date().toISOString() }] });
      });
      await p.route('https://firestore.googleapis.com/**/documents:commit**', async route => {
        commits.push(route.request().postDataJSON().writes);
        await new Promise(resolve => setTimeout(resolve, 100));
        await route.fulfill({ json: { commitTime: new Date().toISOString() } });
      });

      await open(p, base + '/wiki/delete');
      await panel.locator('#delete-email:enabled').waitFor();
      await checkAccessibility(p);
      for (const width of [320, 360, 390, 768, 1023, 1024, 1440, 1920]) {
        await p.setViewportSize({ width, height: 800 });
        assert.ok(await panel.evaluate(el => [el, ...el.querySelectorAll('form, fieldset, section, button')]
          .every(item => item.scrollWidth <= item.clientWidth + 1)), 'form layout at ' + width);
      }
      await p.setViewportSize(view);
      await panel.locator('#delete-email').fill(email);
      await button(copy.forgot).click();
      await button(copy.send).click();
      await panel.getByText(copy.sent, { exact: true }).waitFor();
      assert.deepEqual(post, [{ email, locale }]);
      await button(copy.back).click();
      const secret = panel.locator('#delete-password');
      await secret.fill('wrong');
      await button(messages.AuthAction.reset.showPassword).click();
      assert.equal(await secret.getAttribute('type'), 'text');
      await button(messages.AuthAction.reset.hidePassword).click();
      await secret.press('Enter');
      await panel.getByText(copy.errors.credentials, { exact: true }).waitFor();
      await secret.fill(password);
      await secret.press('Enter');
      const confirm = panel.locator('#delete-confirm');
      await confirm.waitFor();
      assert.equal(await panel.locator('bdi').innerText(), email);
      assert.equal(await button(copy.submit).isDisabled(), true);
      await confirm.check();
      await button(copy.cancel).click();
      assert.equal(await secret.inputValue(), '');
      assert.equal(await panel.locator('#delete-email').inputValue(), '');
      await panel.locator('#delete-email').fill(email);
      await secret.fill(password);
      await button(copy.signIn).click();
      await confirm.waitFor();
      assert.equal(await confirm.isChecked(), false);
      assert.equal(commits.length, 0);
      await confirm.focus();
      await p.keyboard.press('Space');
      await checkAccessibility(p);
      await button(copy.submit).evaluate(b => { b.click(); b.click(); });
      await panel.getByText(copy.accepted, { exact: true }).waitFor();
      assert.equal(commits.length, 1);
      const [marker, receipt] = commits[0];
      assert.ok(marker.update.name.endsWith('/deleted_accounts/' + uid));
      assert.equal(marker.update.fields.serverManaged.booleanValue, true);
      assert.equal(marker.updateTransforms[0].setToServerValue, 'REQUEST_TIME');
      assert.ok(receipt.update.name.endsWith('/account_deletion_receipts/' + marker.update.fields.receiptId.stringValue));
      assert.equal(receipt.update.fields.accepted.booleanValue, true);
      assert.ok(!JSON.stringify(commits).includes(email));
      assert.equal(p.url(), site + base + '/wiki/delete');
      assert.equal(await panel.locator('input').count(), 0);
      assert.ok(await p.evaluate(() => ![...Object.keys(localStorage), ...Object.keys(sessionStorage)]
        .some(key => key.startsWith('firebase:authUser') || key.startsWith('planit-delete-'))));
      await checkAccessibility(p);
    });

    await scenario('a pending receipt survives reload and can only check status', locale, async (p, base) => {
      const copy = messages.AccountDeletion;
      const id = 'd41df461-8714-4b52-8d82-b6bce7f50a17';
      const panel = p.locator('#delete-account');
      let confirmed = false;
      const requests = [];
      await p.route('https://firestore.googleapis.com/**', route => {
        const payload = route.request().postDataJSON();
        requests.push(payload);
        const path = payload.documents?.[0];
        const time = new Date().toISOString();
        return route.fulfill({ json: [confirmed ? {
          found: { name: path, fields: { accepted: { booleanValue: true } }, createTime: time, updateTime: time }, readTime: time,
        } : { missing: path, readTime: time }] });
      });
      await open(p, base + '/wiki/delete');
      await panel.locator('#delete-email:enabled').waitFor();
      await p.evaluate(value => sessionStorage.setItem('planit-delete-receipt', value), id);
      await p.reload();
      await panel.getByText(copy.errors.noReceipt, { exact: true }).waitFor();
      assert.equal(await panel.locator('input').count(), 0);
      confirmed = true;
      await panel.getByRole('button', { name: copy.check, exact: true }).click();
      await panel.getByText(copy.accepted, { exact: true }).waitFor();
      assert.equal(requests.length, 2);
      for (const request of requests) {
        assert.equal(request.writes, undefined);
        assert.ok(request.documents[0].endsWith('/account_deletion_receipts/' + id));
      }
      assert.equal(await p.evaluate(() => sessionStorage.getItem('planit-delete-receipt')), null);
    });

    await scenario('an email link and a sign-in return show progress until they finish', locale, async (p, base) => {
      const answer = Promise.withResolvers();
      let reply = { status: 400, json: { error: { code: 400, message: 'EXPIRED_OOB_CODE' } } };
      await p.route('https://identitytoolkit.googleapis.com/v1/accounts:resetPassword**', async route => {
        await answer.promise;
        await route.fulfill(reply);
      });
      await open(p, base + '/auth/action?mode=resetPassword&oobCode=demo&apiKey=demo');
      await p.getByRole('heading', { name: messages.AuthAction.loading.resetPassword, exact: true }).waitFor();
      assert.equal(await p.locator('[aria-busy=true]:visible').count(), 1);
      // The same Blym takes the answer in: the card is updated, not replaced by another one.
      const blym = await p.locator('main [data-state=loading]:visible').elementHandle();
      const place = await blym.boundingBox();
      answer.resolve();
      await p.getByRole('heading', { name: messages.AuthAction.error.title, exact: true }).waitFor();
      assert.equal(await p.locator('[aria-busy=true]').count(), 0);
      assert.equal(await blym.getAttribute('data-state'), 'failed');
      assert.deepEqual(await blym.boundingBox(), place);

      reply = { json: { email: 'student@example.com', requestType: 'PASSWORD_RESET' } };
      await open(p, base + '/auth/action?mode=resetPassword&oobCode=valid&apiKey=demo');
      await p.getByRole('heading', { name: messages.AuthAction.reset.resetTitle, exact: true }).waitFor();
      await p.setViewportSize({ width: 320, height: 640 });
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.setViewportSize(view);

      const copy = messages.AccountDeletion;
      const panel = p.locator('#delete-account');
      const sdk = Promise.withResolvers();
      const loaded = new Set();
      const collect = request => loaded.add(request.url());
      p.on('request', collect);
      await open(p, base + '/wiki/delete');
      await panel.locator('#delete-email:enabled').waitFor();
      p.off('request', collect);
      await p.route(/\/_next\/static\/.*\.js/, async route => {
        if (!loaded.has(route.request().url())) await sdk.promise;
        await route.continue();
      });
      await p.evaluate(() => sessionStorage.setItem('planit-delete-redirect', String(Date.now())));
      await p.reload();
      await panel.getByRole('status').getByText(copy.working, { exact: true }).waitFor();
      assert.equal(await panel.locator('input:visible').count(), 0);
      sdk.resolve();
      await panel.getByText(copy.errors.cancelled, { exact: true }).waitFor();
      await panel.locator('#delete-email:enabled').waitFor();
    });

    await scenario('documents and recovery paths without JavaScript', locale, async (p, base) => {
      await open(p, base);
      assert.equal(await p.locator('#hero-example :is(button,[role=button]):visible').count(), 0);
      await p.locator('#hero-example').getByText(messages.Hero.phone.break.replace('{minutes}', '10'), { exact: true }).waitFor();
      assert.equal(await p.locator('#features article:visible').count(), 4);
      assert.equal(await p.locator('#features article :is(button,input,select,textarea):visible').count(), 0);
      await p.getByText(messages.OrbitChat.style.answer, { exact: true }).waitFor();
      assert.equal(await p.locator('#orbit-plan button:visible').count(), 0);
      await p.locator('#faq input[data-more-faq]').check();
      assert.equal(await p.locator('#faq details:visible').count(), 16);
      await p.locator('#why a[href$="/getting-started"]').click();
      for (const id of ['scan', 'assistant', 'code', 'create']) {
        await p.locator('main nav a[href="#' + id + '"]').click();
        await checkTarget(p, id);
      }
      await open(p, base + '/orbit#compare');
      await p.locator('#orbit-plan input[value=changes]').press('Space');
      await p.locator('#orbit-plan table').waitFor();
      await p.locator('#compare label').nth(1).click();
      assert.equal(await p.locator('#plans tr[data-equal]:visible').count(), 0);
      assert.equal(await p.locator('#plans tbody tr:visible').count(), 19);
      await p.locator('#compare label').last().click();
      assert.equal(await p.locator('#plans tbody tr:visible').count(), 30);
      await open(p, base + '/updates');
      const releases = p.locator('#release-list li:visible');
      const total = await releases.count();
      for (const platform of ['ios', 'android']) {
        await p.locator('.choice-strip input[value="' + platform + '"]').press('Space');
        assert.ok(await releases.count() > 0);
        assert.ok(await releases.evaluateAll((list, os) => list.every(li => li.dataset.platform === os), platform));
      }
      await p.locator('.choice-strip label').first().click();
      assert.equal(await releases.count(), total);
      for (const [kind, id] of Object.entries(docs)) {
        await open(p, base + '/wiki/' + kind);
        assert.equal(await p.getByRole('button', { name: messages.LegalDocument.sections }).count(), 0);
        assert.ok((await p.locator('article #' + id).innerText()).length > 50);
        assert.equal(await p.locator('meta[name="description"]').getAttribute('content'), messages.SEO[kind].description);
      }
      await p.locator('#delete-account a[href^="mailto:"]').waitFor();
      await p.locator('#delete-account a[href="#in-app"]').waitFor();
      assert.equal(await p.locator('#delete-account input:visible').count(), 0);
      assert.ok((await p.locator('#delete-account').innerText()).includes(messages.AccountDeletion.noScript));
      for (const path of [base + '/auth/action', '/auth/action']) {
        await open(p, path);
        assert.ok((await p.locator('body').innerText()).includes(messages.AuthAction.entry.noScript));
        await p.locator('noscript a[href^="mailto:"]').first().waitFor();
        assert.equal(await p.locator('[aria-busy=true]:visible').count(), 0);
      }
      await open(p, base + '/missing');
      for (const language of ['uk', 'en']) await p.locator('main a[href="/' + language + '"]').waitFor();
    }, { javaScriptEnabled: false });
  }

  await scenario('offline version check preserves the document and retry requests a fresh manifest', 'uk', async p => {
    let attempts = 0;
    await p.route('**/content/legal/manifest.json', route => ++attempts === 1 ? route.abort() : route.continue());
    await open(p, '/uk/wiki/terms');
    const retry = p.locator('main [role="status"] button');
    await retry.waitFor();
    const text = await p.locator('article').innerText();
    assert.ok(text.length > 1000);
    const fresh = p.waitForResponse(site + '/content/legal/manifest.json');
    await retry.click();
    assert.equal((await fresh).status(), 200);
    await retry.waitFor({ state: 'hidden' });
    assert.equal(await p.locator('article').innerText(), text);
    assert.equal(attempts, 2);
  });

  await scenario('saved refusal loads the same scripts as an undecided visit', 'uk', async p => {
    async function scripts() {
      const paths = new Set();
      const collect = r => { if (r.resourceType() === 'script') paths.add(r.url()); };
      p.on('request', collect);
      await open(p, '/uk/updates');
      await p.waitForLoadState('networkidle');
      p.off('request', collect);
      return [...paths].sort();
    }
    const before = await scripts();
    await p.evaluate(key => localStorage.setItem(key, JSON.stringify({ choice: 'rejected', updatedAt: new Date().toISOString() })), storageKey);
    assert.deepEqual(await scripts(), before);
  });

  await scenario('consent withdrawal disables an active analytics session across tabs', 'en', async p => {
    await p.route('https://firebase.googleapis.com/**/webConfig', route => route.fulfill({
      json: { appId: 'test', measurementId: 'G-PLANITTEST' },
    }));
    await p.route('https://firebaseinstallations.googleapis.com/**', route => route.fulfill({
      json: { fid: 'c123456789012345678901', refreshToken: 'test', authToken: { token: 'test', expiresIn: '604800s' } },
    }));
    await p.route('https://www.googletagmanager.com/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await open(p, '/en');
    await p.locator('#top aside button').nth(1).click();
    await p.waitForFunction(() => window['ga-disable-G-PLANITTEST'] === false);
    const other = await p.context().newPage();
    await other.route('**/*', route => route.request().url().startsWith(site + '/') ? route.continue() : route.abort());
    await open(other, '/en/updates');
    await other.locator('footer button').click();
    await other.locator('dialog[open] button').nth(1).click();
    await p.waitForFunction(() => window['ga-disable-G-PLANITTEST'] === true);
    await p.locator('footer button').click();
    await p.locator('dialog[open] button').nth(2).click();
    await p.waitForFunction(() => window['ga-disable-G-PLANITTEST'] === false);
    await p.locator('footer button').click();
    await p.locator('dialog[open] button').nth(1).click();
    await p.waitForFunction(() => window['ga-disable-G-PLANITTEST'] === true);
  });

  await scenario('demo limits, saved task focus and localized 404', 'en', async p => {
    await open(p, '/en#feature-schedule');
    await p.locator('#cookie-consent-title').waitFor();
    await checkTarget(p, 'feature-schedule');
    await openEditors(p);
    const schedule = p.locator('#feature-schedule');
    const start = schedule.locator('input[type=time]');
    const duration = schedule.locator('input[type=number]').first();
    const pause = schedule.locator('input[type=number]').last();
    const save = schedule.getByRole('button', { name: 'Save', exact: true });
    for (const [input, value, error] of [
      [duration, '4', /5 to 240/], [duration, '', /number of minutes/], [duration, '5.5', /whole/],
      [duration, '241', /5 to 240/], [duration, '240'], [duration, '5'],
      [pause, '-1', /0 to 120/], [pause, '121', /0 to 120/], [pause, '120'], [pause, '0'],
      [start, '23:44'], [start, '23:45', /midnight/], [start, '00:00'],
    ]) {
      await input.fill(value);
      assert.equal(await save.isDisabled(), Boolean(error), value);
      if (error) {
        assert.equal(await input.getAttribute('aria-invalid'), 'true');
        assert.match(await input.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), error);
      }
    }
    await p.locator('#features a[href="#feature-tasks"]').click();
    const tasks = p.locator('#feature-tasks');
    const add = tasks.getByRole('button', { name: 'Add task', exact: true });
    await add.click();
    await tasks.locator('textarea').fill('Write summary');
    await tasks.getByRole('button', { name: 'Save', exact: true }).click();
    const edit = tasks.locator('button[data-edit-task]:focus');
    await edit.waitFor();
    assert.match(await edit.getAttribute('aria-label'), /Write summary/);
    await add.click();
    await tasks.getByRole('button', { name: 'Cancel', exact: true }).click();
    await p.waitForFunction(() => document.activeElement.innerText === 'Add task');
    await checkAccessibility(p);
    await open(p, '/en/missing');
    await p.locator('html[lang=en] h1').waitFor();
    assert.match(await p.locator('h1').innerText(), /Page not found/);
    await checkAccessibility(p);
  });
});
