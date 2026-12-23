# Graph Report - PlanIt-website  (2026-12-22)

## Corpus Check
- 206 files · ~236,762 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 9, (none) 3, .ico 1)

## Summary
- 1494 nodes · 2939 edges · 91 communities (66 shown, 25 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `76349020`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- FeatureShowcase.tsx
- metadata
- [locale]/layout.tsx
- package.json
- PixelDisplay.tsx
- AuthActionClient.tsx
- Знахідки за пріоритетом
- compilerOptions
- browser.test.mjs
- PixelDisplay.tsx
- DemoPrimitives.tsx
- BentoCard.tsx
- [locale]/orbit/page.tsx
- scripts
- LegalDocumentRoute.tsx
- site.ts
- createScheduleCodeAnimation
- firebase.ts
- createLiquid
- [slug]/page.tsx
- lib/monitor.mjs
- LegalDocument.tsx
- site-seo.mjs
- [locale]/download/page.tsx
- global-not-found-client.tsx
- account-deletion-client.ts
- next
- Дизайн та взаємодія PlanIt
- AppearanceDemo.tsx
- [locale]/page.tsx
- LessonCard.tsx
- ref_node_url
- Platforms.tsx
- FloatingSchedule.tsx
- LessonCardAccent.tsx
- global-not-found-client.tsx
- ScheduleQr.tsx
- react
- src_i18n_locales_en
- verify-export.mjs
- react
- [locale]/characters/page.tsx
- (entry)/layout.tsx
- package.json
- verify-live.mjs
- interface
- PageTransition.tsx
- SEO-виправлення — 07.11.2026
- sync-class-pictures.mjs
- cookies.loading.mdx
- package.json
- TasksDemo
- AUDIT.md
- next-intl
- Знахідки за пріоритетом
- next
- Підключення planitflow.com — 25.10.2026
- ThemeProvider.tsx
- SEO-виправлення — 07.11.2026
- Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?
- TasksDemo.tsx
- LessonCardAccent.tsx
- monitor.test.mjs
- ServerMonitor.tsx
- 4. Чи продає сайт програму
- legal/delete.mdx
- next-intl

## God Nodes (most connected - your core abstractions)
1. `react` - 60 edges
2. `next-intl` - 52 edges
3. `next` - 48 edges
4. `@phosphor-icons/react` - 39 edges
5. `scripts` - 37 edges
6. `createLiquid()` - 25 edges
7. `initializeAsciify()` - 24 edges
8. `inkAt()` - 20 edges
9. `PixelDisplay()` - 20 edges
10. `createPageMetadata()` - 20 edges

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

## Communities (91 total, 25 thin omitted)

### Community 0 - "FeatureShowcase.tsx"
Cohesion: 0.03
Nodes (59): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+51 more)

### Community 1 - "metadata"
Cohesion: 0.06
Nodes (56): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+48 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.08
Nodes (42): P1 — Аналітика могла ігнорувати останній вибір і scope документів, MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose() (+34 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (43): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+35 more)

### Community 4 - "PixelDisplay.tsx"
Cohesion: 0.07
Nodes (36): FirstVisitConsent(), Hero(), HeroExamples(), clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer() (+28 more)

### Community 5 - "AuthActionClient.tsx"
Cohesion: 0.10
Nodes (22): auth, AuthActionClient(), handlePasswordSubmit(), ErrorInfo, ErrorMessageKey, FIXED_SAFE_ORIGINS, FormErrorKey, getFirebaseErrorInfo() (+14 more)

### Community 6 - "Знахідки за пріоритетом"
Cohesion: 0.09
Nodes (32): createLiquid(), applySplat(), bindTexture(), blit(), compile(), createDoubleTarget(), createProgram(), createTarget() (+24 more)

### Community 7 - "compilerOptions"
Cohesion: 0.05
Nodes (37): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+29 more)

### Community 8 - "browser.test.mjs"
Cohesion: 0.11
Nodes (9): args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot, axe, docs (+1 more)

