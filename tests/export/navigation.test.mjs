import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const indexableKinds=['privacy','cookies','terms','licenses','delete'];
const kinds=[...indexableKinds,'provider'];
const locales=['uk','en'];
const guides=JSON.parse(await readFile('src/content/pages.json','utf8')).filter(page=>page.published).map(page=>page.slug);
const readRoute=async route=>(await readFile(`out${route}.html`,'utf8')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');

test('web app buttons use the separate production application origin', async () => {
  for (const locale of locales) {
    for (const route of ['/'+locale, `/${locale}/getting-started`, ...kinds.map(kind => `/${locale}/wiki/${kind}`)]) {
      const html = await readRoute(route);
      assert.doesNotMatch(html, /href="https:\/\/planit-demo\.web\.app/);
      assert.match(html, /href="https:\/\/app\.planitflow\.com"/);
    }
  }
});

test('root export redirects visitors before displaying content, keeps crawlers on the selector and provides a no-JavaScript fallback', async () => {
  const html = await readFile('out/index.html', 'utf8');
  const head = html.match(/<head>[\s\S]*?<\/head>/)?.[0];
  const script = head?.match(/<script\b[^>]*id="planit-locale-redirect"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'locale redirect must be inline in the initial head');
  assert.doesNotMatch(head, /http-equiv="refresh"/i, 'the x-default selector must not be an instant redirect for crawlers without JavaScript');
  assert.match(html, /<h1[^>]*>PlanIt/);
  assert.match(html, /href="\/uk"/);
  assert.match(html, /href="\/en"/);
  assert.doesNotMatch(head, /name="robots" content="[^"]*noindex/);
  for (const [saved, languages, expected] of [[null, ['en-US'], 'en'], [null, ['uk-UA'], 'uk'], ['en', ['uk-UA'], 'en'], [null, ['de-DE'], 'uk']]) {
    let destination;
    runInNewContext(script, {
      window: { localStorage: { getItem: () => saved }, location: { search: '?source=entry', hash: '#features', replace: url => { destination = url; } } },
      document: { cookie: '' },
      navigator: { languages },
    });
    assert.equal(destination, `/${expected}?source=entry#features`);
  }
  for (const userAgent of ['Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)']) {
    let destination;
    runInNewContext(script, {
      window: { localStorage: { getItem: () => null }, location: { search: '', hash: '', replace: url => { destination = url; } } },
      document: { cookie: '' },
      navigator: { languages: ['en-US'], userAgent },
    });
    assert.equal(destination, undefined, 'crawlers stay on the x-default language selector');
  }
  for (const locale of locales) assert.ok(!(await readFile(`out/${locale}.html`, 'utf8')).includes('id="planit-locale-redirect"'), 'explicit locale URLs must stay on their selected locale');
});

test('the exported dictionary only includes account deletion messages on the deletion page', async () => {
  for (const locale of locales) {
    const { AccountDeletion } = JSON.parse(await readFile(`src/i18n/locales/${locale}.json`, 'utf8'));
    for (const path of ['', '/orbit', '/download', ...guides.map(slug => '/' + slug), '/characters', '/updates', '/status', '/auth/action', ...kinds.map(kind => '/wiki/' + kind)]) {
      const html = await readFile(`out/${locale}${path}.html`, 'utf8');
      assert.equal(html.includes(AccountDeletion.errors.credentials), path === '/wiki/delete', locale + path);
    }
  }
});

test('global header only contains destinations, with equivalent mobile links', async () => {
  for (const locale of locales) {
    const html=await readRoute('/'+locale);
    const header=html.match(/<header\b[\s\S]*?<\/header>/)?.[0];
    assert.ok(header);
    assert.ok(!header.includes(`#features`),'features shortcut must stay out of the header');
    assert.match(header,/id="mobile-navigation"/);
    assert.equal([...header.replace(/<noscript>[\s\S]*?<\/noscript>/g, "").matchAll(new RegExp(`href="/${locale}/getting-started"`,'g'))].length,2,'getting started is reachable from desktop and mobile navigation');
    for (const kind of kinds) assert.equal([...header.matchAll(new RegExp(`href="/${locale}/wiki/${kind}"`,'g'))].length,2,kind+' desktop and mobile');
    for (const id of ['features','feature-lesson','feature-appearance','feature-tasks','feature-schedule','platforms']) assert.ok(html.includes(`id="${id}"`));
    const demos = html.match(/<section id="features"[\s\S]*?<nav [\s\S]*?<\/nav>/)?.[0];
    for (const id of ['lesson', 'tasks', 'schedule', 'appearance']) assert.ok(demos?.includes(`href="#feature-${id}"`));
    assert.ok(!header.includes('href="#feature-'));
  }
});
test('document switcher starts collapsed and exposes every document without JavaScript', async () => {
  for (const locale of locales) {
    for (const kind of kinds) {
      const html = await readRoute(`/${locale}/wiki/${kind}`);
      const disclosure = html.match(/<details\b[^>]*data-document-navigation[^>]*>[\s\S]*?<\/details>/)?.[0];
      assert.ok(disclosure, `${locale}/${kind}: document switcher is available in initial HTML`);
      assert.doesNotMatch(disclosure.match(/^<details\b[^>]*>/)[0], /\sopen(?:\s|=|>)/);
      assert.match(disclosure, /<summary\b[^>]*>[\s\S]*?\S[\s\S]*?<\/summary>/);
      for (const destination of kinds) assert.ok(disclosure.includes(`href="/${locale}/wiki/${destination}"`));
      const activeLinks = [...disclosure.matchAll(/<a\b[^>]*>/g)].map(match => match[0]).filter(link => link.includes('aria-current="page"'));
      assert.equal(activeLinks.length, 1);
      assert.ok(activeLinks[0].includes(`href="/${locale}/wiki/${kind}"`));
    }
  }
});

test('all document canonical URLs use the website origin',async()=>{
  for (const locale of locales) {
    const home=await readRoute('/'+locale);
    const homeCanonical=new URL(home.match(/rel="canonical" href="([^"]+)"/)[1]);
    for (const kind of kinds) {
      const html=await readRoute(`/${locale}/wiki/${kind}`);
      const url=new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]);
      assert.equal(url.origin,homeCanonical.origin);
      assert.equal(url.pathname,`/${locale}/wiki/${kind}`);
      assert.match(html,/aria-current="page"/);
    }
  }
});
test('every internal exported navigation destination and asset exists',async()=>{
  for (const locale of locales) {
    for (const route of ['/'+locale,`/${locale}/characters`,...kinds.map(kind=>`/${locale}/wiki/${kind}`),`/${locale}/wiki`,`/${locale}/auth/action`]) {
      const html=await readRoute(route);
      const raw=await readFile(`out${route}.html`,'utf8');
      const destinations=[...html.matchAll(/href="(\/[^"?]*)[^"]*"/g),...raw.matchAll(/src="(\/[^"?]*)[^"]*"/g)];
      for (const match of destinations) {
        const target=match[1].split('#')[0];
        if (!target) continue;
        const path=target==='/'?'out/index.html':'out'+target;
        const candidates=[path,path+'.html',path+'/index.html'];
        assert.ok((await Promise.all(candidates.map(file=>access(file).then(()=>true,()=>false)))).some(Boolean),route+' -> '+target);
      }
    }
  }
});

