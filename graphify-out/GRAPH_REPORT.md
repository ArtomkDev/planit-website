# Graph Report - planit-website  (2026-12-10)

## Corpus Check
- 142 files · ~160,424 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .ico 1)

## Summary
- 1217 nodes · 2366 edges · 78 communities (52 shown, 26 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b663a086`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- FloatingSchedule.tsx
- metadata
- [locale]/layout.tsx
- global-not-found-client.tsx
- firebase.ts
- AccentRule
- FeatureShowcase.tsx
- SEO-виправлення — 07.11.2026
- AuthActionClient.tsx
- AuthActionClient.tsx
- AuthActionClient.tsx
- global-not-found.tsx
- components.json
- scripts
- FloatingSchedule.tsx
- site.ts
- [locale]/layout.tsx
- firebase.ts
- [locale]/layout.tsx
- FlameWrap.tsx
- serve-static-export.mjs
- global-not-found-client.tsx
- react
- [locale]/opengraph-image/route.ts
- Дизайн та взаємодія PlanIt
- Знахідки за пріоритетом
- template.tsx
- BentoCard.tsx
- Header
- eslint.config.mjs
- postcss.config.mjs
- verify-live.mjs
- [locale]/privacy/page.tsx
- ref_node_url
- Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК
- createScheduleCodeAnimation
- dependencies
- createScheduleCodeAnimation
- package.json
- (entry)/layout.tsx
- next-intl
- ThemeProvider.tsx
- AUDIT.md
- PlanIt Website
- navigation.test.mjs
- Виправлення аудиту та пошукова видимість PlanIt
- Оновлення сайту однією командою
- ThemeToggle.tsx
- ThemeProvider.tsx
- ThemeToggle.tsx
- eslint.config.mjs
- Підключення planitflow.com — 25.10.2026
- server.test.mjs
- 4. Чи продає сайт програму

## God Nodes (most connected - your core abstractions)
1. `Аудит PlanIt` - 57 edges
2. `react` - 36 edges
3. `next-intl` - 35 edges
4. `scripts` - 33 edges
5. `next` - 33 edges
6. `AccountDeletionPanel()` - 26 edges
7. `AccentRule()` - 25 edges
8. `@phosphor-icons/react` - 25 edges
9. `PixelDisplay()` - 20 edges
10. `framer-motion` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Палітра та контраст` --references--> `LessonPreview()`  [INFERRED]
  DESIGN.md → src/components/features/DemoPrimitives.tsx
- `Виправлення великого аудиту — 05.12.2026` --references--> `LegalDocument()`  [INFERRED]
  DESIGN.md → src/components/legal/LegalDocument.tsx
- `Що змінено` --references--> `breadcrumbJsonLd()`  [INFERRED]
  docs/audits/SEO_FIXES_2026-11-07.md → src/lib/seo.ts
- `P2 — Зміна мови губила query/hash account actions` --references--> `buildLocaleUrl()`  [INFERRED]
  AUDIT.md → src/lib/site.ts
- `Навігація` --references--> `buildLocaleUrl()`  [INFERRED]
  DESIGN.md → src/lib/site.ts

## Import Cycles
- None detected.

## Communities (78 total, 26 thin omitted)

### Community 0 - "FloatingSchedule.tsx"
Cohesion: 0.08
Nodes (55): Компоненти, стани та поверхні, @phosphor-icons/react, react, AppearanceDemo(), update(), AppearanceStyle, gradientPresets, initialAppearance (+47 more)

### Community 1 - "metadata"
Cohesion: 0.06
Nodes (53): BreakCard(), BreakCardProps, createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule() (+45 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.08
Nodes (59): firebase, AccountDeletionPanel(), completeRedirect(), formatError(), handleConfirmDeletion(), handleEmailSignIn(), handlePasswordReset(), handleReauthenticate() (+51 more)

### Community 3 - "global-not-found-client.tsx"
Cohesion: 0.07
Nodes (61): dynamicParams, generateMetadata(), LegalWikiDocumentPage(), LegalWikiLayout(), LegalDocument(), LegalDocumentProps, legalManifest, parsedDocumentCache (+53 more)

### Community 4 - "firebase.ts"
Cohesion: 0.07
Nodes (50): P1 — Аналітика могла ігнорувати останній вибір і scope документів, Виправлення великого аудиту — 05.12.2026, Самостійне видалення акаунта на сайті — 06.12.2026, goBack(), MarketingAnalytics(), hasConsent(), interact(), loadFirebase() (+42 more)

### Community 5 - "AccentRule"
Cohesion: 0.06
Nodes (56): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+48 more)

### Community 6 - "FeatureShowcase.tsx"
Cohesion: 0.04
Nodes (56): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+48 more)

