import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const kinds=['privacy','cookies','terms','licenses','delete'];
const locales=['uk','en'];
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

test('homepage pairs one official App Store and one Google Play badge in the hero, text store links elsewhere, and the Smart App Banner only on install pages', async () => {
  const appStoreLink = /<a\b[^>]*href="https:\/\/apps\.apple\.com\/app\/id6844766017"[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>/g;
  const playLink = /<a\b[^>]*href="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.artomk\.planit"[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>/g;
  for (const locale of locales) {
    const home = await readRoute('/'+locale);
    const header = home.match(/<header\b[\s\S]*?<\/header>/)?.[0];
    const footer = home.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
    const hero = home.match(/<section id="top"[\s\S]*?<\/section>/)?.[0] ?? '';
    const platforms = home.match(/<section id="platforms"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.equal([...home.matchAll(/src="\/badges\/app-store-[^"]+"/g)].length, 1, `${locale}: one App Store badge per layout`);
    assert.equal([...home.matchAll(/src="\/badges\/google-play-[^"]+"/g)].length, 1, `${locale}: one Google Play badge per layout`);
    assert.match([...hero.matchAll(appStoreLink)][0]?.[1] ?? '', new RegExp(`src="/badges/app-store-${locale}-black\\.svg"`), `${locale}: hero App Store badge is the localized black artwork`);
    assert.match([...hero.matchAll(playLink)][0]?.[1] ?? '', new RegExp(`src="/badges/google-play-${locale}\\.png"`), `${locale}: hero Google Play badge is the localized artwork`);
    for (const [store, link] of [['App Store', appStoreLink], ['Google Play', playLink]]) {
      for (const [name, html] of [['header', header], ['platforms', platforms], ['footer', footer]]) {
        const links = [...(html ?? '').matchAll(link)];
        assert.ok(links.length, `${locale} ${name} links to ${store}`);
        for (const [anchor, content] of links) {
          assert.ok(anchor.includes(store), `${locale} ${name} ${store} link has an accessible name`);
          assert.doesNotMatch(content, /<img\b/, `${locale} ${name} ${store} link is text, not a second badge`);
        }
      }
    }
    assert.doesNotMatch(home, /In development|У розробці/);
    assert.match(footer, /href="mailto:planit\.app\.support@gmail\.com"[^>]*>(?:(?!<\/a>)[\s\S])*planit\.app\.support@gmail\.com/);
    assert.match(footer, new RegExp(`href="/${locale}/wiki/delete"`));
    for (const route of ['/'+locale, `/${locale}/getting-started`]) assert.match(await readFile(`out${route}.html`, 'utf8'), /<meta name="apple-itunes-app" content="app-id=6844766017"\/>/, route);
    for (const kind of kinds) assert.doesNotMatch(await readFile(`out/${locale}/wiki/${kind}.html`, 'utf8'), /apple-itunes-app/, `${locale}/${kind}`);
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

test('global header only contains destinations, with equivalent mobile links', async () => {
  for (const locale of locales) {
    const html=await readRoute('/'+locale);
    const header=html.match(/<header\b[\s\S]*?<\/header>/)?.[0];
    assert.ok(header);
    assert.ok(!header.includes(`#features`),'features shortcut must stay out of the header');
    assert.match(header,/id="mobile-navigation"/);
    assert.equal([...header.matchAll(new RegExp(`href="/${locale}/getting-started"`,'g'))].length,2,'getting started is reachable from desktop and mobile navigation');
    for (const kind of kinds) assert.equal([...header.matchAll(new RegExp(`href="/${locale}/wiki/${kind}"`,'g'))].length,2,kind+' desktop and mobile');
    for (const id of ['features','feature-lesson','feature-appearance','feature-tasks','feature-schedule','platforms']) assert.ok(html.includes(`id="${id}"`));
    assert.ok(!html.includes('href="#feature-'),'intro shortcuts must not return');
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
    for (const route of ['/'+locale,...kinds.map(kind=>`/${locale}/wiki/${kind}`),`/${locale}/wiki`,`/${locale}/auth/action`]) {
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

test('legal pages prerender complete articles in both languages',async()=>{
  const manifest=JSON.parse(await readFile('out/content/legal/manifest.json','utf8'));
  for (const locale of locales) {
    for (const kind of kinds) {
      const entry=manifest.locales[locale].documents[kind];
      const html=await readRoute(`/${locale}/wiki/${kind}`);
      const title=entry.metadata.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
      assert.ok(html.includes(title),`${locale}/${kind} title`);
      assert.match(html,new RegExp(`<h1 lang="${locale}"`));
      const article=html.match(/<article\b[^>]*>[\s\S]*?<\/article>/)?.[0];
      assert.ok(article,`${locale}/${kind} prerendered article`);
      assert.match(article,new RegExp(`<article\\b[^>]*lang="${locale}"`));
      assert.match(article,/<section\b[^>]*>\s*<h2\b[^>]*>[^<]+/);
      assert.doesNotMatch(article,/<span\b[^>]*class="sk(?:\s|")/);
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
    assert.equal([...faq.matchAll(/<details\b/g)].length,10);
    for (const match of faq.matchAll(/<details\b[\s\S]*?<\/details>/g)) {
      assert.match(match[0],/<summary\b[\s\S]*?<\/summary>/);
      assert.match(match[0],/<p\b[^>]*>[^<]+<\/p>/);
    }
    assert.doesNotMatch(raw,/<link[^>]+href="\/content\/legal\/[^\"]*loading\.mdx/,'home must not prefetch all legal placeholders');
  }
});

test('sitemap includes every language version and legal dates are stable source dates', async () => {
  const xml=await readFile('out/sitemap.xml','utf8');
  const manifest=JSON.parse(await readFile('out/content/legal/manifest.json','utf8'));
  const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match=>match[1]);
  const inventory=JSON.parse(await readFile('out/seo-manifest.json','utf8'));
  assert.equal(entries.length,inventory.pages.length);
  for(const locale of locales){
    for(const route of ['',...kinds.map(kind=>`/wiki/${kind}`)]){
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