test('legal pages prerender localized titles and verified document bodies without loading assets',async()=>{
  const manifest=JSON.parse(await readFile('out/content/legal/manifest.json','utf8'));
  for (const locale of locales) {
    for (const kind of kinds) {
      const entry=manifest.locales[locale].documents[kind];
      const html=await readRoute(`/${locale}/wiki/${kind}`);
      const title=entry.metadata.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
      assert.ok(html.includes(title),`${locale}/${kind} title`);
      assert.match(html,new RegExp(`<h1 lang="${locale}"`));
      assert.ok(!html.includes('.loading.mdx'), `${locale}/${kind} must not fetch skeletons`);
      const body = html.match(/<article lang="(?:en|uk)"[\s\S]*?<\/article>/)?.[0];
      assert.ok(body?.includes('<section id="') && body.includes('<h2>'));
      assert.ok(!body.includes('{legalMetadata.'));
      if (kind === 'delete') {
        assert.ok(html.includes('href="https://app.planitflow.com/settings/account/delete"'));
        assert.ok(html.includes('href="#in-app"'));
        assert.ok(body.includes('planitflow.com/delete'));
        assert.ok(html.indexOf('id="delete-account"') > 0 && html.indexOf('id="delete-account"') < html.indexOf('<article'));
        assert.match(html, /autocomplete="current-password"|autoComplete="current-password"/i);
      }
      assert.ok(!html.includes('Офіційний текст документа доступний англійською.'));
    }
  }
});

