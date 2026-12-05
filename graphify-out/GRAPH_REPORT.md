# Graph Report - planit-website  (2026-11-26)

## Corpus Check
- 176 files · ~148,296 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .css 9, (none) 3, .ico 1)

## Summary
- 1224 nodes · 2266 edges · 91 communities (61 shown, 30 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8fd1df13`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- FloatingSchedule.tsx
- metadata
- [locale]/layout.tsx
- package.json
- [locale]/layout.tsx
- Аудит PlanIt: продаж, SEO, дизайн, зручність і достовірність
- Знахідки за пріоритетом
- AuthActionClient
- site.ts
- AuthActionClient.tsx
- AuthActionClient.tsx
- Asciify.tsx
- components.json
- scripts
- LegalDocumentRoute.tsx
- devDependencies
- InteractiveGridPattern.tsx
- firebase.ts
- app/auth/action/page.tsx
- FlameWrap.tsx
- serve-static-export.mjs
- SEO-виправлення — 07.11.2026
- site.ts
- [locale]/opengraph-image/route.ts
- update-legal-manifest.mjs
- Graphify Setup
- template.tsx
- Platforms.tsx
- This is NOT the Next.js you know
- devDependencies
- eslint.config.mjs
- postcss.config.mjs
- [locale]/delete/page.tsx
- [locale]/privacy/page.tsx
- [locale]/terms/page.tsx
- Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК
- Q: ти видалив блок показу перерви а він має показуватися після поточної або наступної пари якщо зараз не пара як в програмі
- Q: з заннятя не влазить
- Q: як задеплоїти зміни нна хостиг?
- request.ts
- deploy-firebase.ps1
- graphify.ps1
- Q: Додати Canvas UI Asciify у footer PlanIt та Flame Wrap для головної Android-картки по центру між Web і iOS
- Q: почени баг: при завантаженні спочатку біла тема, а потім темна
- navigation.test.mjs
- sync-legal-documents.mjs
- CLAUDE.md
- cookies.mdx
- cookies.loading.mdx
- delete.mdx
- delete.loading.mdx
- licenses.mdx
- licenses.loading.mdx
- privacy.mdx
- privacy.loading.mdx
- terms.mdx
- terms.loading.mdx
- server.test.mjs
- [locale]/auth/action/page.tsx
- eslint.config.mjs
- react-icons
- @types/ms@^2.1.0
- Дизайн та взаємодія PlanIt
- section-navigation.ts
- FeatureShowcase.tsx
- section-navigation.test.mjs
- next

## God Nodes (most connected - your core abstractions)
1. `Аудит PlanIt` - 56 edges
2. `react` - 39 edges
3. `next-intl` - 34 edges
4. `scripts` - 33 edges
5. `next` - 29 edges
6. `@phosphor-icons/react` - 24 edges
7. `framer-motion` - 21 edges
8. `initializeAsciify()` - 21 edges
9. `createLiquid()` - 21 edges
10. `PixelDisplay()` - 20 edges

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

## Communities (91 total, 30 thin omitted)

### Community 0 - "FloatingSchedule.tsx"
Cohesion: 0.06
Nodes (56): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+48 more)

### Community 1 - "metadata"
Cohesion: 0.04
Nodes (55): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+47 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.09
Nodes (42): MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose(), close() (+34 more)

### Community 3 - "package.json"
Cohesion: 0.07
Nodes (42): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+34 more)

### Community 4 - "[locale]/layout.tsx"
Cohesion: 0.05
Nodes (46): P2 — Зміна мови губила query/hash account actions, Навігація, copy, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, NotFoundContent() (+38 more)

### Community 5 - "Аудит PlanIt: продаж, SEO, дизайн, зручність і достовірність"
Cohesion: 0.06
Nodes (80): getInitialLoadingHtml(), LegalDocument(), LegalDocumentProps, legalManifest, publicDirectory, resolvePublicAssetPath(), allowedClasses, allowedTags (+72 more)

### Community 6 - "Знахідки за пріоритетом"
Cohesion: 0.13
Nodes (27): Компоненти, стани та поверхні, next-intl, react, AppearanceDemo(), initialAppearance, subjectIcons, ChoiceList(), DemoFrame() (+19 more)

### Community 7 - "AuthActionClient"
Cohesion: 0.15
Nodes (9): AuthActionClient(), handlePasswordSubmit(), getFirebaseErrorInfo(), getPasswordCriteria(), getPasswordStrength(), getPasswordValidationError(), isAddPasswordAction(), isSupportedMode() (+1 more)

### Community 8 - "site.ts"
Cohesion: 0.06
Nodes (47): Що змінено, metadata, metadata, EntryPage(), image, metadata, Home(), ContentPage() (+39 more)

### Community 9 - "AuthActionClient.tsx"
Cohesion: 0.15
Nodes (13): ErrorInfo, ErrorMessageKey, FIXED_SAFE_ORIGINS, FormErrorKey, InitialActionResult, isDevelopmentLocalhost(), PasswordCriterion, PasswordStrength (+5 more)

### Community 10 - "AuthActionClient.tsx"
Cohesion: 0.09
Nodes (33): clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise(), ENERGY_LOOKUP (+25 more)

### Community 11 - "Asciify.tsx"
Cohesion: 0.10
Nodes (31): createLiquid(), applySplat(), bindTexture(), blit(), compile(), createDoubleTarget(), createProgram(), createTarget() (+23 more)

### Community 12 - "components.json"
Cohesion: 0.06
Nodes (33): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+25 more)

### Community 13 - "scripts"
Cohesion: 0.14
Nodes (25): FloatingSectionNavigation(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses(), getSectionNavUrl() (+17 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.11
Nodes (25): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+17 more)

### Community 15 - "devDependencies"
Cohesion: 0.19
Nodes (19): framer-motion, @phosphor-icons/react, ScrollReveal(), ScrollRevealProps, AccentRule(), AppShowcase(), cards, FeatureId (+11 more)

### Community 16 - "InteractiveGridPattern.tsx"
Cohesion: 0.24
Nodes (9): @react-three/fiber@^9.6.1, @react-three/fiber, BreakCard(), BreakCardProps, GridSurface(), GridSurfaceProps, InteractiveGridPattern(), InteractiveGridPatternProps (+1 more)

### Community 17 - "firebase.ts"
Cohesion: 0.13
Nodes (9): typescript@^5, typescript, kinds, locales, { outputText }, { outputText }, { outputText }, { outputText } (+1 more)

### Community 18 - "app/auth/action/page.tsx"
Cohesion: 0.48
Nodes (4): AuthActionEntryPage(), metadata, RedirectFallback(), AuthActionRedirect()

### Community 19 - "FlameWrap.tsx"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 20 - "serve-static-export.mjs"
Cohesion: 0.09
Nodes (23): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 4. Чи продає сайт програму, 5. Які запитання залишаються без зручної відповіді (+15 more)

### Community 21 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

### Community 22 - "site.ts"
Cohesion: 0.15
Nodes (16): createFlameWrap(), frame(), onMotionChange(), render(), start(), uploadContent(), DEFAULTS, ElementImageContext (+8 more)

### Community 23 - "[locale]/opengraph-image/route.ts"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "update-legal-manifest.mjs"
Cohesion: 0.11
Nodes (18): dependencies, clsx@^2.1.1, firebase@^12.15.0, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, @phosphor-icons/react@^2.1.10 (+10 more)

### Community 25 - "Graphify Setup"
Cohesion: 0.12
Nodes (16): P1 — Mobile header втрачав частину destinations, P1 — Аналітика могла ігнорувати останній вибір і scope документів, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets (+8 more)

### Community 26 - "template.tsx"
Cohesion: 0.21
Nodes (16): request(), assertRouteContinuity(), readSiteConfig(), sha256(), verifyVerificationFiles(), npm(), parseOptions(), previewUrl() (+8 more)

### Community 27 - "Platforms.tsx"
Cohesion: 0.20
Nodes (3): args, expectedRelease, responseCache

### Community 28 - "This is NOT the Next.js you know"
Cohesion: 0.17
Nodes (12): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Оновлення айдентики 18.10.2026, Палітра та контраст, Пошук Google та коренева адреса — 24.10.2026, Приклади та перевірка зміни, Продукт та пріоритети (+4 more)

### Community 29 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, firebase-tools@^15.24.0, @tailwindcss/postcss@^4, @types/react-dom@^19, @types/request@^2.48.13, @types/tough-cookie@^4.0.5, @types/ws@^8.18.1, firebase-tools (+5 more)

### Community 30 - "eslint.config.mjs"
Cohesion: 0.15
Nodes (6): args, failures, observations, output, responses, root

### Community 31 - "postcss.config.mjs"
Cohesion: 0.21
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 32 - "[locale]/delete/page.tsx"
Cohesion: 0.24
Nodes (12): ElasticLayerOptions, LessonCard(), LessonCardProps, positiveModulo(), resolveLessonAppearance(), SubjectTheme, subjectThemes, useElasticFollower() (+4 more)

### Community 33 - "[locale]/privacy/page.tsx"
Cohesion: 0.29
Nodes (10): collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), renderSitemap(), tags() (+2 more)

### Community 34 - "[locale]/terms/page.tsx"
Cohesion: 0.20
Nodes (6): file, documents, legalDirectory, manifest, reservedSlugs, validateContentPages()

### Community 35 - "Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК"
Cohesion: 0.27
Nodes (9): isFile(), isInsideRoot(), mimeTypes, port, resolveFile(), rootDir, safeJoin(), sendFile() (+1 more)

### Community 36 - "Q: ти видалив блок показу перерви а він має показуватися після поточної або наступної пари якщо зараз не пара як в програмі"
Cohesion: 0.15
Nodes (12): AnimatedScheduleCode(), FeaturePreview(), FeaturePreviewMotion(), Playback, AnimationOptions, CodeGlyph, createScheduleCodeAnimation(), advance() (+4 more)

### Community 37 - "Q: з заннятя не влазить"
Cohesion: 0.18
Nodes (5): base, glyphs, { outputText }, settled, tops

### Community 38 - "Q: як задеплоїти зміни нна хостиг?"
Cohesion: 0.20
Nodes (9): ASCII-декорації Epic та адаптація для PlanIt, Вартість і супровід, Власні форми PlanIt, Джерела й межі висновків, Композиція, теми та адаптивність, Підтверджена будова Epic, Сценарій руху в PlanIt, Чому попереднє рішення PlanIt перестало працювати (+1 more)

### Community 39 - "request.ts"
Cohesion: 0.20
Nodes (9): tailwindcss@^4, @types/node@^20, @types/three@^0.185.0, name, private, version, tailwindcss, @types/node (+1 more)

### Community 40 - "deploy-firebase.ps1"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 41 - "graphify.ps1"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 42 - "Q: Додати Canvas UI Asciify у footer PlanIt та Flame Wrap для головної Android-картки по центру між Web і iOS"
Cohesion: 0.25
Nodes (6): args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot

### Community 43 - "Q: почени баг: при завантаженні спочатку біла тема, а потім темна"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 45 - "navigation.test.mjs"
Cohesion: 0.29
Nodes (6): Build the Project Graph, Codex Integration, Graphify Setup, Install the CLI, Query the Graph, Team Notes

### Community 46 - "sync-legal-documents.mjs"
Cohesion: 0.33
Nodes (6): Plerdy, Google та подальша індексація, Виправлення аудиту та пошукова видимість PlanIt, Перевірки, Публікація та Search Console, Реалізовано, Статус початкових знахідок

### Community 47 - "CLAUDE.md"
Cohesion: 0.33
Nodes (6): Звичайне оновлення, Нова сторінка, Оновлення сайту однією командою, Перевірка пошукової доступності, Перейменування та видалення адрес, Підтвердження Google та налаштування

### Community 48 - "cookies.mdx"
Cohesion: 0.47
Nodes (4): Template(), TemplateProps, PageTransition(), PageTransitionProps

### Community 49 - "cookies.loading.mdx"
Cohesion: 0.33
Nodes (5): Graphify, graphify, This is NOT the Next.js you know, UI, navigation, and interaction changes, Website copy and localization

### Community 50 - "delete.mdx"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 51 - "delete.loading.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК, Source Nodes

### Community 52 - "licenses.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ти видалив блок показу перерви а він має показуватися після поточної або наступної пари якщо зараз не пара як в програмі, Source Nodes

### Community 53 - "licenses.loading.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: з заннятя не влазить, Source Nodes

### Community 54 - "privacy.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: як задеплоїти зміни нна хостиг?, Source Nodes

### Community 55 - "privacy.loading.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Додати Canvas UI Asciify у footer PlanIt та Flame Wrap для головної Android-картки по центру між Web і iOS, Source Nodes

### Community 56 - "terms.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: почени баг: при завантаженні спочатку біла тема, а потім темна, Source Nodes

### Community 57 - "terms.loading.mdx"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?, Source Nodes

### Community 58 - "server.test.mjs"
Cohesion: 0.50
Nodes (3): Answer, Q: Redesign Hero content and reproduce PlanIt schedule prototype with automatic relevant-day selection, Source Nodes

### Community 59 - "[locale]/auth/action/page.tsx"
Cohesion: 0.40
Nodes (3): AuthActionPage(), AuthActionPageProps, PRIVATE_ROBOTS

### Community 60 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.2.9, eslint, eslint-config-next

### Community 70 - "next"
Cohesion: 0.12
Nodes (5): nextConfig, withNextIntl, next, dynamic, locales

## Knowledge Gaps
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Знахідки за пріоритетом` to `[locale]/layout.tsx`, `package.json`, `[locale]/layout.tsx`, `Аудит PlanIt: продаж, SEO, дизайн, зручність і достовірність`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `Asciify.tsx`, `scripts`, `LegalDocumentRoute.tsx`, `devDependencies`, `InteractiveGridPattern.tsx`, `app/auth/action/page.tsx`, `site.ts`, `update-legal-manifest.mjs`, `[locale]/delete/page.tsx`, `Q: ти видалив блок показу перерви а він має показуватися після поточної або наступної пари якщо зараз не пара як в програмі`, `request.ts`, `cookies.mdx`, `[locale]/auth/action/page.tsx`?**
  _High betweenness centrality (0.284) - this node is a cross-community bridge._
- **Should `FloatingSchedule.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Why does `next-intl` connect `Знахідки за пріоритетом` to `[locale]/layout.tsx`, `[locale]/layout.tsx`, `Аудит PlanIt: продаж, SEO, дизайн, зручність і достовірність`, `next`, `request.ts`, `site.ts`, `AuthActionClient.tsx`, `Q: ти видалив блок показу перерви а він має показуватися після поточної або наступної пари якщо зараз не пара як в програмі`, `scripts`, `LegalDocumentRoute.tsx`, `devDependencies`, `update-legal-manifest.mjs`, `[locale]/auth/action/page.tsx`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.03636363636363636 - nodes in this community are weakly interconnected._
- **Why does `Знахідки за пріоритетом` connect `Graphify Setup` to `metadata`, `[locale]/layout.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0858843537414966 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0730804810360777 - nodes in this community are weakly interconnected._