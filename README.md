# PlanIt Website

Next.js website for PlanIt, including the hosted legal pages.

## Update and publish

```powershell
npm.cmd run site:update
```

This is the complete release workflow: read-only legal sync, lint/tests, build, automatic sitemap and SEO checks, preserved Google verification, route continuity, website-only Firebase upload and live verification. Settings are in site.config.json. Use site:check to run it without uploading.

Create a bilingual page draft with npm.cmd run page:new -- page-slug, fill src/content/pages.json and set published to true. Metadata, sitemap and footer links are generated automatically. See [the workflow guide](docs/WEBSITE_WORKFLOW.md) for exact steps, custom pages, redirects and preview releases.

## Local Development

```powershell
npm run dev
```

Open `http://localhost:3000/uk`.

Opening `/` automatically selects the saved locale (`planit:locale` or `NEXT_LOCALE`), then the first supported browser language (`uk` or `en`), with Ukrainian as the default. It preserves the query and fragment without showing a language-selection page. With JavaScript disabled, it opens `/uk`. Explicit localized URLs remain available, and the header language switch updates the saved preference.

## Local Production Preview

The project uses `output: "export"`, so `next start` is not supported. Build the static site, then serve the generated `out` directory:

```powershell
npm run build
npm start
```

Open `http://localhost:4173/uk`. `npm start` and `npm run preview:export` use the same static server. Set `PORT` or pass a port with `npm start -- 3000` to change the default. Rebuild after changing application code.

## Firebase Hosting

Firebase deploys the static Next.js export from `out` to the existing `planit-hub` Hosting site through the `website` target. The application is deployed separately through `hosting:app` from the PlanIt repository.

## Export and browser tests

After `npm run build`, run `npm run test:export`. The HTTP tests use port 4174 and the browser suite uses port 4176. Install the matching Chromium once with `npx playwright-core install chromium` or set `PLANIT_CHROMIUM` to the executable. Without a local browser, Node reports a skipped browser suite. Check the skip count before reporting browser coverage. The tests intercept external account, store and analytics requests.

Run `npm run versions:sync` to refresh Ukrainian store listings. Each verified platform updates independently, including its own `checkedOn` date. On failure the command keeps the affected platform’s last verified entry and exits with an error. Check the resulting diff even after a partial failure.

## Account deletion

`/delete` resolves to `/uk/wiki/delete` or `/en/wiki/delete`. The page signs visitors in with an isolated in-memory Firebase Auth instance. The PlanIt web app link, mobile instructions and support address stay available without JavaScript. Password recovery uses the existing `sendPasswordResetEmail` function. For Google, the live project uses its registered OAuth callback at `https://app.planitflow.com/__/auth/handler`. The form itself stays on the website.

Sign in with Apple on the web needs an enabled Firebase provider with an Apple Services ID, OAuth code flow and that same callback registered in Apple Developer. Only then set `NEXT_PUBLIC_FIREBASE_APPLE_WEB_ENABLED=true` and rebuild. The default shows mobile instructions. An Apple-linked account always requires Apple verification and successful token revocation on this website. No Apple private keys belong in the website.

For local Apple tests use `http://localhost:3000/uk/wiki/delete` with `npm run dev`. In the ignored `.env.development.local` use only the public Firebase web settings of `planitflow-dev`, with `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=planitflow-dev.firebaseapp.com` and `NEXT_PUBLIC_FIREBASE_APPLE_WEB_ENABLED=true`. Its Services ID is `com.artomk.planit.web.dev`. Keep development settings out of the production build. The Apple button should open a PlanIt sign-in page, and closing it should leave the form usable.