test('social previews never reference localhost and exist on landing pages', async () => {
  for (const path of ['out/index.html','out/auth/action.html','out/404.html',...locales.map(locale=>`out/${locale}.html`)]) {
    const html = await readFile(path,'utf8');
    const images = [...html.matchAll(/<meta (?:property="og:image"|name="twitter:image") content="([^"]+)"/g)];
    assert.equal(images.length,2,path);
    for (const [,url] of images) assert.ok(!new URL(url).hostname.includes('localhost'),path+' '+url);
  }
  for (const locale of locales) {
    const html = await readFile(`out/${locale}.html`,'utf8');
    const images = [...html.matchAll(/<meta (?:property="og:image"|name="twitter:image") content="([^"]+)"/g)].map(([,url]) => url);
    assert.ok(images.every(url => url.endsWith(`/${locale}/opengraph-image`)),`${locale} social image`);
  }
  for (const [prefix,locale] of [['','en'],['uk/','uk'],['en/','en']]) {
    const expected = await readFile(`src/components/metadata/social-preview-${locale}-dark.png`);
    assert.ok((await readFile(`out/${prefix}opengraph-image`)).equals(expected),`${prefix}opengraph-image is ${locale}`);
  }
  await assert.rejects(readFile('out/twitter-image'));
});

test('both locales expose native FAQ answers and truthful application metadata in initial HTML', async () => {
  for (const locale of locales) {
    const raw=await readFile(`out/${locale}.html`,'utf8');
    const html=await readRoute('/'+locale);
    const canonical=new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]);
    const json=raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(json,locale+' application metadata');
    const application=JSON.parse(json);
    assert.equal(application['@type'],'SoftwareApplication');
    assert.equal(application.url,canonical.href);
    assert.equal(application.offers.price,0);
    assert.ok(!application.aggregateRating && !application.review,'ratings must not be fabricated');
    const faq=html.match(/<section id="faq"[\s\S]*?<\/section>/)?.[0];
    assert.ok(faq,locale+' FAQ');
    assert.match(faq,/PlanIt Orbit/);
    assert.match(faq,locale==='uk'?/Ціна Orbit залежить від країни/:/Orbit pricing varies by country/);
    assert.match(faq, locale === 'uk' ? /На Android, iOS або у вебверсії можна почати один пробний період на акаунт/ : /one trial per account on Android, iOS or the web/);
    assert.match(faq, locale === 'uk' ? /Підписку можна оформити у вебверсії, в App Store або Google Play/ : /Subscribe on the web, in the App Store or on Google Play/);
    assert.ok(html.includes('href="https://www.paddle.com/legal/refund-policy"'));
    assert.equal([...faq.matchAll(/<details\b/g)].length,16);
    assert.ok(faq.includes(`href="/${locale}/getting-started#scan"`));
    assert.ok(faq.includes('href="https://app.planitflow.com/assistant"'));
    assert.match(faq, locale === 'uk' ? /За 24 години можна отримати до 3 відповідей безкоштовно або до 25 з Orbit/ : /up to 3 replies per 24 hours for free or up to 25 with Orbit/);
    for (const match of faq.matchAll(/<details\b[\s\S]*?<\/details>/g)) {
      assert.match(match[0],/<summary\b[\s\S]*?<\/summary>/);
      assert.match(match[0],/<p\b[^>]*>[^<]+<\/p>/);
    }
    assert.doesNotMatch(raw,/<link[^>]+href="\/content\/legal\/[^\"]*loading\.mdx/,'home must not prefetch all legal placeholders');
  }
});

