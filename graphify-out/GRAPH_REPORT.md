# Graph Report - PlanIt-website  (2026-12-26)

## Corpus Check
- 238 files · ~316,925 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 9, (none) 3, .ico 1)

## Summary
- 1662 nodes · 3444 edges · 108 communities (75 shown, 33 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `397c4bd8`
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
- AppearanceDemo.tsx
- HeroPhone.tsx
- scripts
- LegalDocumentRoute.tsx
- Header
- src_i18n_locales_en
- firebase.ts
- createLiquid
- [locale]/page.tsx
- lib/monitor.mjs
- LegalDocument.tsx
- site-seo.mjs
- [locale]/download/page.tsx
- global-not-found-client.tsx
- account-deletion-client.ts
- next
- Дизайн та взаємодія PlanIt
- Snowfall.tsx
- react
- LessonCard.tsx
- framer-motion
- LessonCardAccent.tsx
- demo-schedule.ts
- Platforms.tsx
- global-not-found-client.tsx
- WhyPlanIt.tsx
- package.json
- src_i18n_locales_en
- verify-export.mjs
- Знахідки за пріоритетом
- [locale]/orbit/page.tsx
- react
- devDependencies
- ref_node_url
- interface
- seo.ts
- SEO-виправлення — 07.11.2026
- sync-class-pictures.mjs
- cookies.loading.mdx
- package.json
- Header.tsx
- AUDIT.md
- next-intl
- ThemeProvider.tsx
- next
- ServerMonitor.tsx
- ThemeProvider.tsx
- section-navigation-scroll.ts
- Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?
- TasksDemo.tsx
- LessonCardAccent.tsx
- monitor.test.mjs
- ServerMonitor.tsx
- HeroExamples.tsx
- [locale]/layout.tsx
- app/auth/action/page.tsx
- sync-legal-documents.mjs
- FeaturePreviewMotion.tsx
- Підключення planitflow.com — 25.10.2026
- legal/delete.mdx
- TasksDemo
- @types/caseless@^0.12.5
- SEO-виправлення — 07.11.2026
- 4. Чи продає сайт програму
- FAQSearch.tsx
- jsqr@^1.4.0
- @types/ms@^2.1.0
- playwright-core
- @types/react-dom@^19
- (entry)/layout.tsx
- site.ts
- @types/request@^2.48.13
- @types/three@^0.185.0

## God Nodes (most connected - your core abstractions)
1. `react` - 72 edges
2. `next-intl` - 59 edges
3. `next` - 49 edges
4. `@phosphor-icons/react` - 44 edges
5. `scripts` - 38 edges
6. `createLiquid()` - 25 edges
7. `initializeAsciify()` - 24 edges
8. `PixelDisplay()` - 21 edges
9. `framer-motion` - 21 edges
10. `Header()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Палітра та контраст` --references--> `LessonPreview()`  [INFERRED]
  DESIGN.md → src/components/features/DemoPrimitives.tsx
- `P2 — Зміна мови губила query/hash account actions` --references--> `buildLocaleUrl()`  [INFERRED]
  AUDIT.md → src/lib/site.ts
- `Навігація` --references--> `buildLocaleUrl()`  [INFERRED]
  DESIGN.md → src/lib/site.ts
- `P1 — Аналітика могла ігнорувати останній вибір і scope документів` --references--> `isAnalyticsPage()`  [INFERRED]
  AUDIT.md → src/lib/analytics-consent.ts
- `Компоненти, стани та поверхні` --references--> `isAnalyticsPage()`  [INFERRED]
  DESIGN.md → src/lib/analytics-consent.ts

## Import Cycles
- None detected.

## Communities (108 total, 33 thin omitted)

### Community 0 - "FeatureShowcase.tsx"
Cohesion: 0.03
Nodes (59): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+51 more)

### Community 1 - "metadata"
Cohesion: 0.06
Nodes (64): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+56 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.07
Nodes (47): P1 — Аналітика могла ігнорувати останній вибір і scope документів, MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose() (+39 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (43): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+35 more)

### Community 4 - "PixelDisplay.tsx"
Cohesion: 0.06
Nodes (37): clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise(), ENERGY_LOOKUP (+29 more)

### Community 5 - "AuthActionClient.tsx"
Cohesion: 0.10
Nodes (29): auth, AuthActionClient(), handlePasswordSubmit(), renderErrorState(), renderInvalidState(), renderLoadingState(), renderResetForm(), renderSuccessState() (+21 more)