### Community 9 - "PixelDisplay.tsx"
Cohesion: 0.10
Nodes (27): FloatingSectionNavigation(), navigate(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses() (+19 more)

### Community 10 - "DemoPrimitives.tsx"
Cohesion: 0.16
Nodes (17): Компоненти, стани та поверхні, ChoiceList(), DemoFrame(), DemoRenderProps, DemoTabs(), LessonPreview(), SettingRow(), SettingsGroup() (+9 more)

### Community 11 - "BentoCard.tsx"
Cohesion: 0.16
Nodes (11): BentoCard(), BentoCardProps, ProximityBlock(), ProximityBlockProps, BreakCard(), BreakCardProps, GridSurface(), GridSurfaceProps (+3 more)

### Community 12 - "[locale]/orbit/page.tsx"
Cohesion: 0.16
Nodes (14): AuthActionPage(), AuthActionPageProps, features, highlights, OrbitPage(), Props, questions, rows (+6 more)

### Community 13 - "scripts"
Cohesion: 0.10
Nodes (13): typescript@^5, typescript, fail(), setup(), kinds, locales, { outputText }, { outputText } (+5 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.10
Nodes (27): collectChecks(), config, historyDir, historyFile, interval, probes, readHistory(), saveCheck() (+19 more)

### Community 15 - "site.ts"
Cohesion: 0.14
Nodes (18): checkApp(), checkWebsite(), ConnectionCheck(), Result, Props, StatusPage(), Props, UpdatesPage() (+10 more)

### Community 16 - "createScheduleCodeAnimation"
Cohesion: 0.13
Nodes (11): AnimatedScheduleCode(), AnimationOptions, CodeGlyph, createScheduleCodeAnimation(), advance(), between(), nextCharacter(), reveal() (+3 more)

### Community 17 - "firebase.ts"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 18 - "createLiquid"
Cohesion: 0.11
Nodes (18): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 5. Які запитання залишаються без зручної відповіді, 6. Перевірка достовірності (+10 more)

### Community 19 - "[slug]/page.tsx"
Cohesion: 0.12
Nodes (24): ContentPage(), dynamicParams, generateMetadata(), getPage(), guideSketches, Ink(), inkAt(), Props (+16 more)

### Community 20 - "lib/monitor.mjs"
Cohesion: 0.15
Nodes (17): createFlameWrap(), frame(), onMotionChange(), render(), start(), syncCanvasSize(), uploadContent(), DEFAULTS (+9 more)

### Community 21 - "LegalDocument.tsx"
Cohesion: 0.08
Nodes (38): CookiesPage(), generateMetadata(), DeletePage(), generateMetadata(), generateMetadata(), LicensesPage(), generateMetadata(), PrivacyPage() (+30 more)

### Community 22 - "site-seo.mjs"
Cohesion: 0.16
Nodes (25): assertRouteContinuity(), collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), readSiteConfig() (+17 more)

### Community 23 - "[locale]/download/page.tsx"
Cohesion: 0.16
Nodes (13): metadata, DownloadLink(), DownloadRedirect(), DownloadPage(), Props, ScheduleQr(), AndroidScene(), BrowserScene() (+5 more)

### Community 24 - "global-not-found-client.tsx"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "account-deletion-client.ts"
Cohesion: 0.09
Nodes (43): firebase@^12.15.0, firebase, AccountDeletionPanel(), changeStep(), clearSession(), lookup(), run(), signedIn() (+35 more)

### Community 26 - "next"
Cohesion: 0.09
Nodes (22): dependencies, clsx@^2.1.1, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, parse5@^7.3.0, @phosphor-icons/react@^2.1.10 (+14 more)

### Community 27 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.12
Nodes (16): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Завантаження PlanIt — 15.12.2026, Оновлення айдентики 18.10.2026, Палітра та контраст, Перший візит, підтримка та завантаження — 15.12.2026, Пошук Google та коренева адреса — 24.10.2026 (+8 more)

### Community 28 - "AppearanceDemo.tsx"
Cohesion: 0.16
Nodes (15): AppearanceDemo(), initialAppearance, Picture, pictures, presets, subjectIcons, AngleControl(), channelKey() (+7 more)

### Community 29 - "[locale]/page.tsx"
Cohesion: 0.17
Nodes (19): Що змінено, EntryPage(), image, metadata, Home(), JsonLd(), WebsiteIdentity(), CallToAction() (+11 more)

### Community 30 - "LessonCard.tsx"
Cohesion: 0.20
Nodes (12): ElasticLayerOptions, LessonCard(), LessonCardProps, positiveModulo(), resolveLessonAppearance(), SubjectTheme, subjectThemes, useElasticFollower() (+4 more)

### Community 31 - "ref_node_url"
Cohesion: 0.20
Nodes (6): file, documents, legalDirectory, manifest, reservedSlugs, validateContentPages()

### Community 32 - "Platforms.tsx"
Cohesion: 0.33
Nodes (7): framer-motion, ScrollReveal(), ScrollRevealProps, Platform, Props, fadeInUp, staggerContainer

### Community 33 - "FloatingSchedule.tsx"
Cohesion: 0.18
Nodes (16): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+8 more)

### Community 34 - "LessonCardAccent.tsx"
Cohesion: 0.28
Nodes (7): LessonData, AccentDepth, createSeededRandom(), LessonCardAccent(), LessonCardAccentProps, pick(), timePresets

### Community 35 - "global-not-found-client.tsx"
Cohesion: 0.07
Nodes (37): P2 — Зміна мови губила query/hash account actions, Навігація, digits, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, loose (+29 more)

### Community 36 - "ScheduleQr.tsx"
Cohesion: 0.24
Nodes (7): eyes, inEye(), inIcon(), lessonColors, loose, rows, runs

### Community 37 - "react"
Cohesion: 0.12
Nodes (10): nextConfig, withNextIntl, next-intl, @phosphor-icons/react, react, Section, Playback, pixels (+2 more)

### Community 38 - "src_i18n_locales_en"
Cohesion: 0.14
Nodes (7): args, failures, observations, output, request(), responses, root

### Community 39 - "verify-export.mjs"
Cohesion: 0.16
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 40 - "react"
Cohesion: 0.14
Nodes (15): features, FeatureShowcase(), BrandIconProps, OrbitBrandLogo(), Choice, ChoiceStrip(), decorated, OrbitChat() (+7 more)

