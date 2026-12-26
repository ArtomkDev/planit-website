import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import test, { before, after } from 'node:test';
import { devices, firefox, webkit } from 'playwright-core';

// CI can supply a running local export. Browser requests stay on the preview origin.
const port = process.env.PLANIT_MOBILE_PORT || '4189';
const site = 'http://127.0.0.1:' + port;
let server;
before(async () => {
  if (process.env.PLANIT_MOBILE_PORT) return;
  server = spawn(process.execPath, ['scripts/serve-static-export.mjs', port], { stdio: ['ignore', 'pipe', 'inherit'] });
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('Preview failed'); })]);
});
after(() => server?.kill());

const button = (root, name) => root.getByRole('button', { name, exact: true });
const tap = (root, name) => button(root, name).tap();
async function fits(root) {
  const overflow = await root.evaluate(el => {
    const failures = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) failures.push('page');
    for (const target of el.querySelectorAll('button, [role=group], h1, h3, h4, label, td, summary, [data-demo-body]')) {
      if (target.clientWidth < 6 || target.closest('[inert]')) continue;
      // The hue slider extends into the palette padding so both endpoints are reachable.
      if (target.matches('label:has(> input[type=range])') && !target.innerText.trim()) {
        const slider = target.querySelector('input').getBoundingClientRect();
        const palette = target.parentElement.getBoundingClientRect();
        if (slider.left < palette.left || slider.right > palette.right) failures.push('slider');
      } else if (target.scrollWidth > target.clientWidth + 2) {
        failures.push([target.tagName, target.innerText.slice(0, 45), target.clientWidth, target.scrollWidth]);
      }
    }
    return failures;
  });
  assert.deepEqual(overflow, []);
}

