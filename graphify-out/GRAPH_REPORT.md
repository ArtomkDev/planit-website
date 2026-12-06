# Graph Report - planit-website  (2026-12-06)

## Corpus Check
- 182 files · ~158,225 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .ico 1)

## Summary
- 1249 nodes · 2374 edges · 90 communities (63 shown, 27 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3bc47fc6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- FloatingSchedule.tsx
- metadata
- [locale]/layout.tsx
- global-not-found-client.tsx
- AccountDeletionPanel.tsx
- AccentRule
- FeatureShowcase.tsx
- SEO-виправлення — 07.11.2026
- legal-documents.ts
- AuthActionClient.tsx
- AuthActionClient.tsx
- global-not-found.tsx
- components.json
- scripts
- FloatingSchedule.tsx
- site.ts
- Підключення planitflow.com — 25.10.2026
- firebase.ts
- [locale]/layout.tsx
- FlameWrap.tsx
- serve-static-export.mjs
- AppShowcase.tsx
- react
- [locale]/opengraph-image/route.ts
- Дизайн та взаємодія PlanIt
- Знахідки за пріоритетом
- template.tsx
- BentoCard.tsx
- AuthActionOperation
- Header
- eslint.config.mjs
- postcss.config.mjs
- verify-live.mjs
- [locale]/privacy/page.tsx
- ref_node_url
- Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК
- createScheduleCodeAnimation
- Q: з заннятя не влазить
- Q: як задеплоїти зміни нна хостиг?
- package.json
- deploy-firebase.ps1
- Пошукова видимість planitflow.com — аудит 25.10.2026
- ThemeProvider.tsx
- PlanIt Website
- navigation.test.mjs
- Виправлення аудиту та пошукова видимість PlanIt
- Оновлення сайту однією командою
- ThemeToggle.tsx
- cookies.loading.mdx
- 4. Чи продає сайт програму
- delete.loading.mdx
- licenses.mdx
- licenses.loading.mdx
- privacy.mdx
- privacy.loading.mdx
- terms.mdx
- terms.loading.mdx
- server.test.mjs
- LessonCardAccent.tsx
- app/auth/action/page.tsx
- ExecuteServerDeletionDeps
- AnimatedScheduleCode.tsx
- [locale]/auth/action/page.tsx
- AnimationOptions
- section-navigation.test.mjs
- next

## God Nodes (most connected - your core abstractions)
1. `Аудит PlanIt` - 57 edges
2. `react` - 35 edges
3. `next-intl` - 34 edges
4. `scripts` - 33 edges
5. `next` - 31 edges
6. `AccountDeletionPanel()` - 26 edges
7. `AccentRule()` - 25 edges
8. `@phosphor-icons/react` - 25 edges
9. `PixelDisplay()` - 20 edges
10. `framer-motion` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Самостійне видалення акаунта на сайті — 06.12.2026` --references--> `isAnalyticsPage()`  [INFERRED]
  DESIGN.md → src/lib/analytics-consent.ts
- `Виправлення великого аудиту — 05.12.2026` --references--> `goBack()`  [INFERRED]
  DESIGN.md → src/app/global-not-found-client.tsx
- `Палітра та контраст` --references--> `LessonPreview()`  [INFERRED]
  DESIGN.md → src/components/features/DemoPrimitives.tsx
- `P1 — Аналітика могла ігнорувати останній вибір і scope документів` --references--> `isAnalyticsPage()`  [INFERRED]
  AUDIT.md → src/lib/analytics-consent.ts
- `Виправлення великого аудиту — 05.12.2026` --references--> `LegalDocument()`  [INFERRED]
  DESIGN.md → src/components/legal/LegalDocument.tsx

## Import Cycles
- None detected.

## Communities (90 total, 27 thin omitted)

### Community 0 - "FloatingSchedule.tsx"
Cohesion: 0.06
Nodes (56): loadingPath, loadingSha256, metadata, path, sha256, title, version, loadingPath (+48 more)

### Community 1 - "metadata"
Cohesion: 0.04
Nodes (56): ASCII-силуети за референсом Epic — 20.10.2026, ASCII у темпі гортання та правого меню — 20.10.2026, Авторські права й атрибуція Android у футері — 04.11.2026, Аудит PlanIt, Більші редактори та симетричне піксельне тло — 18.10.2026, Видалення відхилених абстрактних стрічок — 23.10.2026, Видимий приліт після швидкого переходу — 20.10.2026, Внутрішні анімації в кольорах карток — 18.10.2026 (+48 more)

### Community 2 - "[locale]/layout.tsx"
Cohesion: 0.07
Nodes (47): Виправлення великого аудиту — 05.12.2026, MarketingAnalytics(), hasConsent(), interact(), loadFirebase(), prewarm(), record(), toggle() (+39 more)

### Community 3 - "global-not-found-client.tsx"
Cohesion: 0.23
Nodes (9): copy, getClientLocale(), getServerLocale(), GlobalNotFoundClient(), Locale, NavigationMessages, NotFoundContent(), goBack() (+1 more)

### Community 4 - "AccountDeletionPanel.tsx"
Cohesion: 0.08
Nodes (58): firebase, AccountDeletionPanel(), completeRedirect(), formatError(), handleConfirmDeletion(), handleEmailSignIn(), handlePasswordReset(), handleReauthenticate() (+50 more)

### Community 5 - "AccentRule"
Cohesion: 0.25
Nodes (13): framer-motion, Home(), ScrollReveal(), ScrollRevealProps, AccentRule(), AppShowcase(), ProximityBlock(), AppleBrandLogo() (+5 more)

### Community 6 - "FeatureShowcase.tsx"
Cohesion: 0.08
Nodes (52): Компоненти, стани та поверхні, AppearanceDemo(), update(), AppearanceStyle, gradientPresets, initialAppearance, lessonStyle(), Section (+44 more)

### Community 7 - "SEO-виправлення — 07.11.2026"
Cohesion: 0.40
Nodes (5): SEO-виправлення — 07.11.2026, Знайдені проблеми, Не змінено свідомо, Перевірки, Після публікації

### Community 8 - "legal-documents.ts"
Cohesion: 0.05
Nodes (76): Що змінено, ContentPage(), dynamicParams, generateMetadata(), getPage(), dynamicParams, generateMetadata(), LegalWikiDocumentPage() (+68 more)

### Community 9 - "AuthActionClient.tsx"
Cohesion: 0.13
Nodes (19): ErrorInfo, ErrorMessageKey, FIXED_SAFE_ORIGINS, FormErrorKey, getCompletedActionCacheKey(), getInitialAction(), InitialActionResult, isDevelopmentLocalhost() (+11 more)

### Community 10 - "AuthActionClient.tsx"
Cohesion: 0.07
Nodes (37): clamp(), createCanvasPixelRenderer(), createFigureSeed(), createShader(), createWebglPixelRenderer(), DISPLAY_COLORS, edgeCellNoise(), ENERGY_LOOKUP (+29 more)

### Community 11 - "global-not-found.tsx"
Cohesion: 0.16
Nodes (7): metadata, metadata, GlobalNotFound(), metadata, crawlerUserAgentPattern, localeRedirectScript, themeInitializationScript

### Community 12 - "components.json"
Cohesion: 0.06
Nodes (33): scripts, audit:search, build, build:firebase, check:export, check:live, check:seo, deploy:firebase (+25 more)

### Community 13 - "scripts"
Cohesion: 0.10
Nodes (27): FloatingSectionNavigation(), navigate(), clamp(), getCurrentSection(), getSectionActivationStops(), getSectionNavLetter(), getSectionNavMotionWindows(), getSectionNavPoses() (+19 more)

### Community 14 - "FloatingSchedule.tsx"
Cohesion: 0.06
Nodes (44): createSchedule(), createSeededRandom(), DaySchedule, DaySelection, findAutomaticSelection(), FloatingSchedule(), GeneratedLesson, getDateFromKey() (+36 more)

### Community 15 - "site.ts"
Cohesion: 0.18
Nodes (11): EntryPage(), image, metadata, dynamic, WebsiteIdentity(), faqItems, INDEXABLE_ROBOTS, APP_URL (+3 more)

### Community 16 - "Підключення planitflow.com — 25.10.2026"
Cohesion: 0.40
Nodes (4): Search Console, Домен і DNS, Підключення planitflow.com — 25.10.2026, Сайт і перевірки

### Community 17 - "firebase.ts"
Cohesion: 0.12
Nodes (8): typescript, kinds, locales, { outputText }, { outputText }, { outputText }, { outputText }, { outputText }

### Community 18 - "[locale]/layout.tsx"
Cohesion: 0.20
Nodes (9): dynamicParams, generateMetadata(), LocaleLayout(), locales, LocalePreference(), ContentPageData, contentPages, ContentPageText (+1 more)

### Community 19 - "FlameWrap.tsx"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 20 - "serve-static-export.mjs"
Cohesion: 0.11
Nodes (18): 10. Рекомендована послідовність сторінки, 11. План робіт і критерії приймання, 12. Докази та межі перевірки, 1. Що перевірено, 2. Загальна оцінка, 3. Пріоритетні знахідки, 5. Які запитання залишаються без зручної відповіді, 6. Перевірка достовірності (+10 more)

### Community 21 - "AppShowcase.tsx"
Cohesion: 0.13
Nodes (11): AnimatedScheduleCode(), attachments, cards, FeatureId, FeaturePreview(), formats, previewIntroDelay, widgetTimes (+3 more)

### Community 22 - "react"
Cohesion: 0.13
Nodes (15): next-intl, @phosphor-icons/react, react, backgroundText, dotSparkOffsets, Footer(), FooterLetter(), FooterLetterProps (+7 more)

### Community 23 - "[locale]/opengraph-image/route.ts"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 24 - "Дизайн та взаємодія PlanIt"
Cohesion: 0.13
Nodes (15): Responsive, клавіатура та рух, Виправлення повного аудиту — 23.10.2026, Дизайн та взаємодія PlanIt, Оновлення айдентики 18.10.2026, Палітра та контраст, Пошук Google та коренева адреса — 24.10.2026, Приклади та перевірка зміни, Продукт та пріоритети (+7 more)

### Community 25 - "Знахідки за пріоритетом"
Cohesion: 0.12
Nodes (16): P1 — Mobile header втрачав частину destinations, P1 — Аналітика могла ігнорувати останній вибір і scope документів, P2 — Cookie banner стискав текст і не дозволяв повернутися до вибору, P2 — Fixed legal sidebar перекривав footer, P2 — Header disclosure не мав повної клавіатурної поведінки, P2 — Hero обрізався на маленькому телефоні, P2 — Mobile editor мав нестійке sticky-позиціонування, P2 — Root dead end, різні origins та некоректні social assets (+8 more)

### Community 26 - "template.tsx"
Cohesion: 0.24
Nodes (14): assertRouteContinuity(), readSiteConfig(), verifyVerificationFiles(), npm(), parseOptions(), previewUrl(), visit(), previousRoutes() (+6 more)

### Community 27 - "BentoCard.tsx"
Cohesion: 0.22
Nodes (7): BentoCard(), BentoCardProps, ProximityBlockProps, withAlpha(), BreakCard(), BreakCardProps, cn()

### Community 28 - "AuthActionOperation"
Cohesion: 0.20
Nodes (11): AuthActionOperation(), handlePasswordSubmit(), renderErrorState(), renderInvalidState(), renderLoadingState(), renderResetForm(), renderSuccessState(), getFirebaseErrorInfo() (+3 more)

### Community 29 - "Header"
Cohesion: 0.22
Nodes (7): P2 — Зміна мови губила query/hash account actions, Навігація, Header(), changeLocale(), links(), HeaderLink(), buildLocaleUrl()

### Community 30 - "eslint.config.mjs"
Cohesion: 0.14
Nodes (8): args, failures, observations, output, request(), responses, root, sha256()

### Community 31 - "postcss.config.mjs"
Cohesion: 0.21
Nodes (9): loadBuildEnvironment(), artifactFingerprint(), filesUnder(), kinds, locales, projectRoot, sourceFingerprint(), verifyExport() (+1 more)

### Community 32 - "verify-live.mjs"
Cohesion: 0.29
Nodes (4): appUrl, args, expectedRelease, responseCache

### Community 33 - "[locale]/privacy/page.tsx"
Cohesion: 0.29
Nodes (10): collectSeo(), decode(), escapeXml(), filesUnder(), inspectHtml(), normalizePath(), renderSitemap(), tags() (+2 more)

### Community 34 - "ref_node_url"
Cohesion: 0.11
Nodes (12): file, args, documents, outputDirectory, sourceDirectory, sourceRoot, websiteRoot, documents (+4 more)

### Community 35 - "Q: ПОКРАЩИ Hero.tsx ЩОБ ВЕСЬ КОНТЕНТ ПІДХОДИВ ПІД НОВИЙ ФОН У ВИГЛЯДІ МАТРИЦІ ПІКСЕЛІВ, ДАТА БУЛА АКТУАЛЬНОЮ, А ЗВЕРХУ ПРАВОРУЧ БУВ ІНТЕРАКТИВНИЙ ДЗВІНОЧОК"
Cohesion: 0.24
Nodes (10): isFile(), isInsideRoot(), mimeTypes, port, resolveFile(), rootDir, safeJoin(), sendError() (+2 more)

### Community 36 - "createScheduleCodeAnimation"
Cohesion: 0.44
Nodes (5): createScheduleCodeAnimation(), advance(), between(), nextCharacter(), reveal()

### Community 37 - "Q: з заннятя не влазить"
Cohesion: 0.18
Nodes (5): base, glyphs, { outputText }, settled, tops

### Community 38 - "Q: як задеплоїти зміни нна хостиг?"
Cohesion: 0.20
Nodes (9): ASCII-декорації Epic та адаптація для PlanIt, Вартість і супровід, Власні форми PlanIt, Джерела й межі висновків, Композиція, теми та адаптивність, Підтверджена будова Epic, Сценарій руху в PlanIt, Чому попереднє рішення PlanIt перестало працювати (+1 more)

### Community 39 - "package.json"
Cohesion: 0.07
Nodes (37): eslintConfig, dependencies, clsx@^2.1.1, firebase@^12.15.0, framer-motion@^12.40.0, next@16.2.9, next-intl@^4.13.0, @phosphor-icons/react@^2.1.10 (+29 more)

### Community 40 - "deploy-firebase.ps1"
Cohesion: 0.29
Nodes (6): dynamic, dynamicParams, GET(), dynamic, GET(), OpenGraphImage()

### Community 41 - "Пошукова видимість planitflow.com — аудит 25.10.2026"
Cohesion: 0.22
Nodes (9): Зовнішні посилання та дублікати, Перевірки публікації, Повторення перевірки, Пошукова видимість planitflow.com — аудит 25.10.2026, Технічна перевірка живого сайту, Фактичні дані Google, Що виправлено і вже опубліковано, Що насправді відбувається (+1 more)

### Community 42 - "ThemeProvider.tsx"
Cohesion: 0.33
Nodes (7): getSystemTheme(), getTheme(), setTheme(), subscribe(), Theme, ThemeContext, ThemeProvider()

### Community 44 - "PlanIt Website"
Cohesion: 0.25
Nodes (8): Firebase Hosting, Local Development, Local Production Preview, PlanIt Website, Runtime Legal Documents, Sync and publish both languages, Update and publish, Website identity and verified releases

### Community 45 - "navigation.test.mjs"
Cohesion: 0.29
Nodes (6): Build the Project Graph, Codex Integration, Graphify Setup, Install the CLI, Query the Graph, Team Notes

### Community 46 - "Виправлення аудиту та пошукова видимість PlanIt"
Cohesion: 0.33
Nodes (6): Plerdy, Google та подальша індексація, Виправлення аудиту та пошукова видимість PlanIt, Перевірки, Публікація та Search Console, Реалізовано, Статус початкових знахідок

### Community 47 - "Оновлення сайту однією командою"
Cohesion: 0.33
Nodes (6): Звичайне оновлення, Нова сторінка, Оновлення сайту однією командою, Перевірка пошукової доступності, Перейменування та видалення адрес, Підтвердження Google та налаштування

### Community 48 - "ThemeToggle.tsx"
Cohesion: 0.39
Nodes (6): useTheme(), DocumentWithViewTransition, getClientSnapshot(), getServerSnapshot(), subscribe(), ThemeToggle()

### Community 49 - "cookies.loading.mdx"
Cohesion: 0.33
Nodes (5): Graphify, graphify, This is NOT the Next.js you know, UI, navigation, and interaction changes, Website copy and localization

### Community 50 - "4. Чи продає сайт програму"
Cohesion: 0.40
Nodes (5): 4. Чи продає сайт програму, Виміряна відстань до важливих відповідей, Де слабшає переконання, Для кого він уже працює, Пропозиція змісту першого екрана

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

### Community 59 - "LessonCardAccent.tsx"
Cohesion: 0.33
Nodes (7): AccentDepth, getServerMediaMatch(), LessonCardAccent(), LessonCardAccentMounted(), LessonCardAccentProps, useMediaQuery(), AccentLessonId

### Community 60 - "app/auth/action/page.tsx"
Cohesion: 0.43
Nodes (5): AuthActionEntryPage(), metadata, RedirectFallback(), AuthActionRedirect(), getRedirectLocale()

### Community 62 - "AnimatedScheduleCode.tsx"
Cohesion: 0.38
Nodes (4): CodeGlyph, INITIAL_SCHEDULE_CODE, RevealEvent, Timer

### Community 63 - "[locale]/auth/action/page.tsx"
Cohesion: 0.33
Nodes (5): AuthActionPage(), AuthActionPageProps, AuthActionClient(), isSupportedMode(), PRIVATE_ROBOTS

### Community 70 - "next"
Cohesion: 0.12
Nodes (5): nextConfig, withNextIntl, next, dynamic, locales

## Knowledge Gaps
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next-intl` connect `react` to `[locale]/layout.tsx`, `global-not-found-client.tsx`, `AccountDeletionPanel.tsx`, `AccentRule`, `next`, `package.json`, `legal-documents.ts`, `AuthActionClient.tsx`, `FeatureShowcase.tsx`, `scripts`, `FloatingSchedule.tsx`, `site.ts`, `ThemeToggle.tsx`, `[locale]/layout.tsx`, `AppShowcase.tsx`, `LessonCardAccent.tsx`, `AnimatedScheduleCode.tsx`, `[locale]/auth/action/page.tsx`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Should `FloatingSchedule.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `[locale]/layout.tsx`, `global-not-found-client.tsx`, `AccountDeletionPanel.tsx`, `AccentRule`, `FeatureShowcase.tsx`, `legal-documents.ts`, `AuthActionClient.tsx`, `AuthActionClient.tsx`, `scripts`, `FloatingSchedule.tsx`, `site.ts`, `AppShowcase.tsx`, `BentoCard.tsx`, `package.json`, `ThemeProvider.tsx`, `ThemeToggle.tsx`, `LessonCardAccent.tsx`, `app/auth/action/page.tsx`, `AnimatedScheduleCode.tsx`, `[locale]/auth/action/page.tsx`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.03571428571428571 - nodes in this community are weakly interconnected._
- **Why does `Аудит PlanIt` connect `metadata` to `Знахідки за пріоритетом`, `AUDIT.md`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `[locale]/layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07337662337662337 - nodes in this community are weakly interconnected._
- **Should `AccountDeletionPanel.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07936507936507936 - nodes in this community are weakly interconnected._