### Community 7 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.07
Nodes (37): clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise(), ENERGY_LOOKUP (+29 more)

### Community 8 - "AuthActionClient.tsx"
Cohesion: 0.07
Nodes (40): AuthActionEntryPage(), metadata, RedirectFallback(), AuthActionPage(), AuthActionPageProps, AuthActionClient(), AuthActionOperation(), handlePasswordSubmit() (+32 more)

### Community 9 - "AuthActionClient.tsx"
Cohesion: 0.14
Nodes (19): devDependencies, firebase-tools@^15.24.0, @next/env@16.2.9, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+11 more)

### Community 10 - "AuthActionClient.tsx"
Cohesion: 0.10
Nodes (27): FloatingSectionNavigation(), navigate(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses() (+19 more)

### Community 11 - "global-not-found.tsx"
Cohesion: 0.06
Nodes (33): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+25 more)

### Community 12 - "components.json"
Cohesion: 0.15
Nodes (20): framer-motion, ScrollReveal(), ScrollRevealProps, AccentRule(), AppShowcase(), attachments, cards, FeatureId (+12 more)

### Community 13 - "scripts"
Cohesion: 0.13
Nodes (17): backgroundText, dotSparkOffsets, Footer(), FooterLetter(), FooterLetterProps, HeaderLinkProps, HeaderProps, AndroidRobotLogo() (+9 more)

### Community 14 - "FloatingSchedule.tsx"
Cohesion: 0.12
Nodes (8): typescript, kinds, locales, { outputText }, { outputText }, { outputText }, { outputText }, { outputText }

### Community 15 - "site.ts"
Cohesion: 0.13
Nodes (26): Що змінено, EntryPage(), image, metadata, generateMetadata(), Home(), metadata, ContentPage() (+18 more)

### Community 16 - "[locale]/layout.tsx"
Cohesion: 0.21
Nodes (8): dynamicParams, LocaleLayout(), locales, LocalePreference(), ContentPageData, contentPages, ContentPageText, publishedPages

### Community 17 - "firebase.ts"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 18 - "[locale]/layout.tsx"
Cohesion: 0.11
Nodes (18): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 5. Які запитання залишаються без зручної відповіді, 6. Перевірка достовірності (+10 more)

### Community 19 - "FlameWrap.tsx"
Cohesion: 0.11
Nodes (12): file, args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot, documents (+4 more)

### Community 20 - "serve-static-export.mjs"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 21 - "global-not-found-client.tsx"
Cohesion: 0.17
Nodes (10): copy, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, NavigationMessages, NotFoundContent(), subscribeToLocale() (+2 more)

### Community 22 - "react"
Cohesion: 0.24
Nodes (14): assertRouteContinuity(), readSiteConfig(), verifyVerificationFiles(), npm(), parseOptions(), previewUrl(), visit(), previousRoutes() (+6 more)

### Community 23 - "[locale]/opengraph-image/route.ts"
Cohesion: 0.13
Nodes (15): P1 — Mobile header втрачав частину destinations, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets, P2 — Stale legal manifest і cached 404 ламали читання/retry (+7 more)

### Community 24 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.14
Nodes (14): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Оновлення айдентики 18.10.2026, Палітра та контраст, Пошук Google та коренева адреса — 24.10.2026, Приклади та перевірка зміни, Продукт та пріоритети (+6 more)

### Community 25 - "Знахідки за пріоритетом"
Cohesion: 0.12
Nodes (4): next, dynamic, dynamic, locales

### Community 26 - "template.tsx"
Cohesion: 0.14
Nodes (8): args, failures, observations, output, request(), responses, root, sha256()

### Community 27 - "BentoCard.tsx"
Cohesion: 0.21
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 29 - "Header"
Cohesion: 0.24
Nodes (10): isFile(), isInsideRoot(), mimeTypes, port, resolveFile(), rootDir, safeJoin(), sendError() (+2 more)

