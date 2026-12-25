# Graph Report - PlanIt-website  (2026-12-25)

## Corpus Check
- 229 files · ~266,307 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 9, (none) 3, .ico 1)

## Summary
- 1606 nodes · 3245 edges · 108 communities (73 shown, 35 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f472b677`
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
- @phosphor-icons/react
- LegalDocumentRoute.tsx
- site.ts
- scripts
- LegalDocumentRoute.tsx
- framer-motion
- HeroExamples.tsx
- firebase.ts
- createLiquid
- seo.ts
- lib/monitor.mjs
- LegalDocument.tsx
- site-seo.mjs
- [locale]/download/page.tsx
- global-not-found-client.tsx
- account-deletion-client.ts
- next
- Header
- Snowfall.tsx
- react
- LessonCard.tsx
- createScheduleCodeAnimation
- InteractiveGridPattern.tsx
- FloatingSchedule.tsx
- Header.tsx
- global-not-found-client.tsx
- HeroPhone.tsx
- (entry)/layout.tsx
- src_i18n_locales_en
- verify-export.mjs
- StarsLoader
- [locale]/characters/page.tsx
- render-legal.ts
- devDependencies
- site-seo.mjs
- interface
- ServerMonitor.tsx
- SEO-виправлення — 07.11.2026
- sync-class-pictures.mjs
- cookies.loading.mdx
- package.json
- monitor.test.mjs
- AUDIT.md
- next-intl
- card-contrast.ts
- src_i18n_locales_en
- package.json
- AUDIT.md
- ThemeProvider.tsx
- Loaders.tsx
- Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?
- TasksDemo.tsx
- LessonCardAccent.tsx
- monitor.test.mjs
- ServerMonitor.tsx
- Snowfall.tsx
- [locale]/layout.tsx
- next
- sync-legal-documents.mjs
- FeaturePreviewMotion.tsx
- PageTransition.tsx
- legal/delete.mdx
- react-dom
- firebase-tools@^15.24.0
- @types/node@^20
- tailwindcss@^4
- @types/caseless@^0.12.5
- hero-choreography.ts
- @types/ms@^2.1.0
- LessonCardAccent.tsx
- @types/react@^19
- [locale]/status/page.tsx
- createWebglPixelRenderer
- createCanvasPixelRenderer
- PixelRenderer

## God Nodes (most connected - your core abstractions)
1. `react` - 69 edges
2. `next-intl` - 57 edges
3. `next` - 49 edges
4. `@phosphor-icons/react` - 42 edges
5. `scripts` - 37 edges
6. `createLiquid()` - 25 edges
7. `initializeAsciify()` - 24 edges
8. `PixelDisplay()` - 21 edges
9. `framer-motion` - 21 edges
10. `inkAt()` - 20 edges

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

## Communities (108 total, 35 thin omitted)

### Community 0 - "FeatureShowcase.tsx"
Cohesion: 0.03
Nodes (59): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+51 more)

### Community 1 - "metadata"
Cohesion: 0.06
Nodes (64): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+56 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.08
Nodes (42): P1 — Аналітика могла ігнорувати останній вибір і scope документів, MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose() (+34 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (43): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+35 more)

### Community 4 - "PixelDisplay.tsx"
Cohesion: 0.13
Nodes (22): clamp(), createFigureSeed(), DISPLAY_COLORS, edgeCellNoise(), ENERGY_LOOKUP, FALLOFF_LOOKUP, fastCos(), fastFalloff() (+14 more)

### Community 5 - "AuthActionClient.tsx"
Cohesion: 0.10
Nodes (29): auth, AuthActionClient(), handlePasswordSubmit(), renderErrorState(), renderInvalidState(), renderLoadingState(), renderResetForm(), renderSuccessState() (+21 more)

### Community 6 - "Знахідки за пріоритетом"
Cohesion: 0.09
Nodes (32): createLiquid(), applySplat(), bindTexture(), blit(), compile(), createDoubleTarget(), createProgram(), createTarget() (+24 more)

### Community 7 - "compilerOptions"
Cohesion: 0.05
Nodes (37): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+29 more)

### Community 8 - "browser.test.mjs"
Cohesion: 0.15
Nodes (4): axe, docs, qrReader, view

### Community 9 - "PixelDisplay.tsx"
Cohesion: 0.10
Nodes (27): FloatingSectionNavigation(), navigate(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses() (+19 more)

### Community 10 - "@phosphor-icons/react"
Cohesion: 0.06
Nodes (53): Компоненти, стани та поверхні, next-intl, @phosphor-icons/react, AppearanceDemo(), initialAppearance, Picture, pictures, presets (+45 more)

### Community 11 - "LegalDocumentRoute.tsx"
Cohesion: 0.17
Nodes (18): CookiesPage(), generateMetadata(), DeletePage(), generateMetadata(), generateMetadata(), LicensesPage(), generateMetadata(), PrivacyPage() (+10 more)

### Community 12 - "site.ts"
Cohesion: 0.10
Nodes (25): DownloadEntry(), metadata, Home(), dynamic, FeatureShowcase(), ScrollReveal(), ScrollRevealProps, AskNote() (+17 more)

### Community 13 - "scripts"
Cohesion: 0.09
Nodes (15): typescript, fail(), setup(), guides, indexableKinds, kinds, locales, { outputText } (+7 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.11
Nodes (23): collectChecks(), config, historyDir, historyFile, { hosting }, interval, probes, readHistory() (+15 more)

### Community 15 - "framer-motion"
Cohesion: 0.18
Nodes (10): framer-motion, BentoCard(), BentoCardProps, ProximityBlock(), ProximityBlockProps, BreakCard(), BreakCardProps, fadeInUp (+2 more)

### Community 16 - "HeroExamples.tsx"
Cohesion: 0.31
Nodes (8): FirstVisitConsent(), Hero(), HeroExamples(), PaperMarks(), PaperSheet(), pixels, slotTime(), Snowfall()

### Community 17 - "firebase.ts"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 18 - "createLiquid"
Cohesion: 0.09
Nodes (23): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 4. Чи продає сайт програму, 5. Які запитання залишаються без зручної відповіді (+15 more)

### Community 19 - "seo.ts"
Cohesion: 0.19
Nodes (15): Що змінено, EntryPage(), image, metadata, JsonLd(), WebsiteIdentity(), breadcrumbJsonLd(), DEFAULT_LOCALE (+7 more)

### Community 20 - "lib/monitor.mjs"
Cohesion: 0.15
Nodes (17): createFlameWrap(), frame(), onMotionChange(), render(), start(), syncCanvasSize(), uploadContent(), DEFAULTS (+9 more)

### Community 21 - "LegalDocument.tsx"
Cohesion: 0.16
Nodes (17): DocumentSections(), LegalDocument(), LegalDocumentProps, verifiedDocument(), documentIcons, LegalCalendarIcon(), LegalDocumentIcon(), LegalSupportArrow() (+9 more)

### Community 22 - "site-seo.mjs"
Cohesion: 0.24
Nodes (14): assertRouteContinuity(), sha256(), verifyVerificationFiles(), npm(), parseOptions(), previewUrl(), visit(), previousRoutes() (+6 more)

### Community 23 - "[locale]/download/page.tsx"
Cohesion: 0.15
Nodes (14): DownloadLink(), DownloadRedirect(), DownloadPage(), Props, cycle, markers, nextMask(), ScheduleQr() (+6 more)

### Community 24 - "global-not-found-client.tsx"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "account-deletion-client.ts"
Cohesion: 0.09
Nodes (44): firebase@^12.15.0, firebase, AccountDeletionPanel(), changeStep(), clearSession(), lookup(), run(), signedIn() (+36 more)

### Community 26 - "next"
Cohesion: 0.10
Nodes (20): dependencies, clsx@^2.1.1, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, parse5@^7.3.0, @phosphor-icons/react@^2.1.10 (+12 more)

### Community 27 - "Header"
Cohesion: 0.05
Nodes (40): P1 — Mobile header втрачав частину destinations, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets, P2 — Stale legal manifest і cached 404 ламали читання/retry (+32 more)

### Community 28 - "Snowfall.tsx"
Cohesion: 0.21
Nodes (11): Figure(), Snowman(), Splash(), Throw, WinterToggle(), isWinter(), winterInitializationScript, setWinter() (+3 more)

### Community 29 - "react"
Cohesion: 0.10
Nodes (30): ContentPage(), dynamicParams, generateMetadata(), getPage(), sketches, Ink(), inkAt(), Props (+22 more)

### Community 30 - "LessonCard.tsx"
Cohesion: 0.21
Nodes (9): ElasticLayerOptions, LessonCard(), LessonCardProps, LessonData, positiveModulo(), resolveLessonAppearance(), SubjectTheme, subjectThemes (+1 more)

### Community 31 - "createScheduleCodeAnimation"
Cohesion: 0.13
Nodes (11): AnimatedScheduleCode(), AnimationOptions, CodeGlyph, createScheduleCodeAnimation(), advance(), between(), nextCharacter(), reveal() (+3 more)

### Community 32 - "InteractiveGridPattern.tsx"
Cohesion: 0.29
Nodes (9): useTheme(), GridSurface(), GridSurfaceProps, InteractiveGridPattern(), InteractiveGridPatternProps, getClientSnapshot(), getServerSnapshot(), subscribe() (+1 more)

### Community 33 - "FloatingSchedule.tsx"
Cohesion: 0.18
Nodes (16): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+8 more)

### Community 34 - "Header.tsx"
Cohesion: 0.27
Nodes (5): Footer(), HeaderLinkProps, HeaderProps, Wordmark(), WordmarkHat()

### Community 35 - "global-not-found-client.tsx"
Cohesion: 0.13
Nodes (16): digits, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, loose, Messages, missing (+8 more)

### Community 36 - "HeroPhone.tsx"
Cohesion: 0.18
Nodes (11): accents, days, Entry, getMonday(), HeroPhone(), taskRow(), toggle(), slots (+3 more)

### Community 37 - "(entry)/layout.tsx"
Cohesion: 0.22
Nodes (4): metadata, metadata, crawlerUserAgentPattern, localeRedirectScript

### Community 38 - "src_i18n_locales_en"
Cohesion: 0.10
Nodes (11): args, failures, observations, output, request(), responses, root, file (+3 more)

### Community 39 - "verify-export.mjs"
Cohesion: 0.13
Nodes (11): documents, legalDirectory, manifest, artifactFingerprint(), filesUnder(), kinds, locales, projectRoot (+3 more)

### Community 40 - "StarsLoader"
Cohesion: 0.36
Nodes (7): checkApp(), checkWebsite(), ConnectionCheck(), Result, label(), LinkLoader(), StarsLoader()

### Community 41 - "[locale]/characters/page.tsx"
Cohesion: 0.11
Nodes (21): CharactersPage(), generateMetadata(), names, OrbiScene(), Props, scenes, generateMetadata(), features (+13 more)

### Community 42 - "render-legal.ts"
Cohesion: 0.32
Nodes (7): allowedClasses, allowedTags, Element, renderLegalHtml(), visit(), safeLink(), validate()

### Community 43 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, jsqr@^1.4.0, playwright-core@^1.66.1, @tailwindcss/postcss@^4, @types/jsonwebtoken@^9.0.10, @types/three@^0.185.0, @types/tough-cookie@^4.0.5, @types/ws@^8.18.1 (+8 more)

### Community 44 - "site-seo.mjs"
Cohesion: 0.17
Nodes (15): collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), loadBuildEnvironment(), normalizePath(), readSiteConfig() (+7 more)

### Community 45 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 46 - "ServerMonitor.tsx"
Cohesion: 0.21
Nodes (12): Check, colors, icons, Incident, isLocalPreview(), LocalMonitor(), readStatus(), ServerMonitor() (+4 more)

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

### Community 51 - "monitor.test.mjs"
Cohesion: 0.40
Nodes (5): failure(), offline, results, sample(), start

### Community 52 - "AUDIT.md"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 53 - "next-intl"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 54 - "card-contrast.ts"
Cohesion: 0.80
Nodes (4): channels(), contrastRatio(), getReadableCardStyle(), luminance()

### Community 55 - "src_i18n_locales_en"
Cohesion: 0.18
Nodes (4): metadata, metadata, metadata, metadata

### Community 56 - "package.json"
Cohesion: 0.20
Nodes (9): axe-core@^4.14.1, @types/react-dom@^19, @types/request@^2.48.13, name, private, version, axe-core, @types/react-dom (+1 more)

### Community 57 - "AUDIT.md"
Cohesion: 0.13
Nodes (9): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки, SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки (+1 more)

### Community 58 - "ThemeProvider.tsx"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 59 - "Loaders.tsx"
Cohesion: 0.22
Nodes (11): react, AuthActionEntryPage(), metadata, RedirectFallback(), AuthActionPage(), AuthActionPageProps, AuthActionRedirect(), BlymLoader() (+3 more)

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

### Community 65 - "Snowfall.tsx"
Cohesion: 0.16
Nodes (16): Ball, clamp(), COLORS, createDrift(), Crumb, Drift, Flake, Point (+8 more)

### Community 66 - "[locale]/layout.tsx"
Cohesion: 0.18
Nodes (12): generateMetadata(), LocaleLayout(), locales, ClientMessages(), InkObserver(), getSystemTheme(), getTheme(), setTheme() (+4 more)

### Community 67 - "next"
Cohesion: 0.12
Nodes (5): nextConfig, withNextIntl, next, dynamic, locales

### Community 68 - "sync-legal-documents.mjs"
Cohesion: 0.25
Nodes (6): args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot

### Community 70 - "PageTransition.tsx"
Cohesion: 0.47
Nodes (4): Template(), TemplateProps, PageTransition(), PageTransitionProps

### Community 100 - "hero-choreography.ts"
Cohesion: 0.50
Nodes (7): clamp(), createHeroChoreography(), ease(), episode(), HeroPose, noise(), random()

### Community 102 - "LessonCardAccent.tsx"
Cohesion: 0.32
Nodes (6): AccentDepth, createSeededRandom(), LessonCardAccent(), LessonCardAccentProps, pick(), timePresets

### Community 105 - "[locale]/status/page.tsx"
Cohesion: 0.12
Nodes (20): generateMetadata(), Props, StatusPage(), generateMetadata(), Props, UpdatesPage(), AndroidRobotLogo(), BrandIconProps (+12 more)

## Knowledge Gaps
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Loaders.tsx` to `[locale]/layout.tsx`, `package.json`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `Знахідки за пріоритетом`, `PixelDisplay.tsx`, `@phosphor-icons/react`, `site.ts`, `framer-motion`, `HeroExamples.tsx`, `lib/monitor.mjs`, `LegalDocument.tsx`, `[locale]/download/page.tsx`, `account-deletion-client.ts`, `next`, `Snowfall.tsx`, `react`, `LessonCard.tsx`, `createScheduleCodeAnimation`, `InteractiveGridPattern.tsx`, `FloatingSchedule.tsx`, `Header.tsx`, `global-not-found-client.tsx`, `HeroPhone.tsx`, `StarsLoader`, `[locale]/characters/page.tsx`, `ServerMonitor.tsx`, `sync-class-pictures.mjs`, `package.json`, `Snowfall.tsx`, `[locale]/layout.tsx`, `FeaturePreviewMotion.tsx`, `PageTransition.tsx`, `LessonCardAccent.tsx`, `[locale]/status/page.tsx`?**
  _High betweenness centrality (0.340) - this node is a cross-community bridge._
- **Should `FeatureShowcase.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.03389830508474576 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `@phosphor-icons/react`, `LegalDocumentRoute.tsx`, `site.ts`, `HeroExamples.tsx`, `seo.ts`, `LegalDocument.tsx`, `next`, `react`, `LessonCard.tsx`, `Header.tsx`, `global-not-found-client.tsx`, `(entry)/layout.tsx`, `[locale]/characters/page.tsx`, `src_i18n_locales_en`, `package.json`, `Loaders.tsx`, `[locale]/layout.tsx`, `PageTransition.tsx`, `[locale]/status/page.tsx`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.058173076923076925 - nodes in this community are weakly interconnected._
- **Why does `next-intl` connect `@phosphor-icons/react` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `LegalDocumentRoute.tsx`, `site.ts`, `HeroExamples.tsx`, `LegalDocument.tsx`, `[locale]/download/page.tsx`, `account-deletion-client.ts`, `next`, `Snowfall.tsx`, `react`, `createScheduleCodeAnimation`, `InteractiveGridPattern.tsx`, `FloatingSchedule.tsx`, `Header.tsx`, `global-not-found-client.tsx`, `HeroPhone.tsx`, `StarsLoader`, `[locale]/characters/page.tsx`, `ServerMonitor.tsx`, `package.json`, `Loaders.tsx`, `[locale]/layout.tsx`, `next`, `LessonCardAccent.tsx`, `[locale]/status/page.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07591836734693877 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07918367346938776 - nodes in this community are weakly interconnected._