Production uses Services ID `com.artomk.planit.web`, linked to primary App ID `com.artomk.planit` in [Apple Developer](https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web/). The registered domain is `app.planitflow.com` and the return URL is `https://app.planitflow.com/__/auth/handler`. The Apple provider in [Firebase Authentication](https://firebase.google.com/docs/auth/web/apple) for `planit-hub` holds the OAuth code flow configuration. The native revocation function reads its own settings from Secret Manager and uses the iOS bundle ID as its client ID.

For every production build, set `NEXT_PUBLIC_FIREBASE_APPLE_WEB_ENABLED=true` in the build environment or the ignored `.env.production.local` alongside the public Firebase settings for `planit-hub`. Check both localized deletion pages after deployment. The Apple button should open PlanIt with the production Services ID. Cancelling should return to the sign-in form without submitting a deletion request.

The final confirmation writes `deleted_accounts/{uid}` and `account_deletion_receipts/{receiptId}` in one Firestore Lite batch. The existing `completeAccountDeletion` worker in PlanIt handles cloud data and Auth cleanup. A successful response confirms acceptance. It does not establish that the worker has finished. If interrupted, the tab can look up the random receipt ID without sending another write. Orbit cancellation is separate.

Run `npm test` and `npm run test:export` with Chromium for the isolated flow tests. The browser tests intercept external traffic. For integration checks use synthetic accounts and the Auth and Firestore emulators with PlanIt’s rules. A local preview built with production variables still uses the live project unless requests are explicitly routed to an emulator.

## Static legal documents

The build verifies each localized MDX file against the manifest, parses the permitted static HTML subset and embeds the complete text in every `/{locale}/wiki/{kind}` page. Invalid hashes or unsupported markup fail the build. A single browser request checks for a newer manifest. The dated copy remains readable if the check fails or JavaScript is disabled. The reader never requests the generated `*.loading.mdx` assets. They remain in the shared export format for compatibility.

The provider page also needs `src/content/provider.local.json` on the build machine.
Keep it outside Git and supply it securely when setting up another build environment.
The string fields are `entry`, `taxId`, `phone` (international format), `email`, `residence_en` and `residence_uk`.
The build inserts these values into the two provider pages. Their HTML and Next.js route data
will be publicly readable after deployment. The `noindex` directive excludes the pages from
the sitemap and asks search engines to omit them from search results. It does not restrict access.

### Sync and publish both languages

The sources are `PlanIt/content/legal/` and `PlanIt/content/legal/uk/`. Synchronization reuses the app’s translation checks and refreshes the website manifest. Both languages are copied verbatim, including the deletion instructions.

Run from any PowerShell directory to synchronize, build, and publish this website with both languages:

```powershell
npm.cmd --prefix "D:\GitHub\ArtomkDev\planit-website" run legal:publish -- -LegalSourceRoot "D:\GitHub\ArtomkDev\PlanIt"
```

This deploys the `website` Hosting target (`planit-hub`); it includes the built website and both document languages. The app-side `legal:publish` delegates to this same website workflow.

To prepare and verify the same output without uploading:

```powershell
npm.cmd run legal:publish -- -LegalSourceRoot "D:\GitHub\ArtomkDev\PlanIt" -SkipDeploy
```

For local synchronization alone:

```powershell
npm.cmd run legal:sync -- --source "D:\GitHub\ArtomkDev\PlanIt"
```

Run this once on your PC:

```powershell
npm run firebase:login
```

Build and deploy a preview version first:

```powershell
npm run deploy:firebase:preview
```

Build and deploy to production:

```powershell
npm run deploy:firebase
```

Useful checks before publishing:

```powershell
npm run lint
npm run build:firebase
```

If the site was already built and only the Firebase upload needs to be repeated, the deployment command verifies that source and exported files still match that build:

```powershell
npm run deploy:firebase:skip-build
```

## Website identity and verified releases

For regional Orbit pricing set `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` (public live client token only) and `NEXT_PUBLIC_ORBIT_PRICE_ID` (the monthly Paddle price used by the web app) in the ignored `.env.local`. Never use a server API key. The browser requests the tax-inclusive total for the visitor’s country when a price is visible. Without a preview, the site directs visitors to the web app for pricing.

Set `NEXT_PUBLIC_WINTER` in the ignored `.env` to switch the winter look: `auto` (December through February, also the default), `on` or `off`. The value is built in, so the live site needs a new build and deployment.

The production website origin is configured in src/lib/origins.json as https://planitflow.com. NEXT_PUBLIC_BASE_URL can override it with a working HTTPS origin; the build and CLI checks load the same environment. APP_URL points to https://app.planitflow.com. These are the only two connected custom domains; www and temporary previews were removed. Firebase retains its automatically provisioned service domains. Domain and DNS maintenance are documented in docs/WEBSITE_WORKFLOW.md.

The root and both localized homepages publish one WebSite identity for PlanIt. The root is indexable, retains its pre-paint locale redirect and provides linked fallback content. The build discovers all indexable pages and generates their sitemap, including the root as the homepage x-default. Account action URLs remain noindex. GOOGLE_SITE_VERIFICATION can optionally supply an HTML verification tag at build time; the public Google verification file must also be preserved when file verification is used.

When multiple Firebase accounts are already signed in, select the project owner for this invocation without changing the CLI default:

~~~powershell
npm.cmd run deploy:firebase:skip-build -- -Account owner@example.com
~~~

Every successful build runs a legal-integrity and metadata check, writes a private build stamp under .next, and generates out/release.json. Deployment runs check:export and test:export before uploading, including when SkipBuild is used. A changed source tree or edited export requires a new build. Mutable document URLs and manifests revalidate rather than receiving an immutable year-long cache.

Production deployment also verifies the published release for a single configured Hosting target. For a preview URL or a separate read-only check, run:

~~~powershell
npm.cmd run check:export
npm.cmd run check:live -- https://planitflow.com
~~~

check:live compares the published release with the current local export, then checks the root identity/indexability, robots sitemap reference, both languages, legal hashes, canonical URLs and PNG response types. It does not deploy. If the public website still serves an older release, the command fails explicitly. The deploy workflow passes --wait-for-release, which allows Hosting up to two minutes to start serving the new release before that failure.

The website records only consented CTA, demo and FAQ events. It does not track schedule creation in the separate application or send demo input values. See AUDIT.md and docs/audits/SITE_FIXES_2026-10-24.md for verification, the published release and the pending Google processing/quota limitations.
