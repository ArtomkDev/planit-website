# Graph Report - PlanIt-website  (2026-12-20)

## Corpus Check
- 163 files · ~187,260 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .ico 1)

## Summary
- 1345 nodes · 2569 edges · 95 communities (68 shown, 27 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7675ac85`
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
- LegalDocument.tsx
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
- FlameWrap.tsx
- lib/monitor.mjs
- site-seo.mjs
- LessonCard.tsx
- [locale]/opengraph-image/route.ts
- global-not-found-client.tsx
- Graphify Setup
- next
- This is NOT the Next.js you know
- site.ts
- Header.tsx
- Знахідки за пріоритетом
- createPageMetadata
- Дизайн та взаємодія PlanIt
- FloatingSchedule.tsx
- devDependencies
- global-not-found-client.tsx
- react
- src_i18n_locales_en
- verify-export.mjs
- Header
- FloatingSchedule.tsx
- (entry)/layout.tsx
- Q: почени баг: при завантаженні спочатку біла тема, а потім темна
- Підключення planitflow.com — 25.10.2026
- section-navigation.test.mjs
- LessonCardAccent.tsx
- SEO-виправлення — 07.11.2026
- InteractiveGridPattern.tsx
- cookies.loading.mdx
- package.json
- package.json
- AUDIT.md
- next-intl
- ThemeProvider.tsx
- privacy.loading.mdx
- terms.mdx
- terms.loading.mdx
- ThemeProvider.tsx
- LegalDocumentClient.tsx
- Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?
- TasksDemo.tsx
- LessonCardAccent.tsx
- monitor.test.mjs
- ServerMonitor.tsx
- @types/react-dom@^19
- AccentRule
- postcss.config.mjs
- verify-live.mjs
- TasksDemo.tsx
- ThemeToggle.tsx
- @types/react-dom@^19

## God Nodes (most connected - your core abstractions)
1. `Аудит PlanIt` - 60 edges
2. `react` - 44 edges
3. `next-intl` - 43 edges
4. `next` - 41 edges
5. `scripts` - 36 edges
6. `@phosphor-icons/react` - 29 edges
7. `createLiquid()` - 25 edges
8. `initializeAsciify()` - 24 edges
9. `framer-motion` - 21 edges
10. `createPageMetadata()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Палітра та контраст` --references--> `LessonPreview()`  [INFERRED]
  DESIGN.md → src/components/features/DemoPrimitives.tsx
- `P1 — Аналітика могла ігнорувати останній вибір і scope документів` --references--> `isAnalyticsPage()`  [INFERRED]
  AUDIT.md → src/lib/analytics-consent.ts
- `Компоненти, стани та поверхні` --references--> `isAnalyticsPage()`  [INFERRED]
  DESIGN.md → src/lib/analytics-consent.ts
- `Компоненти, стани та поверхні` --references--> `fitFeaturePixelGrid()`  [INFERRED]
  DESIGN.md → src/lib/feature-pixel-grid.ts
- `P2 — Зміна мови губила query/hash account actions` --references--> `buildLocaleUrl()`  [INFERRED]
  AUDIT.md → src/lib/site.ts

## Import Cycles
- None detected.

## Communities (95 total, 27 thin omitted)

### Community 0 - "FeatureShowcase.tsx"
Cohesion: 0.03
Nodes (59): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+51 more)

### Community 1 - "metadata"
Cohesion: 0.07
Nodes (55): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+47 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.08
Nodes (42): MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose(), close() (+34 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (43): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+35 more)

### Community 4 - "react"
Cohesion: 0.07
Nodes (34): FeatureStage(), clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise() (+26 more)

### Community 5 - "AuthActionClient.tsx"
Cohesion: 0.07
Nodes (29): AuthActionEntryPage(), metadata, RedirectFallback(), AuthActionPage(), AuthActionPageProps, AuthActionClient(), handlePasswordSubmit(), ErrorInfo (+21 more)

### Community 6 - "Знахідки за пріоритетом"
Cohesion: 0.09
Nodes (32): createLiquid(), applySplat(), bindTexture(), blit(), compile(), createDoubleTarget(), createProgram(), createTarget() (+24 more)

### Community 7 - "compilerOptions"
Cohesion: 0.13
Nodes (8): typescript, kinds, locales, { outputText }, { outputText }, { outputText }, { outputText }, { outputText }

### Community 8 - "LegalDocument.tsx"
Cohesion: 0.06
Nodes (36): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+28 more)

### Community 9 - "PixelDisplay.tsx"
Cohesion: 0.10
Nodes (35): allowedClasses, allowedTags, CachedLegalLoadingDocument, escapeHtml(), extractMetadataBlock(), fetchLegalDocument(), getLegalAssetRequestCache(), isRecord() (+27 more)

### Community 10 - "AuthActionClient.tsx"
Cohesion: 0.10
Nodes (27): FloatingSectionNavigation(), navigate(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses() (+19 more)

### Community 11 - "Asciify.tsx"
Cohesion: 0.12
Nodes (22): collectChecks(), config, historyDir, historyFile, interval, probes, readHistory(), saveCheck() (+14 more)

### Community 12 - "FeatureShowcase.tsx"
Cohesion: 0.16
Nodes (19): Компоненти, стани та поверхні, AppearanceDemo(), initialAppearance, subjectIcons, ChoiceList(), DemoFrame(), DemoRenderProps, DemoTabs() (+11 more)

### Community 13 - "scripts"
Cohesion: 0.16
Nodes (22): Що змінено, EntryPage(), image, metadata, Home(), ContentPage(), dynamicParams, generateMetadata() (+14 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.14
Nodes (19): framer-motion, DownloadEntry(), metadata, ScrollReveal(), ScrollRevealProps, AppShowcase(), cards, FeatureId (+11 more)

### Community 15 - "eslint.config.mjs"
Cohesion: 0.11
Nodes (5): nextConfig, withNextIntl, next, dynamic, dynamic

### Community 16 - "Аудит PlanIt"
Cohesion: 0.15
Nodes (16): checkApp(), checkWebsite(), ConnectionCheck(), Result, Props, StatusPage(), generateMetadata(), Props (+8 more)

### Community 17 - "firebase.ts"
Cohesion: 0.13
Nodes (11): AnimatedScheduleCode(), AnimationOptions, CodeGlyph, createScheduleCodeAnimation(), advance(), between(), nextCharacter(), reveal() (+3 more)

### Community 18 - "createLiquid"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 19 - "FlameWrap.tsx"
Cohesion: 0.09
Nodes (23): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 4. Чи продає сайт програму, 5. Які запитання залишаються без зручної відповіді (+15 more)

### Community 20 - "lib/monitor.mjs"
Cohesion: 0.16
Nodes (18): getInitialLoadingHtml(), LegalDocument(), LegalDocumentProps, legalManifest, publicDirectory, resolvePublicAssetPath(), fetchLegalManifest(), LegalDocumentClient() (+10 more)

### Community 21 - "site-seo.mjs"
Cohesion: 0.15
Nodes (17): createFlameWrap(), frame(), onMotionChange(), render(), start(), syncCanvasSize(), uploadContent(), DEFAULTS (+9 more)

### Community 22 - "LessonCard.tsx"
Cohesion: 0.20
Nodes (12): ElasticLayerOptions, LessonCard(), LessonCardProps, positiveModulo(), resolveLessonAppearance(), SubjectTheme, subjectThemes, useElasticFollower() (+4 more)

### Community 23 - "[locale]/opengraph-image/route.ts"
Cohesion: 0.14
Nodes (7): args, failures, observations, output, request(), responses, root

### Community 24 - "global-not-found-client.tsx"
Cohesion: 0.22
Nodes (14): CookiesPage(), generateMetadata(), DeletePage(), generateMetadata(), generateMetadata(), LicensesPage(), generateMetadata(), PrivacyPage() (+6 more)

### Community 25 - "Graphify Setup"
Cohesion: 0.18
Nodes (16): version, buildVersionedAssetUrl(), getLegalDocumentAssetDescriptor(), buildVersionedAssetUrl(), getLegalLoadingPreloadUrls(), LegalLoadingPreloadLinks(), legalManifest, getLegalDocumentAssetPath() (+8 more)

### Community 26 - "next"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 28 - "This is NOT the Next.js you know"
Cohesion: 0.11
Nodes (18): dependencies, clsx@^2.1.1, firebase@^12.15.0, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, @phosphor-icons/react@^2.1.10 (+10 more)

### Community 29 - "site.ts"
Cohesion: 0.21
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 30 - "Header.tsx"
Cohesion: 0.24
Nodes (15): assertRouteContinuity(), readSiteConfig(), sha256(), verifyVerificationFiles(), npm(), parseOptions(), previewUrl(), visit() (+7 more)

### Community 31 - "Знахідки за пріоритетом"
Cohesion: 0.12
Nodes (16): P1 — Mobile header втрачав частину destinations, P1 — Аналітика могла ігнорувати останній вибір і scope документів, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets (+8 more)

### Community 32 - "createPageMetadata"
Cohesion: 0.17
Nodes (14): CharactersPage(), generateMetadata(), Props, features, generateMetadata(), OrbitPage(), Props, questions (+6 more)

### Community 33 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.12
Nodes (16): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Завантаження PlanIt — 15.12.2026, Оновлення айдентики 18.10.2026, Палітра та контраст, Перший візит, підтримка та завантаження — 15.12.2026, Пошук Google та коренева адреса — 24.10.2026 (+8 more)

### Community 34 - "FloatingSchedule.tsx"
Cohesion: 0.21
Nodes (15): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+7 more)

### Community 35 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, firebase-tools@^15.24.0, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/request@^2.48.13, @types/three@^0.185.0, @types/tough-cookie@^4.0.5 (+8 more)

### Community 36 - "global-not-found-client.tsx"
Cohesion: 0.19
Nodes (9): copy, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, NotFoundContent(), subscribeToLocale(), GlobalNotFound() (+1 more)

### Community 37 - "react"
Cohesion: 0.24
Nodes (6): @phosphor-icons/react, react, Template(), TemplateProps, PageTransition(), PageTransitionProps

### Community 38 - "src_i18n_locales_en"
Cohesion: 0.18
Nodes (4): metadata, metadata, metadata, metadata

### Community 39 - "verify-export.mjs"
Cohesion: 0.29
Nodes (10): collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), renderSitemap(), tags() (+2 more)

### Community 40 - "Header"
Cohesion: 0.17
Nodes (11): P2 — Зміна мови губила query/hash account actions, Навігація, Header(), changeLocale(), links(), HeaderLink(), HeaderLinkProps, HeaderProps (+3 more)

### Community 41 - "FloatingSchedule.tsx"
Cohesion: 0.20
Nodes (6): file, documents, legalDirectory, manifest, reservedSlugs, validateContentPages()

### Community 42 - "(entry)/layout.tsx"
Cohesion: 0.14
Nodes (10): metadata, metadata, DownloadLink(), DownloadRedirect(), DownloadPage(), generateMetadata(), Props, crawlerUserAgentPattern (+2 more)

### Community 43 - "Q: почени баг: при завантаженні спочатку біла тема, а потім темна"
Cohesion: 0.32
Nodes (12): ensureFreshLegalLoadingDocument(), fetchLegalLoadingDocument(), getLegacyLegalLoadingCacheKeys(), getLegalLoadingAssetDescriptor(), getLegalLoadingCacheKey(), getLoadingStorageVersion(), getUnversionedLoadingCacheVersion(), isFreshCachedLoadingDocument() (+4 more)

### Community 44 - "Підключення planitflow.com — 25.10.2026"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 45 - "section-navigation.test.mjs"
Cohesion: 0.18
Nodes (5): base, glyphs, { outputText }, settled, tops

### Community 46 - "LessonCardAccent.tsx"
Cohesion: 0.29
Nodes (7): nextSnapshot(), parseListings(), parseVersions(), request(), snapshot, syncVersions(), lookup

### Community 47 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

### Community 48 - "InteractiveGridPattern.tsx"
Cohesion: 0.25
Nodes (8): @react-three/fiber@^9.6.1, three@^0.185.0, @react-three/fiber, three, GridSurface(), GridSurfaceProps, InteractiveGridPattern(), InteractiveGridPatternProps

### Community 49 - "cookies.loading.mdx"
Cohesion: 0.20
Nodes (9): ASCII-декорації Epic та адаптація для PlanIt, Вартість і супровід, Власні форми PlanIt, Джерела й межі висновків, Композиція, теми та адаптивність, Підтверджена будова Epic, Сценарій руху в PlanIt, Чому попереднє рішення PlanIt перестало працювати (+1 more)

### Community 50 - "package.json"
Cohesion: 0.17
Nodes (11): @types/jsonwebtoken@^9.0.10, @types/ms@^2.1.0, @types/react@^19, @types/ws@^8.18.1, name, private, version, @types/jsonwebtoken (+3 more)

### Community 51 - "package.json"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 52 - "AUDIT.md"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 53 - "next-intl"
Cohesion: 0.17
Nodes (10): next-intl, generateMetadata(), LocaleLayout(), locales, LocalePreference(), ContentPageData, contentPages, ContentPageText (+2 more)

### Community 54 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (7): getSystemTheme(), getTheme(), setTheme(), subscribe(), Theme, ThemeContext, ThemeProvider()

### Community 55 - "privacy.loading.mdx"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 56 - "terms.mdx"
Cohesion: 0.25
Nodes (6): args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot

### Community 57 - "terms.loading.mdx"
Cohesion: 0.29
Nodes (6): Build the Project Graph, Codex Integration, Graphify Setup, Install the CLI, Query the Graph, Team Notes

### Community 58 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (5): Graphify, graphify, This is NOT the Next.js you know, UI, navigation, and interaction changes, Website copy and localization

### Community 59 - "LegalDocumentClient.tsx"
Cohesion: 0.33
Nodes (6): Plerdy, Google та подальша індексація, Виправлення аудиту та пошукова видимість PlanIt, Перевірки, Публікація та Search Console, Реалізовано, Статус початкових знахідок

### Community 60 - "Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?"
Cohesion: 0.33
Nodes (6): Звичайне оновлення, Нова сторінка, Оновлення сайту однією командою, Перевірка пошукової доступності, Перейменування та видалення адрес, Підтвердження Google та налаштування

### Community 61 - "TasksDemo.tsx"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.2.9, eslint, eslint-config-next

### Community 62 - "LessonCardAccent.tsx"
Cohesion: 0.21
Nodes (10): BreakCard(), BreakCardProps, LessonData, AccentDepth, createSeededRandom(), LessonCardAccent(), LessonCardAccentProps, pick() (+2 more)

### Community 63 - "monitor.test.mjs"
Cohesion: 0.40
Nodes (5): failure(), offline, results, sample(), start

### Community 64 - "ServerMonitor.tsx"
Cohesion: 0.21
Nodes (12): Check, colors, icons, Incident, isLocalPreview(), LocalMonitor(), readStatus(), ServerMonitor() (+4 more)

### Community 66 - "AccentRule"
Cohesion: 0.33
Nodes (7): AccentRule(), CallToAction(), FAQ(), FAQItem(), faqItems, Hero(), APP_URL

### Community 91 - "verify-live.mjs"
Cohesion: 0.20
Nodes (3): args, expectedRelease, responseCache

### Community 92 - "TasksDemo.tsx"
Cohesion: 0.22
Nodes (6): TasksFeature(), DemoTask, initialTasks, patternCells, taskAppearance, TasksDemo()

### Community 93 - "ThemeToggle.tsx"
Cohesion: 0.60
Nodes (5): useTheme(), getClientSnapshot(), getServerSnapshot(), subscribe(), ThemeToggle()

## Knowledge Gaps
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `[locale]/layout.tsx`, `package.json`, `react`, `AuthActionClient.tsx`, `Знахідки за пріоритетом`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `FeatureShowcase.tsx`, `LegalDocumentRoute.tsx`, `Аудит PlanIt`, `firebase.ts`, `lib/monitor.mjs`, `site-seo.mjs`, `LessonCard.tsx`, `This is NOT the Next.js you know`, `FloatingSchedule.tsx`, `global-not-found-client.tsx`, `Header`, `(entry)/layout.tsx`, `InteractiveGridPattern.tsx`, `package.json`, `next-intl`, `ThemeProvider.tsx`, `LessonCardAccent.tsx`, `ServerMonitor.tsx`, `TasksDemo.tsx`, `ThemeToggle.tsx`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Should `FeatureShowcase.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.03389830508474576 - nodes in this community are weakly interconnected._
- **Why does `next-intl` connect `next-intl` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `FeatureShowcase.tsx`, `scripts`, `LegalDocumentRoute.tsx`, `eslint.config.mjs`, `Аудит PlanIt`, `firebase.ts`, `lib/monitor.mjs`, `global-not-found-client.tsx`, `This is NOT the Next.js you know`, `createPageMetadata`, `FloatingSchedule.tsx`, `global-not-found-client.tsx`, `react`, `Header`, `(entry)/layout.tsx`, `package.json`, `LessonCardAccent.tsx`, `ServerMonitor.tsx`, `AccentRule`, `TasksDemo.tsx`, `ThemeToggle.tsx`?**
  _High betweenness centrality (0.173) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `next` connect `eslint.config.mjs` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `scripts`, `LegalDocumentRoute.tsx`, `Аудит PlanIt`, `lib/monitor.mjs`, `global-not-found-client.tsx`, `This is NOT the Next.js you know`, `createPageMetadata`, `global-not-found-client.tsx`, `react`, `src_i18n_locales_en`, `Header`, `(entry)/layout.tsx`, `package.json`, `next-intl`, `AccentRule`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07673469387755102 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07918367346938776 - nodes in this community are weakly interconnected._