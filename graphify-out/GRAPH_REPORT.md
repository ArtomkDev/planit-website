# Graph Report - PlanIt-website  (2026-12-22)

## Corpus Check
- 205 files · ~232,684 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .csv 9, (none) 3, .ico 1)

## Summary
- 1489 nodes · 2928 edges · 100 communities (68 shown, 32 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7798fd73`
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
- react
- ThemeProvider.tsx
- [locale]/page.tsx
- scripts
- LegalDocumentRoute.tsx
- Platforms.tsx
- createScheduleCodeAnimation
- firebase.ts
- createLiquid
- [slug]/page.tsx
- lib/monitor.mjs
- LegalDocument.tsx
- site-seo.mjs
- LegalDocumentRoute
- global-not-found-client.tsx
- account-deletion-client.ts
- next
- Дизайн та взаємодія PlanIt
- This is NOT the Next.js you know
- [locale]/orbit/page.tsx
- ThemeProvider.tsx
- [locale]/layout.tsx
- package.json
- FloatingSchedule.tsx
- LessonCard.tsx
- global-not-found-client.tsx
- AppShowcase.tsx
- framer-motion
- src_i18n_locales_en
- verify-export.mjs
- [locale]/updates/page.tsx
- site.ts
- (entry)/layout.tsx
- devDependencies
- ref_node_url
- interface
- [locale]/layout.tsx
- SEO-виправлення — 07.11.2026
- sync-class-pictures.mjs
- cookies.loading.mdx
- package.json
- LessonCardAccent.tsx
- AUDIT.md
- next-intl
- Знахідки за пріоритетом
- next
- HeroExamples.tsx
- ThemeProvider.tsx
- PageTransition.tsx
- Q: Який шрифт використано для PLANIT у самому низу сторінки, у футері?
- TasksDemo.tsx
- LessonCardAccent.tsx
- monitor.test.mjs
- ServerMonitor.tsx
- 4. Чи продає сайт програму
- react-icons
- Підключення planitflow.com — 25.10.2026
- SEO-виправлення — 07.11.2026
- @react-three/fiber
- tailwindcss@^4
- legal/delete.mdx
- @types/caseless@^0.12.5
- next-intl
- @types/request@^2.48.13
- @types/ws@^8.18.1
- @types/jsonwebtoken@^9.0.10

## God Nodes (most connected - your core abstractions)
1. `react` - 59 edges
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
- `Компоненти, стани та поверхні` --references--> `fitFeaturePixelGrid()`  [INFERRED]
  DESIGN.md → src/lib/feature-pixel-grid.ts
- `Що змінено` --references--> `localeAlternates()`  [INFERRED]
  docs/audits/SEO_FIXES_2026-11-07.md → src/lib/seo.ts

## Import Cycles
- None detected.

## Communities (100 total, 32 thin omitted)

### Community 0 - "FeatureShowcase.tsx"
Cohesion: 0.03
Nodes (59): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+51 more)

### Community 1 - "metadata"
Cohesion: 0.06
Nodes (56): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+48 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.08
Nodes (41): MarketingAnalytics(), hasConsent(), interact(), record(), toggle(), CookieConsent(), choose(), close() (+33 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (43): Asciify(), AsciifyCharset, AsciifyElements, AsciifyInstance, AsciifyOptions, AsciifyProps, CHARSETS, createAsciify() (+35 more)

### Community 4 - "PixelDisplay.tsx"
Cohesion: 0.07
Nodes (33): clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise(), ENERGY_LOOKUP (+25 more)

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

### Community 10 - "react"
Cohesion: 0.05
Nodes (51): Компоненти, стани та поверхні, @phosphor-icons/react, react, AppearanceDemo(), initialAppearance, Picture, pictures, presets (+43 more)

### Community 11 - "ThemeProvider.tsx"
Cohesion: 0.29
Nodes (9): useTheme(), GridSurface(), GridSurfaceProps, InteractiveGridPattern(), InteractiveGridPatternProps, getClientSnapshot(), getServerSnapshot(), subscribe() (+1 more)

### Community 12 - "[locale]/page.tsx"
Cohesion: 0.17
Nodes (18): EntryPage(), image, metadata, Home(), FeatureShowcase(), LocaleParams, JsonLd(), WebsiteIdentity() (+10 more)

### Community 13 - "scripts"
Cohesion: 0.10
Nodes (13): typescript@^5, typescript, fail(), setup(), kinds, locales, { outputText }, { outputText } (+5 more)

### Community 14 - "LegalDocumentRoute.tsx"
Cohesion: 0.10
Nodes (27): collectChecks(), config, historyDir, historyFile, interval, probes, readHistory(), saveCheck() (+19 more)

### Community 15 - "Platforms.tsx"
Cohesion: 0.22
Nodes (10): DownloadEntry(), metadata, StatusPage(), Footer(), ScrollReveal(), AndroidRobotLogo(), AppleBrandLogo(), Platform (+2 more)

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
Cohesion: 0.06
Nodes (43): Що змінено, metadata, DownloadLink(), DownloadRedirect(), DownloadPage(), Props, eyes, inEye() (+35 more)

### Community 20 - "lib/monitor.mjs"
Cohesion: 0.15
Nodes (17): createFlameWrap(), frame(), onMotionChange(), render(), start(), syncCanvasSize(), uploadContent(), DEFAULTS (+9 more)

### Community 21 - "LegalDocument.tsx"
Cohesion: 0.12
Nodes (24): DocumentSections(), LegalDocument(), LegalDocumentProps, verifiedDocument(), documentIcons, LegalCalendarIcon(), LegalDocumentIcon(), LegalSupportArrow() (+16 more)

### Community 22 - "site-seo.mjs"
Cohesion: 0.19
Nodes (17): collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), renderSitemap(), sha256() (+9 more)

### Community 23 - "LegalDocumentRoute"
Cohesion: 0.21
Nodes (13): CookiesPage(), generateMetadata(), DeletePage(), generateMetadata(), generateMetadata(), LicensesPage(), generateMetadata(), PrivacyPage() (+5 more)

### Community 24 - "global-not-found-client.tsx"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "account-deletion-client.ts"
Cohesion: 0.10
Nodes (42): firebase, AccountDeletionPanel(), changeStep(), clearSession(), lookup(), run(), signedIn(), submitDeletion() (+34 more)

### Community 26 - "next"
Cohesion: 0.11
Nodes (19): dependencies, clsx@^2.1.1, firebase@^12.15.0, framer-motion@^12.40.0, next@16.2.9, @next/env@16.2.9, next-intl@^4.13.0, parse5@^7.3.0 (+11 more)

### Community 27 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.12
Nodes (16): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Завантаження PlanIt — 15.12.2026, Оновлення айдентики 18.10.2026, Палітра та контраст, Перший візит, підтримка та завантаження — 15.12.2026, Пошук Google та коренева адреса — 24.10.2026 (+8 more)

### Community 28 - "This is NOT the Next.js you know"
Cohesion: 0.33
Nodes (10): assertRouteContinuity(), readSiteConfig(), npm(), previewUrl(), visit(), previousRoutes(), root, runNode() (+2 more)

### Community 29 - "[locale]/orbit/page.tsx"
Cohesion: 0.16
Nodes (17): CharactersPage(), Props, features, highlights, OrbitPage(), Props, questions, rows (+9 more)

### Community 30 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (7): getSystemTheme(), getTheme(), setTheme(), subscribe(), Theme, ThemeContext, ThemeProvider()

### Community 31 - "[locale]/layout.tsx"
Cohesion: 0.15
Nodes (11): P2 — Зміна мови губила query/hash account actions, Навігація, NotFoundContent(), changeLocale(), PixelCode(), Header(), changeLocale(), links() (+3 more)

### Community 32 - "package.json"
Cohesion: 0.20
Nodes (9): @tailwindcss/postcss@^4, @types/ms@^2.1.0, @types/tough-cookie@^4.0.5, name, private, version, @tailwindcss/postcss, @types/ms (+1 more)

### Community 33 - "FloatingSchedule.tsx"
Cohesion: 0.18
Nodes (16): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+8 more)

### Community 34 - "LessonCard.tsx"
Cohesion: 0.20
Nodes (12): ElasticLayerOptions, LessonCard(), LessonCardProps, positiveModulo(), resolveLessonAppearance(), SubjectTheme, subjectThemes, useElasticFollower() (+4 more)

### Community 35 - "global-not-found-client.tsx"
Cohesion: 0.18
Nodes (11): digits, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, loose, Messages, missing (+3 more)

### Community 36 - "AppShowcase.tsx"
Cohesion: 0.21
Nodes (6): AppShowcase(), PhoneExample(), BentoCard(), ChoiceMarker(), Materials(), staggerContainer

### Community 37 - "framer-motion"
Cohesion: 0.24
Nodes (9): framer-motion, ScrollRevealProps, BentoCardProps, ProximityBlock(), ProximityBlockProps, BreakCard(), BreakCardProps, fadeInUp (+1 more)

### Community 38 - "src_i18n_locales_en"
Cohesion: 0.14
Nodes (7): args, failures, observations, output, request(), responses, root

### Community 39 - "verify-export.mjs"
Cohesion: 0.21
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 40 - "[locale]/updates/page.tsx"
Cohesion: 0.27
Nodes (8): Props, UpdatesPage(), BrandIconProps, OrbitBrandLogo(), Choice, ChoiceStrip(), OrbitPlan(), ScheduleChanges()

### Community 41 - "site.ts"
Cohesion: 0.27
Nodes (8): HeaderLinkProps, HeaderProps, Wordmark(), APP_STORE_URL, APP_URL, ASSISTANT_URL, PLAY_MARKET_URL, SUPPORT_URL

### Community 42 - "(entry)/layout.tsx"
Cohesion: 0.21
Nodes (12): Check, colors, icons, Incident, isLocalPreview(), LocalMonitor(), readStatus(), ServerMonitor() (+4 more)

### Community 43 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, axe-core@^4.14.1, firebase-tools@^15.24.0, playwright-core@^1.66.1, @types/node@^20, @types/react@^19, @types/react-dom@^19, @types/three@^0.185.0 (+7 more)

### Community 44 - "ref_node_url"
Cohesion: 0.12
Nodes (7): file, documents, legalDirectory, manifest, args, expectedRelease, responseCache

### Community 45 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 46 - "[locale]/layout.tsx"
Cohesion: 0.19
Nodes (10): generateMetadata(), generateMetadata(), generateMetadata(), LocaleLayout(), locales, generateMetadata(), generateMetadata(), InkObserver() (+2 more)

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

### Community 51 - "LessonCardAccent.tsx"
Cohesion: 0.28
Nodes (7): LessonData, AccentDepth, createSeededRandom(), LessonCardAccent(), LessonCardAccentProps, pick(), timePresets

### Community 52 - "AUDIT.md"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 53 - "next-intl"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 54 - "Знахідки за пріоритетом"
Cohesion: 0.12
Nodes (16): P1 — Mobile header втрачав частину destinations, P1 — Аналітика могла ігнорувати останній вибір і scope документів, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets (+8 more)

### Community 55 - "next"
Cohesion: 0.06
Nodes (16): nextConfig, withNextIntl, next, AuthActionEntryPage(), metadata, RedirectFallback(), metadata, metadata (+8 more)

### Community 56 - "HeroExamples.tsx"
Cohesion: 0.31
Nodes (7): FirstVisitConsent(), Hero(), HeroExamples(), PaperMarks(), pixels, samples, ScheduleExample()

### Community 58 - "ThemeProvider.tsx"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 59 - "PageTransition.tsx"
Cohesion: 0.47
Nodes (4): Template(), TemplateProps, PageTransition(), PageTransitionProps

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

### Community 67 - "Підключення planitflow.com — 25.10.2026"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 68 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

### Community 96 - "next-intl"
Cohesion: 0.18
Nodes (11): next-intl, AuthActionPage(), AuthActionPageProps, checkApp(), checkWebsite(), ConnectionCheck(), Result, generateMetadata() (+3 more)

## Knowledge Gaps
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `[locale]/layout.tsx`, `package.json`, `PixelDisplay.tsx`, `AuthActionClient.tsx`, `Знахідки за пріоритетом`, `PixelDisplay.tsx`, `ThemeProvider.tsx`, `[locale]/page.tsx`, `Platforms.tsx`, `createScheduleCodeAnimation`, `[slug]/page.tsx`, `lib/monitor.mjs`, `LegalDocument.tsx`, `account-deletion-client.ts`, `next`, `[locale]/orbit/page.tsx`, `ThemeProvider.tsx`, `package.json`, `FloatingSchedule.tsx`, `LessonCard.tsx`, `global-not-found-client.tsx`, `AppShowcase.tsx`, `framer-motion`, `[locale]/updates/page.tsx`, `site.ts`, `(entry)/layout.tsx`, `[locale]/layout.tsx`, `sync-class-pictures.mjs`, `LessonCardAccent.tsx`, `next`, `HeroExamples.tsx`, `PageTransition.tsx`, `next-intl`?**
  _High betweenness centrality (0.280) - this node is a cross-community bridge._
- **Should `FeatureShowcase.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.03389830508474576 - nodes in this community are weakly interconnected._
- **Why does `buildLocaleUrl()` connect `[locale]/layout.tsx` to `site.ts`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `[locale]/layout.tsx`, `AuthActionClient.tsx`, `PixelDisplay.tsx`, `react`, `[locale]/page.tsx`, `Platforms.tsx`, `[slug]/page.tsx`, `LegalDocument.tsx`, `next`, `[locale]/orbit/page.tsx`, `package.json`, `LessonCard.tsx`, `global-not-found-client.tsx`, `AppShowcase.tsx`, `[locale]/updates/page.tsx`, `site.ts`, `[locale]/layout.tsx`, `HeroExamples.tsx`, `PageTransition.tsx`, `next-intl`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0782312925170068 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07918367346938776 - nodes in this community are weakly interconnected._