### Community 41 - "[locale]/characters/page.tsx"
Cohesion: 0.18
Nodes (10): CharactersPage(), generateMetadata(), names, OrbiScene(), Props, scenes, AssistantMark(), Light() (+2 more)

### Community 42 - "(entry)/layout.tsx"
Cohesion: 0.21
Nodes (12): Check, colors, icons, Incident, isLocalPreview(), LocalMonitor(), readStatus(), ServerMonitor() (+4 more)

### Community 43 - "package.json"
Cohesion: 0.08
Nodes (34): devDependencies, axe-core@^4.14.1, firebase-tools@^15.24.0, playwright-core@^1.66.1, tailwindcss@^4, @tailwindcss/postcss@^4, @types/caseless@^0.12.5, @types/jsonwebtoken@^9.0.10 (+26 more)

### Community 44 - "verify-live.mjs"
Cohesion: 0.33
Nodes (3): args, expectedRelease, responseCache

### Community 45 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 46 - "PageTransition.tsx"
Cohesion: 0.47
Nodes (4): Template(), TemplateProps, PageTransition(), PageTransitionProps

### Community 47 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.33
Nodes (8): nextSnapshot(), parseVersions(), readListing(), request(), snapshot, syncVersions(), updatePlatform(), lookup

### Community 48 - "sync-class-pictures.mjs"
Cohesion: 0.17
Nodes (9): args, illustrations, modules, output, { outputText }, sourceRoot, svg, tags (+1 more)

### Community 49 - "cookies.loading.mdx"
Cohesion: 0.18
Nodes (5): base, glyphs, { outputText }, settled, tops

### Community 50 - "package.json"
Cohesion: 0.20
Nodes (9): ASCII-декорації Epic та адаптація для PlanIt, Вартість і супровід, Власні форми PlanIt, Джерела й межі висновків, Композиція, теми та адаптивність, Підтверджена будова Epic, Сценарій руху в PlanIt, Чому попереднє рішення PlanIt перестало працювати (+1 more)

### Community 51 - "TasksDemo"
Cohesion: 0.47
Nodes (5): TasksDemo(), closeEditor(), initialTasks(), reset(), saveTask()

### Community 52 - "AUDIT.md"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 53 - "next-intl"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 54 - "Знахідки за пріоритетом"
Cohesion: 0.13
Nodes (15): P1 — Mobile header втрачав частину destinations, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets, P2 — Stale legal manifest і cached 404 ламали читання/retry (+7 more)

### Community 55 - "next"
Cohesion: 0.06
Nodes (15): next, AuthActionEntryPage(), metadata, RedirectFallback(), metadata, metadata, DownloadEntry(), metadata (+7 more)

### Community 56 - "Підключення planitflow.com — 25.10.2026"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 58 - "ThemeProvider.tsx"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 59 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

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

### Community 65 - "4. Чи продає сайт програму"
Cohesion: 0.40
Nodes (5): 4. Чи продає сайт програму, Виміряна відстань до важливих відповідей, Де слабшає переконання, Для кого він уже працює, Пропозиція змісту першого екрана

### Community 96 - "next-intl"
Cohesion: 0.14
Nodes (14): generateMetadata(), generateMetadata(), LocaleLayout(), locales, generateMetadata(), generateMetadata(), generateMetadata(), InkObserver() (+6 more)

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `[locale]/layout.tsx`, `package.json`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `Знахідки за пріоритетом`, `PixelDisplay.tsx`, `DemoPrimitives.tsx`, `BentoCard.tsx`, `[locale]/orbit/page.tsx`, `site.ts`, `createScheduleCodeAnimation`, `[slug]/page.tsx`, `lib/monitor.mjs`, `LegalDocument.tsx`, `[locale]/download/page.tsx`, `account-deletion-client.ts`, `next`, `AppearanceDemo.tsx`, `LessonCard.tsx`, `Platforms.tsx`, `FloatingSchedule.tsx`, `LessonCardAccent.tsx`, `global-not-found-client.tsx`, `ScheduleQr.tsx`, `react`, `[locale]/characters/page.tsx`, `(entry)/layout.tsx`, `package.json`, `PageTransition.tsx`, `sync-class-pictures.mjs`, `next`, `next-intl`?**
  _High betweenness centrality (0.319) - this node is a cross-community bridge._
- **Should `FeatureShowcase.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.03389830508474576 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `[locale]/orbit/page.tsx`, `site.ts`, `[slug]/page.tsx`, `LegalDocument.tsx`, `[locale]/download/page.tsx`, `next`, `AppearanceDemo.tsx`, `[locale]/page.tsx`, `LessonCard.tsx`, `global-not-found-client.tsx`, `ScheduleQr.tsx`, `react`, `react`, `[locale]/characters/page.tsx`, `package.json`, `PageTransition.tsx`, `next-intl`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Why does `Аудит PlanIt` connect `FeatureShowcase.tsx` to `Знахідки за пріоритетом`, `AUDIT.md`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07591836734693877 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07918367346938776 - nodes in this community are weakly interconnected._