for (const engine of [webkit, firefox]) {
  for (const locale of ['uk', 'en']) {
    test(engine.name() + ' touch layouts (' + locale + ')', { timeout: 180000 }, async t => {
      const m = JSON.parse(await readFile('src/i18n/locales/' + locale + '.json', 'utf8'));
      const ui = m.Features.ui;
      const options = {
        ...(engine === webkit ? devices['iPhone 13'] : { hasTouch: true }),
        locale, reducedMotion: 'reduce', timezoneId: 'Europe/Kyiv',
        colorScheme: locale === 'uk' ? 'light' : 'dark',
        viewport: { width: 320, height: 568 },
      };
      async function scenario(name, run, path = '') {
        await t.test(name, async check => {
          // Give each scenario its own browser. WPE can crash when reusing a process across contexts.
          const browser = await engine.launch();
          check.after(() => browser.close());
          const p = await browser.newPage(options);
          const errors = [];
          p.on('pageerror', error => errors.push(error.message));
          p.setDefaultTimeout(12000);
          await p.route('**/*', r => {
            const url = new URL(r.request().url());
            if (url.origin !== site || url.pathname.includes('/wiki')) return r.abort();
            return r.continue();
          });
          await p.clock.setFixedTime(new Date('2026-09-09T07:46:00Z'));
          await p.goto(site + '/' + locale + path);
          await p.evaluate(() => document.fonts.ready);
          if (!path) await p.locator('#cookie-consent-title').waitFor();
          else await p.waitForLoadState('networkidle');
          await run(p);
          assert.deepEqual(errors, []);
        });
      }

      await scenario('menu, phone, tasks and reminders', async p => {
        const nav = p.locator('[data-site-header]');
        const toggle = button(nav, m.Navigation.theme);
        assert.equal(await toggle.locator('svg:visible').count(), 1);
        const dark = () => p.evaluate(() => document.documentElement.classList.contains('dark'));
        await toggle.tap();
        assert.equal(await dark(), locale === 'uk');
        assert.equal(await toggle.locator('svg:visible').count(), 1);
        await toggle.tap();
        await nav.locator('[aria-controls=mobile-navigation]').tap();
        await nav.locator('[aria-controls=mobile-product]').tap();
        await p.locator('#mobile-product a').first().waitFor();
        await nav.locator('[aria-controls=mobile-navigation]').tap();
        const hero = p.locator('#hero-example');
        const phone = m.Hero.phone;
        const days = hero.getByRole('group', { name: phone.days }).getByRole('button');
        await hero.locator('[data-class-state=active]').waitFor();
        assert.equal(await days.count(), 7);
        assert.equal(await days.nth(2).getAttribute('aria-current'), 'date');
        assert.equal(await days.nth(2).getAttribute('aria-pressed'), 'true');
        await days.last().tap();
        await hero.getByText(phone.free, { exact: true }).waitFor();
        await tap(hero, m.Hero.preview.resetDay);
        await button(hero, m.DecorativeCards.subjects[3]).tap();
        await hero.getByRole('checkbox').first().tap();
        await tap(hero, phone.close);
        const physics = button(hero, m.DecorativeCards.subjects[3]);
        await physics.tap();
        await button(hero, phone.close).waitFor();
        await p.keyboard.press('Escape');
        await button(hero, phone.close).waitFor({ state: 'hidden' });
        await p.waitForFunction(() => document.activeElement?.matches('#hero-example [role="button"]'));
        await tap(hero, phone.tasks);
        assert.equal(await hero.locator('[aria-checked=true]').count(), 1);
        await fits(hero);
        await tap(hero, phone.settings);
        await tap(hero, phone.dark);
        await tap(hero, phone.colors[2]);
        await tap(hero, phone.schedule);
        await fits(hero);
        const start = p.locator('#why');
        const source = start.locator('fieldset');
        const paper = start.locator('#start-steps');
        const height = (await paper.boundingBox()).height;
        for (const method of ['code', 'create', 'scan']) {
          await source.locator('label').filter({ hasText: m.Why.steps[method].label }).tap();
          await paper.getByText(m.Why.steps[method].add, { exact: true }).waitFor();
          assert.equal(await paper.locator('ol:visible').count(), 1);
          assert.ok(Math.abs((await paper.boundingBox()).height - height) < 1);
        }
        await fits(start);
        await p.locator('[data-demo=reminder] button').first().tap();
        assert.match(await p.locator('#everyday [role=status]').first().innerText(), /08:50/);
        const code = p.locator('[data-schedule-code]');
        const initial = await code.textContent();
        await code.tap();
        assert.notEqual(await code.textContent(), initial);
        // Keep the system clipboard untouched and exercise the permission-denied state.
        await p.evaluate(() => {
          Object.defineProperty(navigator, 'clipboard', {
            value: { writeText: async text => { window.copied = text; } },
          });
        });
        const sharing = m.AppShowcase.preview.sharing;
        const everyday = p.locator('#everyday');
        await tap(everyday, sharing.copy);
        assert.equal(await p.evaluate(() => window.copied), await code.textContent());
        await everyday.getByRole('status').filter({ hasText: sharing.copied }).waitFor();
        await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new DOMException()); });
        await tap(everyday, sharing.copy);
        await everyday.getByRole('status').filter({ hasText: sharing.copyError }).waitFor();
        await fits(everyday);
        const search = p.locator('#faq').getByRole('searchbox');
        await search.fill('pDf');
        await p.locator('[data-faq=scan] summary').waitFor();
        assert.equal(await p.locator('[data-more-faq]').isVisible(), false);
        await search.fill('asdfghjkl');
        await p.getByText(m.FAQ.empty).waitFor();
        await tap(p.locator('#faq'), m.FAQ.clear);
        assert.equal(await p.locator('#faq-list details:visible').count(), 6);
        await p.locator('[data-more-faq]').tap();
        await p.locator('[data-faq=files] summary').tap();
        await p.locator('[data-faq=files] p').waitFor();
      });

      await scenario('cookie preferences in landscape', async p => {
        await p.locator('[aria-controls=cookie-categories]').tap();
        await p.locator('#cookie-categories').waitFor();
        await tap(p, m.CookieConsent.reject);
        await p.locator('#cookie-consent-title').waitFor({ state: 'hidden' });
        await p.setViewportSize({ width: 568, height: 320 });
        await tap(p.locator('footer'), m.Footer.cookieSettings);
        const dialog = p.getByRole('dialog');
        await dialog.getByText(m.CookieConsent.analyticsOff).waitFor();
        await fits(dialog);
        await tap(dialog, m.CookieConsent.close);
        await dialog.waitFor({ state: 'hidden' });
      });

      await scenario('assistant, time, class editor and rotation', async p => {
        const tasks = p.locator('#feature-tasks');
        await tap(tasks, m.Hero.examples.another);
        await tasks.getByText(m.Hero.examples.lab.second, { exact: true }).waitFor();
        await tap(tasks, ui.addTask);
        const draft = tasks.locator('textarea');
        await draft.fill('Biology '.repeat(70));
        assert.ok(await draft.evaluate(e => e.clientHeight + 1 >= e.scrollHeight));
        await draft.fill('Calculus 25');
        await tap(tasks, ui.save);
        await tasks.getByText('Calculus 25', { exact: true }).waitFor();
        await tap(tasks, ui.mySchedule);
        await tap(tasks, ui.examSchedule);
        await tasks.getByText('Calculus 25', { exact: true }).waitFor({ state: 'hidden' });
        await tap(tasks, ui.reset);

        const schedule = p.locator('#feature-schedule');
        const week = schedule.locator('[data-demo=week]');
        const pause = schedule.getByRole('group', { name: ui.allBreaks, exact: true });
        const summary = week.getByRole('status').filter({ hasText: m.Features.schedule.ends });
        for (const [index, end] of [[0, '12:05'], [2, '12:20'], [1, '12:10']]) {
          await pause.getByRole('button').nth(index).tap();
          assert.ok((await summary.innerText()).includes(end));
        }
        await week.locator('button[aria-pressed]').last().tap();
        await week.getByText(m.Hero.preview.emptyTitle).waitFor();
        assert.equal(await summary.count(), 0);
        await tap(week, m.Hero.preview.resetDay);
        await week.locator('button[aria-pressed=true][aria-current=date]').waitFor();
        await schedule.locator('[data-open-editor]').tap();
        const freeSlots = schedule.getByText(ui.freeSlot, { exact: true });
        assert.equal(await freeSlots.count(), 1);
        await week.locator('button[aria-pressed]').last().tap();
        assert.equal(await freeSlots.count(), 3);
        await tap(week, m.Hero.preview.resetDay);
        assert.equal(await freeSlots.count(), 1);
        assert.ok((await schedule.locator('input[type=time]').boundingBox()).width >= 128);
        const duration = schedule.locator('input[type=number]').first();
        await duration.fill('0');
        await schedule.getByRole('alert').first().waitFor();
        await duration.fill('115');
        await schedule.locator('[data-demo=week]').getByText('11:05 - 13:00').waitFor();
        await tap(schedule, ui.cancel);
        assert.equal(await duration.inputValue(), '90');
        await schedule.locator('summary').tap();
        await schedule.getByRole('switch').tap();
        assert.equal(await schedule.getByRole('switch').getAttribute('aria-checked'), 'false');

        const lesson = p.locator('#feature-lesson');
        await tap(lesson, ui.practice);
        await lesson.locator('[data-open-editor]').tap();
        await tap(lesson, ui.customTime);
        const end = lesson.locator('input[type=time]').last();
        assert.ok((await end.boundingBox()).width >= 128);
        await end.fill('08:30');
        assert.ok(await button(lesson, ui.save).isDisabled());
        await end.fill('11:40');
        await lesson.locator('summary').tap();
        await lesson.locator('details button').first().tap();
        await lesson.locator('details input').first().fill('Building A room 418');
        await tap(lesson, ui.save);
        await lesson.getByText('09:00 - 11:40').waitFor();
        await p.locator('#feature-appearance [data-open-editor]').tap();
        for (const [width, height] of [[320, 568], [390, 664], [767, 390], [768, 1024], [844, 390], [360, 640]]) {
          await p.setViewportSize({ width, height });
          await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
          await fits(p.locator('.hero-copy'));
          await fits(p.locator('#features'));
        }
      });

      await scenario('card backgrounds, palette and saved choices', async p => {
        const art = p.locator('#feature-appearance');
        const copy = ui.patterns;
        const sample = art.locator('[data-pattern]').first();
        await tap(art, copy.presetsByKind.petals);
        assert.equal(await sample.getAttribute('data-pattern'), 'petals');
        await art.locator('[data-open-editor]').tap();
        await tap(art, copy.kinds.stars);
        await tap(art, copy.position);
        await tap(art, copy.center);
        const zoom = art.getByRole('slider', { name: copy.zoom });
        await zoom.tap({ position: { x: 15, y: 18 } });
        assert.notEqual(await zoom.inputValue(), '100');
        await tap(art, copy.colors);
        const hex = art.locator('input[type=text]');
        const before = await hex.inputValue();
        await art.locator('[data-spectrum]').tap();
        assert.notEqual(await hex.inputValue(), before);
        const hue = art.locator('input[type=range][max="360"]');
        await hue.tap({ position: { x: 12, y: 22 } });
        const startHue = await hue.inputValue();
        await hue.tap({ position: { x: 190, y: 22 } });
        assert.notEqual(await hue.inputValue(), startHue);
        await hex.fill('#A63963');
        await hex.blur();
        await tap(art, ui.save);
        await tap(art, copy.presetsByKind.arches);
        await tap(art, ui.cancel);
        assert.equal(await sample.getAttribute('data-pattern'), 'stars');
        assert.equal(await hex.inputValue(), '#A63963');
        await fits(art);
        await tap(art, ui.picture);
        await tap(art, ui.nextPicture);
        await tap(art, ui.previousPicture);
        await tap(art, ui.gradient);
        await tap(art, ui.secondColor);
        await art.locator('[data-spectrum]').tap();
        await tap(art, ui.color);
        await tap(art, ui.reset);
        assert.equal(await sample.getAttribute('data-pattern'), 'waves');
        await fits(art);
      });

      await scenario('Orbit chat', async p => {
        const plan = p.locator('#orbit-plan');
        for (const id of ['move', 'attach', 'style']) {
          await tap(plan, m.OrbitChat[id].chip);
          await plan.getByRole('status').getByText(m.OrbitChat[id].answer).waitFor();
          await fits(plan);
        }
      });
      await scenario('Orbit comparison and prices', async p => {
        const plan = p.locator('#orbit-plan');
        await plan.getByRole('button').tap();
        await plan.getByText(m.Orbit.demo.after).waitFor();
        await plan.locator('label').filter({ hasText: m.Orbit.demo.compare }).tap();
        await plan.getByRole('table').waitFor();
        await p.locator('#compare label').last().tap();
        assert.equal(await p.locator('#plans tbody tr:visible').count(), 30);
        assert.equal(await p.locator('#plans [data-orbit-price] + svg:visible').count(), 0);
        await fits(p.locator('#compare'));
        const search = p.getByRole('searchbox');
        await search.fill('asdfghjkl');
        await p.getByText(m.FAQ.empty).waitFor();
        await search.press('Escape');
        assert.equal(await p.locator('#faq-list details:visible').count(), 9);
      }, '/orbit');
    });
  }
}