### Community 30 - "eslint.config.mjs"
Cohesion: 0.29
Nodes (10): collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), renderSitemap(), tags() (+2 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.22
Nodes (4): FeaturePreview(), FeaturePreviewMotion(), hintTargets, Playback

### Community 32 - "verify-live.mjs"
Cohesion: 0.22
Nodes (7): P2 — Зміна мови губила query/hash account actions, Навігація, Header(), changeLocale(), links(), HeaderLink(), buildLocaleUrl()

### Community 33 - "[locale]/privacy/page.tsx"
Cohesion: 0.18
Nodes (5): base, glyphs, { outputText }, settled, tops

### Community 34 - "ref_node_url"
Cohesion: 0.20
Nodes (9): ASCII-декорації Epic та адаптація для PlanIt, Вартість і супровід, Власні форми PlanIt, Джерела й межі висновків, Композиція, теми та адаптивність, Підтверджена будова Epic, Сценарій руху в PlanIt, Чому попереднє рішення PlanIt перестало працювати (+1 more)

### Community 35 - "Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 36 - "createScheduleCodeAnimation"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 37 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, clsx@^2.1.1, firebase@^12.15.0, framer-motion@^12.40.0, next@16.2.9, next-intl@^4.13.0, @phosphor-icons/react@^2.1.10, react@19.2.4 (+5 more)

### Community 38 - "createScheduleCodeAnimation"
Cohesion: 0.13
Nodes (11): AnimatedScheduleCode(), AnimationOptions, CodeGlyph, createScheduleCodeAnimation(), advance(), between(), nextCharacter(), reveal() (+3 more)

### Community 39 - "package.json"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 40 - "(entry)/layout.tsx"
Cohesion: 0.23
Nodes (5): metadata, metadata, crawlerUserAgentPattern, localeRedirectScript, themeInitializationScript

### Community 41 - "next-intl"
Cohesion: 0.27
Nodes (6): nextConfig, withNextIntl, next-intl, Hero(), StoreBadge(), stores

### Community 43 - "AUDIT.md"
Cohesion: 0.29
Nodes (6): Build the Project Graph, Codex Integration, Graphify Setup, Install the CLI, Query the Graph, Team Notes

### Community 44 - "PlanIt Website"
Cohesion: 0.29
Nodes (4): appUrl, args, expectedRelease, responseCache

### Community 45 - "navigation.test.mjs"
Cohesion: 0.33
Nodes (5): Graphify, graphify, This is NOT the Next.js you know, UI, navigation, and interaction changes, Website copy and localization

### Community 46 - "Виправлення аудиту та пошукова видимість PlanIt"
Cohesion: 0.33
Nodes (6): Plerdy, Google та подальша індексація, Виправлення аудиту та пошукова видимість PlanIt, Перевірки, Публікація та Search Console, Реалізовано, Статус початкових знахідок

### Community 47 - "Оновлення сайту однією командою"
Cohesion: 0.33
Nodes (6): Звичайне оновлення, Нова сторінка, Оновлення сайту однією командою, Перевірка пошукової доступності, Перейменування та видалення адрес, Підтвердження Google та налаштування

### Community 48 - "ThemeToggle.tsx"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

### Community 49 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (7): getSystemTheme(), getTheme(), setTheme(), subscribe(), Theme, ThemeContext, ThemeProvider()

### Community 50 - "ThemeToggle.tsx"
Cohesion: 0.39
Nodes (6): useTheme(), DocumentWithViewTransition, getClientSnapshot(), getServerSnapshot(), subscribe(), ThemeToggle()

### Community 51 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.2.9, eslint, eslint-config-next

### Community 56 - "Підключення planitflow.com — 25.10.2026"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 81 - "4. Чи продає сайт програму"
Cohesion: 0.40
Nodes (5): 4. Чи продає сайт програму, Виміряна відстань до важливих відповідей, Де слабшає переконання, Для кого він уже працює, Пропозиція змісту першого екрана

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next-intl` connect `next-intl` to `FloatingSchedule.tsx`, `metadata`, `[locale]/layout.tsx`, `global-not-found-client.tsx`, `firebase.ts`, `dependencies`, `createScheduleCodeAnimation`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `components.json`, `scripts`, `site.ts`, `[locale]/layout.tsx`, `ThemeToggle.tsx`, `global-not-found-client.tsx`, `Знахідки за пріоритетом`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Should `FloatingSchedule.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07960199004975124 - nodes in this community are weakly interconnected._
- **Why does `react` connect `FloatingSchedule.tsx` to `metadata`, `[locale]/layout.tsx`, `global-not-found-client.tsx`, `firebase.ts`, `dependencies`, `createScheduleCodeAnimation`, `SEO-виправлення — 07.11.2026`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `next-intl`, `components.json`, `scripts`, `[locale]/layout.tsx`, `ThemeProvider.tsx`, `ThemeToggle.tsx`, `global-not-found-client.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.05547785547785548 - nodes in this community are weakly interconnected._
- **Why does `Знахідки за пріоритетом` connect `[locale]/opengraph-image/route.ts` to `verify-live.mjs`, `firebase.ts`, `FeatureShowcase.tsx`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07787698412698413 - nodes in this community are weakly interconnected._
- **Should `global-not-found-client.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06680080482897384 - nodes in this community are weakly interconnected._