test('provider details are readable before checkout and stay out of search and shared assets', async () => {
  const details = JSON.parse(await readFile('src/content/provider.local.json', 'utf8'));
  const chunks = 'out/_next/static/chunks';
  for (const file of await readdir(chunks, { recursive: true })) {
    if (!file.endsWith('.js')) continue;
    const script = await readFile(chunks + '/' + file, 'utf8');
    assert.ok(!Object.values(details).some(value => script.includes(value)), 'Unexpected provider details in ' + file);
  }
  const sitemap = await readFile('out/sitemap.xml', 'utf8');
  const seo = await readFile('out/seo-manifest.json', 'utf8');
  const manifest = await readFile('out/content/legal/manifest.json', 'utf8');
  for (const locale of locales) {
    const route = `/${locale}/wiki/provider`;
    const html = await readRoute(route);
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article && !article.includes('{provider.'));
    assert.ok(html.includes('name="robots" content="noindex, nofollow"'));
    assert.ok(!sitemap.includes(route) && !seo.includes(route));
    assert.ok(article.includes(`href="/${locale}/wiki/terms"`));
    assert.ok(article.includes(`href="mailto:${details.email}"`));
    assert.ok(article.includes(`href="tel:${details.phone.replaceAll(' ', '')}"`));
    const template = await readFile(`out/content/legal/${locale === 'uk' ? 'uk/' : ''}provider.mdx`, 'utf8');
    const home = await readRoute('/' + locale);
    assert.ok(home.match(/<footer\b[\s\S]*?<\/footer>/)?.[0].includes(`href="${route}"`));
    for (const field of ['entry', 'taxId', 'phone', 'email', 'residence_' + locale]) {
      const value = details[field];
      assert.ok(article.includes(value), `${locale} missing ${field}`);
      for (const shared of [html.split('</head>')[0], home, template, manifest, seo]) {
        assert.ok(!shared.includes(value), `${locale} unexpected shared ${field}`);
      }
    }
    for (const [kind, section] of [['terms','contact'], ['privacy','scope'], ['privacy','contact']]) {
      const content = await readRoute(`/${locale}/wiki/${kind}`);
      const body = content.split(`<section id="${section}">`)[1]?.split('</section>')[0];
      assert.ok(body?.includes(`href="${route}"`), `${locale}/${kind}#${section}`);
    }
  }
});

test('sitemap includes each indexable language version and legal dates are stable source dates', async () => {
  const xml=await readFile('out/sitemap.xml','utf8');
  const manifest=JSON.parse(await readFile('out/content/legal/manifest.json','utf8'));
  const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match=>match[1]);
  const inventory=JSON.parse(await readFile('out/seo-manifest.json','utf8'));
  assert.equal(entries.length,inventory.pages.length);
  for(const locale of locales){
    for(const route of ['',...indexableKinds.map(kind=>`/wiki/${kind}`)]){
      const entry=entries.find(value=>new URL(value.match(/<loc>([^<]+)<\/loc>/)[1]).pathname===`/${locale}${route}`);
      assert.ok(entry,locale+route);
      for(const language of locales)assert.match(entry,new RegExp(`hreflang="${language}" href="[^\"]+/${language}${route}"`));
      if(route){
        const kind=route.split('/').at(-1);
        assert.ok(entry.includes(`<lastmod>${manifest.locales[locale].documents[kind].metadata.effectiveDate}`));
      }else assert.doesNotMatch(entry,/<lastmod>/,'home date must not be fabricated at build time');
    }
  }
});

