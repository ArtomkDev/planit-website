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
const storageKey = 'planit-cookie-consent';
const view = { width: 360, height: 640 };
const docs = { privacy: 'rights', terms: 'ads', cookies: 'manage', licenses: 'inventory', delete: 'on-website' };

async function open(page, path) {
  const response = await page.goto(site + path);
  assert.equal(response.status(), path.endsWith('/missing') ? 404 : 200, path);
  await page.evaluate(() => document.fonts.ready);
}

async function checkTarget(page, id) {
  await page.waitForFunction(id => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top >= 64 && top < 180;
  }, id);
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
    await scenario('first visit, keyboard, cookie controls and mobile support', locale, async (p, base) => {
      await open(p, base + '#features');
      const panel = p.locator('#cookie-consent-title');
      await panel.waitFor();
      await checkTarget(p, 'features');
      await p.evaluate(() => scrollTo(0, 0));
      const links = p.locator('#top a:not(aside a)');
      assert.equal(await links.count(), 2);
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
      await p.keyboard.press('Tab');
      assert.ok(await links.last().evaluate(el => el === document.activeElement));
      const details = p.locator('[aria-controls="cookie-categories"]');
      await details.click();
      await p.keyboard.press('Escape');
      assert.equal(await details.getAttribute('aria-expanded'), 'false');
      await p.getByRole('button', { name: messages.CookieConsent.reject, exact: true }).click();
      await panel.waitFor({ state: 'hidden' });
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
      const rows = p.locator('#compare tbody tr');
      assert.equal(await rows.count(), 30);
      await rows.nth(15).evaluate(el => el.scrollIntoView());
      const rect = await p.locator('#compare thead').boundingBox();
      assert.ok(rect.y >= 63 && rect.y <= 66);
      await open(p, base + '/getting-started');
      assert.ok((await p.locator('main').innerText()).includes(messages.Orbit.price));
      assert.equal(await p.locator('main section a[href="https://app.planitflow.com"]').count(), 2);
      await p.locator('main a[href$="/orbit#compare"]').waitFor();
    }, { hasTouch: true });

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
      assert.deepEqual(requests, Array(5).fill(site + '/content/legal/manifest.json'));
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

    await scenario('documents and recovery paths without JavaScript', locale, async (p, base) => {
      for (const [kind, id] of Object.entries(docs)) {
        await open(p, base + '/wiki/' + kind);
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
    await open(p, '/en');
    await p.locator('#cookie-consent-title').waitFor();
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