### Community 6 - "Знахідки за пріоритетом"
Cohesion: 0.09
Nodes (32): createLiquid(), applySplat(), bindTexture(), blit(), compile(), createDoubleTarget(), createProgram(), createTarget() (+24 more)

### Community 7 - "compilerOptions"
Cohesion: 0.05
Nodes (38): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+30 more)

### Community 8 - "browser.test.mjs"
Cohesion: 0.11
Nodes (6): axe, docs, qrReader, view, button(), tap()

### Community 9 - "PixelDisplay.tsx"
Cohesion: 0.15
Nodes (19): FloatingSectionNavigation(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses(), interpolateLetter() (+11 more)

### Community 10 - "DemoPrimitives.tsx"
Cohesion: 0.15
Nodes (22): Компоненти, стани та поверхні, next-intl, @phosphor-icons/react, ChoiceList(), DemoFrame(), DemoRenderProps, DemoTabs(), LessonPreview() (+14 more)

### Community 11 - "AppearanceDemo.tsx"
Cohesion: 0.09
Nodes (30): AppearanceDemo(), changePattern(), update(), initialAppearance, Picture, pictures, presets, subjectIcons (+22 more)

### Community 12 - "HeroPhone.tsx"
Cohesion: 0.14
Nodes (14): accents, ClassSheet(), days, glide, HeroPhone(), cancelSwipe(), date(), followSwipe() (+6 more)

### Community 13 - "scripts"
Cohesion: 0.08
Nodes (16): typescript@^5, typescript, fail(), setup(), guides, indexableKinds, kinds, locales (+8 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.10
Nodes (28): collectChecks(), config, historyDir, historyFile, { hosting }, interval, probes, readHistory() (+20 more)

### Community 15 - "Header"
Cohesion: 0.19
Nodes (9): P2 — Зміна мови губила query/hash account actions, Навігація, Header(), changeLocale(), links(), measure(), schedule(), HeaderLink() (+1 more)

### Community 16 - "src_i18n_locales_en"
Cohesion: 0.18
Nodes (4): metadata, metadata, metadata, metadata

### Community 17 - "firebase.ts"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 18 - "createLiquid"
Cohesion: 0.11
Nodes (18): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 5. Які запитання залишаються без зручної відповіді, 6. Перевірка достовірності (+10 more)

### Community 19 - "[locale]/page.tsx"
Cohesion: 0.13
Nodes (20): EntryPage(), image, metadata, Home(), FeatureShowcase(), JsonLd(), WebsiteIdentity(), ExampleTasksProvider() (+12 more)

### Community 20 - "lib/monitor.mjs"
Cohesion: 0.15
Nodes (17): createFlameWrap(), frame(), onMotionChange(), render(), start(), syncCanvasSize(), uploadContent(), DEFAULTS (+9 more)

### Community 21 - "LegalDocument.tsx"
Cohesion: 0.07
Nodes (43): CookiesPage(), generateMetadata(), DeletePage(), generateMetadata(), generateMetadata(), LicensesPage(), generateMetadata(), PrivacyPage() (+35 more)

### Community 22 - "site-seo.mjs"
Cohesion: 0.16
Nodes (25): assertRouteContinuity(), collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), readSiteConfig() (+17 more)

### Community 23 - "[locale]/download/page.tsx"
Cohesion: 0.13
Nodes (16): DownloadLink(), DownloadRedirect(), DownloadPage(), Props, cycle, markers, nextMask(), ScheduleQr() (+8 more)

### Community 24 - "global-not-found-client.tsx"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "account-deletion-client.ts"
Cohesion: 0.09
Nodes (44): firebase@^12.15.0, firebase, AccountDeletionPanel(), changeStep(), clearSession(), lookup(), run(), signedIn() (+36 more)

### Community 26 - "next"
Cohesion: 0.10
Nodes (20): dependencies, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, parse5@^7.3.0, @phosphor-icons/react@^2.1.10, react@19.2.4 (+12 more)

### Community 27 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.12
Nodes (16): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Завантаження PlanIt — 15.12.2026, Оновлення айдентики 18.10.2026, Палітра та контраст, Перший візит, підтримка та завантаження — 15.12.2026, Пошук Google та коренева адреса — 24.10.2026 (+8 more)

### Community 28 - "Snowfall.tsx"
Cohesion: 0.07
Nodes (34): CharactersPage(), names, OrbiScene(), Props, scenes, AssistantMark(), Light(), CallToAction() (+26 more)

### Community 29 - "react"
Cohesion: 0.16
Nodes (18): ContentPage(), dynamicParams, generateMetadata(), getPage(), sketches, Ink(), inkAt(), Props (+10 more)

### Community 30 - "LessonCard.tsx"
Cohesion: 0.16
Nodes (13): CardContent(), ElasticLayerOptions, LessonCardProps, positiveModulo(), SubjectTheme, subjectThemes, TiltedLessonCard(), useCardDepth() (+5 more)

### Community 31 - "framer-motion"
Cohesion: 0.07
Nodes (25): framer-motion, Template(), TemplateProps, PageTransition(), PageTransitionProps, ScrollRevealProps, AnimatedScheduleCode(), AppShowcase() (+17 more)

### Community 32 - "LessonCardAccent.tsx"
Cohesion: 0.22
Nodes (10): BreakCard(), BreakCardProps, BreakCountdown(), AccentDepth, createSeededRandom(), LessonCardAccent(), LessonCardAccentProps, pick() (+2 more)

### Community 33 - "demo-schedule.ts"
Cohesion: 0.17
Nodes (23): FloatingSchedule(), weekKeys, LessonCard(), CurrentWeek(), NextClass(), useLocalClock(), resume(), tick() (+15 more)

### Community 34 - "Platforms.tsx"
Cohesion: 0.27
Nodes (8): DownloadEntry(), metadata, ScrollReveal(), cards, Platform, Platforms(), Props, stores

### Community 35 - "global-not-found-client.tsx"
Cohesion: 0.13
Nodes (16): digits, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, loose, Messages, missing (+8 more)

### Community 36 - "WhyPlanIt.tsx"
Cohesion: 0.23
Nodes (9): Completion, ExampleTasks, PhysicsTask(), Task, useExampleTasks(), PenNumber(), WeeksSketch(), Answer() (+1 more)

### Community 37 - "package.json"
Cohesion: 0.20
Nodes (9): clsx@^2.1.1, @types/react@^19, @types/ws@^8.18.1, name, private, version, clsx, @types/react (+1 more)

### Community 38 - "src_i18n_locales_en"
Cohesion: 0.14
Nodes (7): args, failures, observations, output, request(), responses, root

### Community 39 - "verify-export.mjs"
Cohesion: 0.16
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 40 - "Знахідки за пріоритетом"
Cohesion: 0.13
Nodes (15): P1 — Mobile header втрачав частину destinations, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets, P2 — Stale legal manifest і cached 404 ламали читання/retry (+7 more)

### Community 41 - "[locale]/orbit/page.tsx"
Cohesion: 0.17
Nodes (14): features, highlights, OrbitPage(), Props, questions, rows, ClientMessages(), Choice (+6 more)

### Community 42 - "react"
Cohesion: 0.18
Nodes (12): react, BrandIconProps, OrbitBrandLogo(), decorated, OrbitChat(), play(), Phase, prefersStill() (+4 more)

### Community 43 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, axe-core@^4.14.1, firebase-tools@^15.24.0, tailwindcss@^4, @tailwindcss/postcss@^4, @types/jsonwebtoken@^9.0.10, @types/node@^20, @types/tough-cookie@^4.0.5 (+7 more)

### Community 44 - "ref_node_url"
Cohesion: 0.12
Nodes (10): file, documents, legalDirectory, manifest, args, expectedRelease, responseCache, reservedSlugs (+2 more)

### Community 45 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 46 - "seo.ts"
Cohesion: 0.19
Nodes (15): Що змінено, generateMetadata(), generateMetadata(), generateMetadata(), generateMetadata(), generateMetadata(), breadcrumbJsonLd(), createPageMetadata() (+7 more)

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

### Community 51 - "Header.tsx"
Cohesion: 0.20
Nodes (10): HeaderLinkProps, HeaderProps, useTheme(), GridSurface(), GridSurfaceProps, InteractiveGridPattern(), InteractiveGridPatternProps, ThemeToggle() (+2 more)

### Community 52 - "AUDIT.md"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 53 - "next-intl"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 54 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (7): getSystemTheme(), getTheme(), setTheme(), subscribe(), Theme, ThemeContext, ThemeProvider()

### Community 55 - "next"
Cohesion: 0.12
Nodes (5): nextConfig, withNextIntl, next, dynamic, locales

### Community 56 - "ServerMonitor.tsx"
Cohesion: 0.21
Nodes (12): Check, colors, icons, Incident, isLocalPreview(), LocalMonitor(), readStatus(), ServerMonitor() (+4 more)

### Community 58 - "ThemeProvider.tsx"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 59 - "section-navigation-scroll.ts"
Cohesion: 0.24
Nodes (8): navigate(), getSectionNavUrl(), getSectionNavScrollPlan(), getSectionNavScrollPosition(), runSectionNavScroll(), tick(), SectionNavScrollPlan, SectionNavScrollRuntime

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

### Community 65 - "HeroExamples.tsx"
Cohesion: 0.42
Nodes (7): HeroExamples(), PaperMarks(), PaperSheet(), ScheduleExample(), useScan(), resolveLessonAppearance(), StoreBadge()

### Community 66 - "[locale]/layout.tsx"
Cohesion: 0.16
Nodes (10): LocaleLayout(), locales, Footer(), InkObserver(), ContentPageData, contentPages, ContentPageText, publishedPages (+2 more)

### Community 67 - "app/auth/action/page.tsx"
Cohesion: 0.21
Nodes (10): AuthActionEntryPage(), metadata, RedirectFallback(), AuthActionPage(), AuthActionPageProps, AuthActionRedirect(), BlymLoader(), BlymState (+2 more)

### Community 68 - "sync-legal-documents.mjs"
Cohesion: 0.25
Nodes (6): args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot

### Community 70 - "Підключення planitflow.com — 25.10.2026"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 95 - "TasksDemo"
Cohesion: 0.47
Nodes (5): TasksDemo(), closeEditor(), initialTasks(), reset(), saveTask()

### Community 97 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

### Community 98 - "4. Чи продає сайт програму"
Cohesion: 0.40
Nodes (5): 4. Чи продає сайт програму, Виміряна відстань до важливих відповідей, Де слабшає переконання, Для кого він уже працює, Пропозиція змісту першого екрана

### Community 99 - "FAQSearch.tsx"
Cohesion: 0.50
Nodes (3): FAQSearch(), filter(), normalize()

### Community 104 - "(entry)/layout.tsx"
Cohesion: 0.20
Nodes (4): metadata, metadata, dynamic, SITE_URL

### Community 105 - "site.ts"
Cohesion: 0.14
Nodes (18): checkApp(), checkWebsite(), ConnectionCheck(), Result, Props, StatusPage(), generateMetadata(), Props (+10 more)

## Knowledge Gaps
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `[locale]/layout.tsx`, `package.json`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `Знахідки за пріоритетом`, `PixelDisplay.tsx`, `DemoPrimitives.tsx`, `AppearanceDemo.tsx`, `HeroPhone.tsx`, `[locale]/page.tsx`, `lib/monitor.mjs`, `LegalDocument.tsx`, `[locale]/download/page.tsx`, `account-deletion-client.ts`, `next`, `Snowfall.tsx`, `react`, `LessonCard.tsx`, `framer-motion`, `LessonCardAccent.tsx`, `demo-schedule.ts`, `Platforms.tsx`, `global-not-found-client.tsx`, `WhyPlanIt.tsx`, `package.json`, `[locale]/orbit/page.tsx`, `sync-class-pictures.mjs`, `Header.tsx`, `ThemeProvider.tsx`, `ServerMonitor.tsx`, `HeroExamples.tsx`, `[locale]/layout.tsx`, `app/auth/action/page.tsx`, `FeaturePreviewMotion.tsx`, `FAQSearch.tsx`, `site.ts`?**
  _High betweenness centrality (0.334) - this node is a cross-community bridge._
- **Should `FeatureShowcase.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.03389830508474576 - nodes in this community are weakly interconnected._
- **Why does `next-intl` connect `DemoPrimitives.tsx` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `AppearanceDemo.tsx`, `HeroPhone.tsx`, `[locale]/page.tsx`, `LegalDocument.tsx`, `[locale]/download/page.tsx`, `account-deletion-client.ts`, `next`, `Snowfall.tsx`, `react`, `LessonCard.tsx`, `framer-motion`, `LessonCardAccent.tsx`, `demo-schedule.ts`, `Platforms.tsx`, `global-not-found-client.tsx`, `WhyPlanIt.tsx`, `package.json`, `[locale]/orbit/page.tsx`, `react`, `Header.tsx`, `next`, `ServerMonitor.tsx`, `HeroExamples.tsx`, `[locale]/layout.tsx`, `app/auth/action/page.tsx`, `site.ts`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.058173076923076925 - nodes in this community are weakly interconnected._
- **Why does `Знахідки за пріоритетом` connect `Знахідки за пріоритетом` to `FeatureShowcase.tsx`, `[locale]/layout.tsx`, `Header`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06688311688311688 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07918367346938776 - nodes in this community are weakly interconnected._