test('brand identity, locale discovery and crawler signals agree on one indexable website', async () => {
  const root=await readFile('out/index.html','utf8');
  const origin=new URL(root.match(/rel="canonical" href="([^"]+)"/)[1]).origin;
  for(const route of ['','uk','en']){
    const html=await readFile(`out/${route || 'index'}.html`,'utf8');
    const identities=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match=>JSON.parse(match[1]));
    const websites=identities.filter(value=>value['@type']==='WebSite');
    assert.equal(websites.length,1,route+' one website identity');
    assert.equal(websites[0].name,'PlanIt');
    assert.ok(websites[0].alternateName.includes('PlanItflow'),route+' connects the domain name to PlanIt');
    assert.equal(websites[0].url,`${origin}/`);
    assert.deepEqual(websites[0].inLanguage,['uk','en']);
    const visible=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi,'');
    assert.match(visible,/PlanItflow/,'the alternative name must also be visible to users');
    assert.doesNotMatch(html, /name="robots" content="[^"]*noindex/);
    const languages=Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi)].map(([,language,url])=>[language,new URL(url).href]));
    assert.equal(languages['x-default'],`${origin}/`);
    for(const locale of locales) assert.equal(languages[locale],`${origin}/${locale}`);
  }
  const robots=await readFile('out/robots.txt','utf8');
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  assert.doesNotMatch(robots,/Disallow: \/(?:\r?\n|$)/);
  for(const route of ['auth/action',...locales.map(locale=>`${locale}/auth/action`)]){
    const html=await readFile(`out/${route}.html`,'utf8');
    assert.match(html,/name="robots" content="noindex, nofollow"/,'account actions must stay out of search');
  }
});

