# Graph Report - PlanIt-website  (2026-12-22)

## Corpus Check
- 169 files · ~200,743 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .csv 4, (none) 3, .ico 1)

## Summary
- 1365 nodes · 2598 edges · 95 communities (63 shown, 32 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d72e20a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- FeatureShowcase.tsx
- metadata
- [locale]/layout.tsx
- package.json
- react
- AuthActionClient.tsx
- Знахідки за пріоритетом
- compilerOptions
- browser.test.mjs
- PixelDisplay.tsx
- AuthActionClient.tsx
- Asciify.tsx
- FeatureShowcase.tsx
- scripts
- LegalDocumentRoute.tsx
- eslint.config.mjs
- Аудит PlanIt
- firebase.ts
- createLiquid
- 4. Чи продає сайт програму
- lib/monitor.mjs
- LegalDocument.tsx
- ref_node_path
- [locale]/opengraph-image/route.ts
- global-not-found-client.tsx
- account-deletion-client.ts
- next
- Знахідки за пріоритетом
- This is NOT the Next.js you know
- next
- Дизайн та взаємодія PlanIt
- Header
- package.json
- Дизайн та взаємодія PlanIt
- LessonCard.tsx
- global-not-found-client.tsx
- global-not-found-client.tsx
- SITE_URL
- src_i18n_locales_en
- verify-export.mjs
- InteractiveGridPattern.tsx
- LessonCardAccent.tsx
- (entry)/layout.tsx
- devDependencies
- ref_node_fs
- ThemeProvider.tsx
- ThemeToggle.tsx
- SEO-виправлення — 07.11.2026
- [locale]/page.tsx
- cookies.loading.mdx
- package.json
- monitor.test.mjs
- AUDIT.md
- next-intl
- clsx
- react-icons
- playwright-core
- ThemeProvider.tsx
- sync-legal-documents.mjs
- Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?
- TasksDemo.tsx
- LessonCardAccent.tsx
- monitor.test.mjs
- ServerMonitor.tsx
- @types/caseless@^0.12.5
- @types/jsonwebtoken@^9.0.10
- postcss.config.mjs
- CLAUDE.md
- @types/request@^2.48.13
- @types/three@^0.185.0
- legal/delete.mdx

## God Nodes (most connected - your core abstractions)
1. `react` - 44 edges
2. `next-intl` - 43 edges
3. `next` - 42 edges
4. `scripts` - 36 edges
5. `@phosphor-icons/react` - 30 edges
6. `createLiquid()` - 25 edges
7. `initializeAsciify()` - 24 edges
8. `createPageMetadata()` - 20 edges
9. `PixelDisplay()` - 20 edges
10. `framer-motion` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Палітра та контраст` --references--> `LessonPreview()`  [INFERRED]
  DESIGN.md → src/components/features/DemoPrimitives.tsx
- `P1 — Аналітика могла ігнорувати останній вибір і scope документів` --references--> `isAnalyticsPage()`  [INFERRED]
  AUDIT.md → src/lib/analytics-consent.ts
- `Компоненти, стани та поверхні` --references--> `isAnalyticsPage()`  [INFERRED]
  DESIGN.md → src/lib/analytics-consent.ts
- `P2 — Зміна мови губила query/hash account actions` --references--> `buildLocaleUrl()`  [INFERRED]
  AUDIT.md → src/lib/site.ts
- `Навігація` --references--> `buildLocaleUrl()`  [INFERRED]
  DESIGN.md → src/lib/site.ts

## Import Cycles
- None detected.

## Communities (95 total, 32 thin omitted)

### Community 0 - "FeatureShowcase.tsx"
Cohesion: 0.03
Nodes (59): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+51 more)

### Community 1 - "metadata"
Cohesion: 0.06
Nodes (56): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+48 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.08
Nodes (43): P1 — Аналітика могла ігнорувати останній вибір і scope документів, MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose() (+35 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (43): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+35 more)

### Community 4 - "react"
Cohesion: 0.07
Nodes (34): FeatureStage(), clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise() (+26 more)

### Community 5 - "AuthActionClient.tsx"
Cohesion: 0.05
Nodes (33): AuthActionEntryPage(), metadata, RedirectFallback(), metadata, metadata, metadata, metadata, AuthActionPage() (+25 more)

### Community 6 - "Знахідки за пріоритетом"
Cohesion: 0.09
Nodes (32): createLiquid(), applySplat(), bindTexture(), blit(), compile(), createDoubleTarget(), createProgram(), createTarget() (+24 more)

### Community 7 - "compilerOptions"
Cohesion: 0.06
Nodes (36): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+28 more)

### Community 8 - "browser.test.mjs"
Cohesion: 0.20
Nodes (3): axe, docs, view

### Community 9 - "PixelDisplay.tsx"
Cohesion: 0.10
Nodes (26): navigate(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses(), getSectionNavUrl() (+18 more)

### Community 10 - "AuthActionClient.tsx"
Cohesion: 0.09
Nodes (33): Компоненти, стани та поверхні, @phosphor-icons/react, react, Template(), TemplateProps, AppearanceDemo(), initialAppearance, subjectIcons (+25 more)

### Community 11 - "Asciify.tsx"
Cohesion: 0.14
Nodes (15): framer-motion, ScrollRevealProps, AppShowcase(), cards, FeatureId, FeaturePreview(), previewIntroDelay, BentoCard() (+7 more)

### Community 12 - "FeatureShowcase.tsx"
Cohesion: 0.14
Nodes (23): Що змінено, EntryPage(), image, metadata, generateMetadata(), ContentPage(), dynamicParams, generateMetadata() (+15 more)

### Community 13 - "scripts"
Cohesion: 0.09
Nodes (12): typescript, fail(), setup(), kinds, locales, { outputText }, { outputText }, api (+4 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.12
Nodes (22): collectChecks(), config, historyDir, historyFile, interval, probes, readHistory(), saveCheck() (+14 more)

### Community 15 - "eslint.config.mjs"
Cohesion: 0.13
Nodes (21): checkApp(), checkWebsite(), ConnectionCheck(), Result, Props, StatusPage(), generateMetadata(), Props (+13 more)

### Community 16 - "Аудит PlanIt"
Cohesion: 0.13
Nodes (11): AnimatedScheduleCode(), AnimationOptions, CodeGlyph, createScheduleCodeAnimation(), advance(), between(), nextCharacter(), reveal() (+3 more)

### Community 17 - "firebase.ts"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 18 - "createLiquid"
Cohesion: 0.11
Nodes (18): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 5. Які запитання залишаються без зручної відповіді, 6. Перевірка достовірності (+10 more)

### Community 19 - "4. Чи продає сайт програму"
Cohesion: 0.40
Nodes (5): 4. Чи продає сайт програму, Виміряна відстань до важливих відповідей, Де слабшає переконання, Для кого він уже працює, Пропозиція змісту першого екрана

### Community 20 - "lib/monitor.mjs"
Cohesion: 0.15
Nodes (17): createFlameWrap(), frame(), onMotionChange(), render(), start(), syncCanvasSize(), uploadContent(), DEFAULTS (+9 more)

### Community 21 - "LegalDocument.tsx"
Cohesion: 0.09
Nodes (37): CookiesPage(), generateMetadata(), DeletePage(), generateMetadata(), generateMetadata(), LicensesPage(), generateMetadata(), PrivacyPage() (+29 more)

### Community 22 - "ref_node_path"
Cohesion: 0.12
Nodes (7): root, documents, legalDirectory, manifest, args, expectedRelease, responseCache

### Community 23 - "[locale]/opengraph-image/route.ts"
Cohesion: 0.24
Nodes (8): DownloadLink(), DownloadRedirect(), DownloadPage(), generateMetadata(), Props, crawlerUserAgentPattern, localeRedirectScript, mobileStoreUrl()

### Community 24 - "global-not-found-client.tsx"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "account-deletion-client.ts"
Cohesion: 0.10
Nodes (42): firebase, AccountDeletionPanel(), changeStep(), clearSession(), lookup(), run(), signedIn(), submitDeletion() (+34 more)

### Community 26 - "next"
Cohesion: 0.11
Nodes (19): dependencies, firebase@^12.15.0, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, parse5@^7.3.0, @phosphor-icons/react@^2.1.10 (+11 more)

### Community 27 - "Знахідки за пріоритетом"
Cohesion: 0.13
Nodes (15): P1 — Mobile header втрачав частину destinations, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets, P2 — Stale legal manifest і cached 404 ламали читання/retry (+7 more)

### Community 28 - "This is NOT the Next.js you know"
Cohesion: 0.23
Nodes (15): assertRouteContinuity(), readSiteConfig(), sha256(), verifyVerificationFiles(), npm(), parseOptions(), previewUrl(), visit() (+7 more)

### Community 29 - "next"
Cohesion: 0.08
Nodes (18): nextConfig, withNextIntl, next, next-intl, CharactersPage(), generateMetadata(), Props, features (+10 more)

### Community 30 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.12
Nodes (16): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Завантаження PlanIt — 15.12.2026, Оновлення айдентики 18.10.2026, Палітра та контраст, Перший візит, підтримка та завантаження — 15.12.2026, Пошук Google та коренева адреса — 24.10.2026 (+8 more)

### Community 31 - "Header"
Cohesion: 0.22
Nodes (7): P2 — Зміна мови губила query/hash account actions, Навігація, Header(), changeLocale(), links(), HeaderLink(), buildLocaleUrl()

### Community 32 - "package.json"
Cohesion: 0.20
Nodes (9): firebase-tools@^15.24.0, @types/react@^19, @types/ws@^8.18.1, name, private, version, firebase-tools, @types/react (+1 more)

### Community 33 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.21
Nodes (15): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+7 more)

### Community 34 - "LessonCard.tsx"
Cohesion: 0.20
Nodes (12): ElasticLayerOptions, LessonCard(), LessonCardProps, positiveModulo(), resolveLessonAppearance(), SubjectTheme, subjectThemes, useElasticFollower() (+4 more)

### Community 35 - "global-not-found-client.tsx"
Cohesion: 0.19
Nodes (9): copy, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, NotFoundContent(), subscribeToLocale(), GlobalNotFound() (+1 more)

### Community 36 - "global-not-found-client.tsx"
Cohesion: 0.21
Nodes (9): generateMetadata(), LocaleLayout(), locales, LocalePreference(), FloatingSectionNavigation(), ContentPageData, contentPages, ContentPageText (+1 more)

### Community 37 - "SITE_URL"
Cohesion: 0.20
Nodes (4): metadata, metadata, dynamic, SITE_URL

### Community 38 - "src_i18n_locales_en"
Cohesion: 0.12
Nodes (16): args, failures, observations, output, request(), responses, root, collectSeo() (+8 more)

### Community 39 - "verify-export.mjs"
Cohesion: 0.21
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 40 - "InteractiveGridPattern.tsx"
Cohesion: 0.31
Nodes (7): BreakCard(), BreakCardProps, GridSurface(), GridSurfaceProps, InteractiveGridPattern(), InteractiveGridPatternProps, cn()

### Community 41 - "LessonCardAccent.tsx"
Cohesion: 0.28
Nodes (7): LessonData, AccentDepth, createSeededRandom(), LessonCardAccent(), LessonCardAccentProps, pick(), timePresets

### Community 42 - "(entry)/layout.tsx"
Cohesion: 0.21
Nodes (12): Check, colors, icons, Incident, isLocalPreview(), LocalMonitor(), readStatus(), ServerMonitor() (+4 more)

### Community 43 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, axe-core@^4.14.1, tailwindcss@^4, @tailwindcss/postcss@^4, @types/ms@^2.1.0, @types/node@^20, @types/react-dom@^19, @types/tough-cookie@^4.0.5 (+8 more)

### Community 44 - "ref_node_fs"
Cohesion: 0.43
Nodes (3): file, reservedSlugs, validateContentPages()

### Community 45 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (7): getSystemTheme(), getTheme(), setTheme(), subscribe(), Theme, ThemeContext, ThemeProvider()

### Community 46 - "ThemeToggle.tsx"
Cohesion: 0.60
Nodes (5): useTheme(), getClientSnapshot(), getServerSnapshot(), subscribe(), ThemeToggle()

### Community 47 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.33
Nodes (8): nextSnapshot(), parseVersions(), readListing(), request(), snapshot, syncVersions(), updatePlatform(), lookup

### Community 48 - "[locale]/page.tsx"
Cohesion: 0.28
Nodes (11): DownloadEntry(), metadata, Home(), FeatureShowcase(), ScrollReveal(), AccentRule(), CallToAction(), FAQ() (+3 more)

### Community 49 - "cookies.loading.mdx"
Cohesion: 0.18
Nodes (5): base, glyphs, { outputText }, settled, tops

### Community 50 - "package.json"
Cohesion: 0.20
Nodes (9): ASCII-декорації Epic та адаптація для PlanIt, Вартість і супровід, Власні форми PlanIt, Джерела й межі висновків, Композиція, теми та адаптивність, Підтверджена будова Epic, Сценарій руху в PlanIt, Чому попереднє рішення PlanIt перестало працювати (+1 more)

### Community 51 - "monitor.test.mjs"
Cohesion: 0.40
Nodes (5): failure(), offline, results, sample(), start

### Community 52 - "AUDIT.md"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 53 - "next-intl"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 58 - "ThemeProvider.tsx"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 59 - "sync-legal-documents.mjs"
Cohesion: 0.25
Nodes (6): args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot

### Community 60 - "Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?"
Cohesion: 0.29
Nodes (6): Build the Project Graph, Codex Integration, Graphify Setup, Install the CLI, Query the Graph, Team Notes

### Community 61 - "TasksDemo.tsx"
Cohesion: 0.33
Nodes (5): Graphify, graphify, This is NOT the Next.js you know, UI, navigation, and interaction changes, Website copy and localization

### Community 62 - "LessonCardAccent.tsx"
Cohesion: 0.33
Nodes (6): Plerdy, Google та подальша індексація, Виправлення аудиту та пошукова видимість PlanIt, Перевірки, Публікація та Search Console, Реалізовано, Статус початкових знахідок

### Community 63 - "monitor.test.mjs"
Cohesion: 0.33
Nodes (6): Звичайне оновлення, Нова сторінка, Оновлення сайту однією командою, Перевірка пошукової доступності, Перейменування та видалення адрес, Підтвердження Google та налаштування

### Community 64 - "ServerMonitor.tsx"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.2.9, eslint, eslint-config-next

### Community 67 - "postcss.config.mjs"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 68 - "CLAUDE.md"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

## Knowledge Gaps
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `AuthActionClient.tsx` to `[locale]/layout.tsx`, `package.json`, `react`, `AuthActionClient.tsx`, `Знахідки за пріоритетом`, `PixelDisplay.tsx`, `Asciify.tsx`, `eslint.config.mjs`, `Аудит PlanIt`, `lib/monitor.mjs`, `LegalDocument.tsx`, `[locale]/opengraph-image/route.ts`, `account-deletion-client.ts`, `next`, `package.json`, `Дизайн та взаємодія PlanIt`, `LessonCard.tsx`, `global-not-found-client.tsx`, `global-not-found-client.tsx`, `InteractiveGridPattern.tsx`, `LessonCardAccent.tsx`, `(entry)/layout.tsx`, `ThemeProvider.tsx`, `ThemeToggle.tsx`?**
  _High betweenness centrality (0.248) - this node is a cross-community bridge._
- **Should `FeatureShowcase.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.03389830508474576 - nodes in this community are weakly interconnected._
- **Why does `next-intl` connect `next` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `Asciify.tsx`, `FeatureShowcase.tsx`, `eslint.config.mjs`, `Аудит PlanIt`, `LegalDocument.tsx`, `[locale]/opengraph-image/route.ts`, `account-deletion-client.ts`, `next`, `package.json`, `Дизайн та взаємодія PlanIt`, `global-not-found-client.tsx`, `global-not-found-client.tsx`, `LessonCardAccent.tsx`, `(entry)/layout.tsx`, `ThemeToggle.tsx`, `[locale]/page.tsx`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `FeatureShowcase.tsx`, `eslint.config.mjs`, `LegalDocument.tsx`, `next`, `package.json`, `global-not-found-client.tsx`, `global-not-found-client.tsx`, `SITE_URL`, `[locale]/page.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07767722473604827 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07918367346938776 - nodes in this community are weakly interconnected._