test('download keeps all three destinations in the initial HTML and preserves the selected language', async () => {
  const entry = await readFile('out/download.html', 'utf8');
  const script = entry.match(/<script\b[^>]*id="planit-locale-redirect"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  for (const locale of locales) {
    let destination;
    runInNewContext(script, {
      window: {
        localStorage: { getItem: () => locale },
        location: { pathname: '/download', search: '?src=qr', hash: '#platforms', replace: url => { destination = url; } },
      },
      navigator: {},
    });
    assert.equal(destination, `/${locale}/download?src=qr#platforms`);
    const home = await readRoute('/' + locale);
    const header = home.match(/<header\b[\s\S]*?<\/header>/)?.[0];
    assert.equal(header.split(`href="/${locale}/download"`).length - 1, 2);
  }
  for (const route of ['/download', '/uk/download', '/en/download']) {
    const html = await readRoute(route);
    const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
    assert.ok(main);
    assert.equal(main.match(/<h1\b/g)?.length, 1);
    for (const url of ['https://apps.apple.com/app/id6844766017', 'https://play.google.com/store/apps/details?id=com.artomk.planit', 'https://app.planitflow.com']) {
      assert.ok(main.includes(`href="${url}"`), `${route}: ${url}`);
    }
  }
});

test('status preserves language, links to dated releases and never pre-renders a successful check', async () => {
  const entry = await readFile('out/status.html', 'utf8');
  const script = entry.match(/<script\b[^>]*id="planit-locale-redirect"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  const versions = JSON.parse(await readFile('src/content/store-versions.json', 'utf8'));
  for (const locale of locales) {
    const route = `/${locale}/status`;
    const messages = JSON.parse(await readFile(`src/i18n/locales/${locale}.json`, 'utf8'));
    assert.ok(entry.includes(`href="${route}"`));
    let destination;
    runInNewContext(script, {
      window: {
        localStorage: { getItem: () => locale },
        location: { pathname: '/status/', search: '?from=app', hash: '#check', replace: url => { destination = url; } },
      },
      navigator: {},
    });
    assert.equal(destination, route + '?from=app#check');
    const home = await readRoute('/' + locale);
    for (const [tag, count] of [['header', 2], ['footer', 1]]) {
      const section = home.split('<' + tag)[1].split('</' + tag + '>')[0];
      assert.equal(section.split(`href="${route}"`).length - 1, count);
    }
    const main = (await readRoute(route)).match(/<main\b[\s\S]*?<\/main>/)[0];
    assert.ok(!main.includes(messages.Status.reachable));
    assert.ok(main.includes(messages.Status.noScript));
    assert.ok(main.includes(messages.Status.publicScope));
    assert.ok(!main.includes(messages.Status.scope));
    for (const value of [versions.ios, versions.android, 'apps.apple.com/app/id6844766017', 'play.google.com/store/apps/details?id=com.artomk.planit', 'mailto:']) {
      assert.ok(main.includes(value), `${route} contains ${value}`);
    }
    for (const platform of ['ios', 'android']) {
      const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(versions.checkedOn[platform]));
      assert.ok(main.includes(date));
      assert.ok(main.includes(versions.history.find(item => item.platform === platform).date));
    }
  }
});

test('visitors can reach help, both stores and the download page from the relevant sections', async () => {
  for (const locale of locales) {
    const home = await readRoute('/' + locale);
    const header = home.match(/<header\b[\s\S]*?<\/header>/)[0];
    const footer = home.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    const faq = home.match(/<section id="faq"[\s\S]*?<\/section>/)[0];
    const faqLink = `href="/${locale}#faq"`;
    assert.equal(header.split(faqLink).length - 1, 2);
    assert.ok(footer.includes(faqLink));
    assert.ok(footer.includes('href="mailto:'));
    assert.ok(faq.includes(`href="/${locale}/wiki/delete"`));
    for (const host of ['play.google.com', 'apps.apple.com']) {
      const stores = footer.match(/<a\b[^>]+>/g).filter(tag => tag.includes(host));
      assert.equal(stores.length, 1);
      assert.ok(stores[0].includes('rel="noopener noreferrer"'));
    }
    const guide = (await readRoute(`/${locale}/getting-started`)).match(/<article\b[\s\S]*?<\/article>/)[0];
    assert.ok(guide.includes(`href="/${locale}/download"`));
    const download = await readRoute(`/${locale}/download`);
    const messages = JSON.parse(await readFile(`src/i18n/locales/${locale}.json`, 'utf8'));
    const code = download.match(/<svg\b[^>]*role="img"[^>]*>/g)?.find(tag => tag.includes(`aria-label="${messages.Download.codeAlt}"`));
    assert.ok(code, 'the download code has a localized accessible name');
    assert.ok(download.includes('https://planitflow.com/download'));
  }
});

test('release history is localized, accessible without scripts, and linked with status', async () => {
  const entry = await readFile('out/updates.html', 'utf8');
  const script = entry.match(/<script\b[^>]*id="planit-locale-redirect"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  const versions = JSON.parse(await readFile('src/content/store-versions.json', 'utf8'));
  for (const locale of locales) {
    let destination;
    const path = `/${locale}/updates`;
    runInNewContext(script, {
      window: {
        localStorage: { getItem: () => locale },
        location: { pathname: '/updates', search: '?ref=app', hash: '#top', replace: url => { destination = url; } },
      },
      navigator: {},
    });
    assert.equal(destination, path + '?ref=app#top');
    assert.ok(entry.includes(`href="${path}"`));
    const messages = JSON.parse(await readFile(`src/i18n/locales/${locale}.json`, 'utf8'));
    const main = (await readRoute(path)).match(/<main\b[\s\S]*?<\/main>/)[0];
    const status = (await readRoute(`/${locale}/status`)).match(/<main\b[\s\S]*?<\/main>/)[0];
    assert.ok(status.includes(`href="${path}"`));
    assert.ok(!status.includes(messages.Status.states.up));
    assert.ok(!status.includes(messages.Status.clear));
    assert.ok(main.includes(`href="/${locale}/status"`));
    for (const { version, date } of versions.history) {
      assert.ok(main.includes(version));
      assert.ok(main.includes(`dateTime="${date}"`));
    }
    for (const note of Object.values(messages.Updates.notes)) assert.ok(main.includes(note.title));
  }
});

test('Orbit keeps localized entry links, billing terms and the web checkout visible without JavaScript', async () => {
  const entry = await readFile('out/orbit.html', 'utf8');
  const script = entry.match(/<script\b[^>]*id="planit-locale-redirect"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  for (const locale of locales) {
    const path = `/${locale}/orbit`;
    let destination;
    runInNewContext(script, {
      window: {
        localStorage: { getItem: () => locale },
        location: { pathname: '/orbit', search: '?ref=home', hash: '#compare', replace: url => { destination = url; } },
      },
      navigator: {},
    });
    assert.equal(destination, path + '?ref=home#compare');
    assert.ok(entry.includes(`href="${path}"`));
    const home = await readRoute('/' + locale);
    const link = `href="${path}"`;
    assert.ok(home.match(/<header\b[\s\S]*?<\/header>/)?.[0].includes(link));
    assert.ok(home.match(/<footer\b[\s\S]*?<\/footer>/)?.[0].includes(link));
    assert.ok(home.match(/<details[^>]+data-faq="price"[\s\S]*?<\/details>/)?.[0].includes(`href="${path}#compare"`));
    const html = await readRoute(path);
    assert.equal(new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]).pathname, path);
    const main = html.match(/<main\b[\s\S]*?<\/main>/)[0];
    const hero = main.match(/<header\b[\s\S]*?<\/header>/)[0];
    assert.match(hero, /PlanIt Orbit/);
    for (const scene of ['flight', 'week', 'focus', 'cloud']) {
      await checkScene(main, `/images/orbit/${scene}.svg`, /alt=""/, scene === 'focus' ? 3 : 2);
    }
    assert.doesNotMatch(main, /1[,.]99 USD|USD 1[.]99/);
    assert.equal([...main.matchAll(/data-orbit-price=/g)].length, 2);
    assert.match(hero, locale === 'uk' ? /Ціна залежить від країни/ : /Price varies by country/);
    assert.match(hero, locale === 'uk' ? /поновлюється щомісяця до скасування/ : /renew monthly until you cancel/);
    assert.match(hero, locale === 'uk' ? /7 днів без картки й без списань/ : /7 days\. No card, no automatic charge/);
    assert.match(hero, locale === 'uk' ? /Почати пробний період можна на Android, iOS або у вебверсії один раз на акаунт/ : /Start your trial on Android, iOS or the web, once per account/);
    assert.match(hero, locale === 'uk' ? /Підписку можна оформити у вебверсії, в App Store або Google Play/ : /Subscribe on the web, in the App Store or on Google Play/);
    assert.ok(hero.includes('href="https://app.planitflow.com/orbit"'));
    const { Orbit: copy, Platforms } = JSON.parse(await readFile('src/i18n/locales/' + locale + '.json', 'utf8'));
    const table = main.match(/<table id="plans"[\s\S]*?<\/table>/)[0];
    const rows = new Map([...table.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map(([row]) => {
      const [label, ...values] = [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)]
        .map(([, cell]) => cell.replace(/<[^>]*>/g, '').trim());
      return [label, values];
    }));
    const unit = locale === 'uk' ? 'МБ' : 'MB';
    assert.deepEqual(rows.get(copy.monthly), [copy.free, copy.price]);
    assert.deepEqual(rows.get(copy.plans), [locale === 'uk' ? '1 за 7 днів' : '1 per 7 days', copy.unlimited]);
    assert.deepEqual(rows.get(copy.storage), ['50 ' + unit, '500 ' + unit]);
    assert.deepEqual(rows.get(copy.file), ['20 ' + unit, '20 ' + unit]);
    assert.deepEqual(rows.get(copy.assistant), ['3', '25']);
    assert.deepEqual(rows.get(copy.changes), ['5', '5']);
    assert.deepEqual(rows.get(copy.scans), ['10', '20']);
    assert.deepEqual(rows.get(copy.offsets), ['1', '5']);
    assert.deepEqual(rows.get(copy.icons), ['32', '56']);
    assert.deepEqual(rows.get(copy.pictures), ['10', '13']);
    for (const key of ['timer', 'urgency', 'checklists', 'weekly', 'schedules', 'tasks', 'sync', 'reminders', 'widgets']) {
      assert.deepEqual(rows.get(copy[key].replace("{platforms}", Platforms.mobile)), [copy.yes, copy.yes], key);
    }
    for (const key of ['replan', 'bulk', 'blockTimer', 'recurring', 'forecast', 'exam', 'update', 'reports', 'custom', 'themes', 'ads']) {
      assert.deepEqual(rows.get(copy[key]), [copy.no, copy.yes], key);
    }
    assert.ok(main.includes(`href="/${locale}/wiki/terms"`));
    assert.ok(main.includes(`href="/${locale}/wiki/privacy"`));
    assert.ok(main.includes(`href="/${locale}/wiki/provider"`));
    assert.ok(main.includes('href="https://www.paddle.com/legal/refund-policy"'));
  }
});

async function checkScene(main, src, alt, version = 2) {
  const picture = main.match(/<picture\b[\s\S]*?<\/picture>/g)?.find(tag => tag.includes(src));
  assert.ok(picture, src);
  assert.match(picture, /media="\(prefers-reduced-motion: no-preference\)"/);
  assert.ok(picture.includes(`${src}?motion=${version}#play"`));
  assert.ok(picture.includes(`src="${src}?v=${version}#still"`));
  assert.match(picture, alt);
  const svg = await readFile('out' + src, 'utf8');
  assert.match(svg, /@media \(prefers-reduced-motion: no-preference\)/);
  if (version === 2) {
    assert.match(svg, /<svg[^>]*id="still"/);
    assert.match(svg, /svg:not\(:target\).*animation:/);
  } else {
    assert.match(svg, /<svg[^>]*id="play"/);
    assert.match(svg, /svg:target .*animation:/);
  }
}

test('Plum, Blym and Orbi have a localized story, accessible illustrations and a short entry URL', async () => {
  const entry = await readFile('out/characters.html', 'utf8');
  const script = entry.match(/<script\b[^>]*id="planit-locale-redirect"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  for (const locale of locales) {
    const path = `/${locale}/characters`;
    let destination;
    runInNewContext(script, {
      window: {
        localStorage: { getItem: () => locale },
        location: { pathname: '/characters', search: '?ref=home', hash: '#story', replace: url => { destination = url; } },
      },
      navigator: {},
    });
    assert.equal(destination, path + '?ref=home#story');
    const link = `href="${path}"`;
    assert.ok(entry.includes(link));
    const home = await readRoute('/' + locale);
    assert.ok(home.match(/<header\b[\s\S]*?<\/header>/)?.[0].includes(link));
    assert.ok(home.match(/<footer\b[\s\S]*?<\/footer>/)?.[0].includes(link));
    const html = await readRoute(path);
    assert.equal(new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]).pathname, path);
    const main = html.match(/<main\b[\s\S]*?<\/main>/)[0];
    assert.equal(main.match(/<h1\b/g)?.length, 1);
    const quote = main.match(/<blockquote\b[^>]*>(.*?)<\/blockquote>/)[1];
    assert.equal(quote.replace(/<[^>]*>/g, ''), locale === 'uk' ? '«Дякую, містере Зірочко!»' : '“Thank you, Mr. Star!”');
    assert.match(quote, /data-character="blym"/);
    assert.ok(main.includes(locale === 'uk' ? 'Блим-блим!' : 'Blink, blink!'));
    assert.ok(main.includes('href="#story"') && main.includes('id="story"'));
    assert.ok(main.includes(`href="/${locale}/orbit"`));

    const orbi = locale === 'uk' ? 'Орбі' : 'Orbi';
    assert.ok(main.match(/<h1\b[^>]*>(.*?)<\/h1>/)?.[1].includes(orbi));
    assert.ok(main.includes('id="orbi"') && main.includes('18:00'));
    for (const state of ['idle', 'thinking', 'answered', 'listening']) {
      assert.ok(main.includes(`data-state="${state}"`), state);
    }
    for (const scene of ['flight', 'plum', 'blym', 'orbi', 'thanks', 'map', 'concert', 'atlas']) {
      const src = `/images/characters/${scene}.svg`;
      const version = scene === 'atlas' ? 4 : scene === 'thanks' ? 3 : 2;
      await checkScene(main, src, /alt="[^"]+"/, version);
    }
  }
});

test('every guide is reachable from the footer, the other guides and the related FAQ answer', async () => {
  for (const locale of locales) {
    const home = await readRoute('/' + locale);
    const footer = home.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    const faq = home.match(/<section id="faq"[\s\S]*?<\/section>/)[0];
    for (const slug of ['alternating-weeks', 'share-schedule']) assert.ok(faq.includes(`href="/${locale}/${slug}"`), slug);
    for (const slug of guides) {
      assert.ok(footer.includes(`href="/${locale}/${slug}"`), slug);
      const article = (await readRoute(`/${locale}/${slug}`)).match(/<article\b[\s\S]*?<\/article>/)[0];
      for (const other of guides) assert.equal(article.includes(`href="/${locale}/${other}"`), other !== slug, `${slug} -> ${other}`);
    }
  }
});
