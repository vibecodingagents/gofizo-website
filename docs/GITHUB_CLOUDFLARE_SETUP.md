# GitHub and Cloudflare setup

The repository is an Astro application for **Cloudflare Workers**. GitHub holds the source and runs verification. Uploading the ZIP to a repository does not publish the website; the included production workflow runs only when an authorized maintainer starts it manually.

## 1. Put the application at the repository root

Extract the ZIP, then upload or push the application contents so that `package.json`, `package-lock.json`, `astro.config.mjs`, `wrangler.jsonc`, `.node-version`, `src/`, `lib/`, `data/` and `.github/` are at the GitHub repository root. Keep the workflow directory when uploading. Avoid an extra outer folder that hides `package.json` from GitHub Actions.

Keep the lockfile and the supplied geographic snapshot in version control. Keep `.env`, `.dev.vars`, `node_modules/`, raw dataset caches and account credentials out of the repository. See the project `.gitignore`.

For an existing repository, review the changes and preserve the existing history. For a new repository, an initial import can use:

```bash
git init
git add .
git commit -m "Build GoFizo website"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the repository you own. These commands are setup instructions; no GitHub repository or remote deployment is created merely by receiving this package.

## 2. Run locally

Use the Node version in `.node-version` (24.22.3 in this package), then:

```bash
npm ci
npm run cf:types
npm run verify
npm run dev
```

The verify script runs Astro/type checks, focused tests, geographic integrity checks and a build. `cf:types` generates types for the Cloudflare runtime and configured bindings. The location check validates the supplied data without downloading it again.

Copy `.env.example` to a local `.env` when changing build settings. Local builds default to preview behavior, including noindex and disabled analytics. Use `.dev.vars.example` as the template for local Worker secrets only when testing a configured integration. A local preview works with email preparation and copying even when no mail provider is connected.

## 3. Automatic verification

`.github/workflows/ci.yml` runs on pushes and pull requests with read-only repository permission. It installs locked dependencies, generates Cloudflare types, and runs `npm run verify`. Its build is a preview build with analytics disabled; it does not deploy and does not need Cloudflare deployment credentials.

The workflow pins these checked action releases by full commit:

| Action | Release | Official source |
|---|---|---|
| `actions/checkout` | 7.0.1 | [Release](https://github.com/actions/checkout/releases/tag/v7.0.1) |
| `actions/setup-node` | 7.1.0 | [Release](https://github.com/actions/setup-node/releases/tag/v7.1.0) |

Update pins through reviewed dependency changes. Node comes from `.node-version`, so local and GitHub builds use the same requested runtime. [setup-node documents version-file support](https://github.com/actions/setup-node/blob/main/docs/advanced-usage.md#node-version-file).

## 4. Prepare Cloudflare

Review the Worker name in `wrangler.jsonc` and choose the intended Cloudflare account. The package uses the official Astro adapter's Worker entrypoint; do not substitute an old Pages `_worker.js` deployment recipe.

For GitHub deployment, create a Cloudflare API token with the permissions needed to deploy the intended Worker, scoped to the relevant account and resources. Store these as GitHub **Actions secrets**, preferably on the `production` environment:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | The scoped deployment token |
| `CLOUDFLARE_ACCOUNT_ID` | The destination Cloudflare account ID |

Use GitHub **Actions variables** for public build configuration:

| Variable | When to set it |
|---|---|
| `PUBLIC_GTM_ID` | Optional override; the supplied default is `GTM-5Q46H8DL` |
| `PUBLIC_GA4_MEASUREMENT_ID` | Optional override; the supplied default is `G-NBBC31JYR3` |
| `PUBLIC_TURNSTILE_SITE_KEY` | When enabling the provider-connected inquiry form |

The two analytics IDs were supplied by the owner and are also stored in `data/analytics.json`. Missing/empty repository variables use those defaults; the production loader still waits for analytics consent. CI and ordinary previews keep analytics disabled. The included production workflow supplies `SITE_ENV=production` and `SITE_URL=https://www.gofizo.com`. If the final canonical domain changes, update that value and the relevant site configuration deliberately before launch. Cloudflare describes API-token and account-ID setup in its [GitHub Actions guide](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/).

## 5. Configure the inquiry provider separately

The default form prepares an email for **support@gofizo.com**. Provider-connected submission additionally requires:

- A verified sender with Resend and a corresponding `MAIL_API_KEY` Worker secret.
- `CONTACT_FROM_EMAIL` set to that verified sender in `wrangler.jsonc`'s runtime variables. A sender such as a verified GoFizo mailbox is configuration, not the visitor's address.
- A Turnstile widget for the intended hostname, `PUBLIC_TURNSTILE_SITE_KEY` at build time, and a `TURNSTILE_SECRET_KEY` Worker secret. The widget action is `contact`.
- Optional `CONTACT_RATE_LIMIT` binding for an additional platform rate limit.

Set secrets through Cloudflare's dashboard or the interactive Wrangler command in an authorized account:

```bash
npx wrangler secret put MAIL_API_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
```

Do not put the secret values in command history or commit them. These Worker secrets are separate from the GitHub token used to deploy. The API returns `503` with `not_configured` when the required provider/verification configuration is absent; it does not report a successful submission. Existing tests mock provider calls and never send test messages externally. See [Cloudflare secrets](https://developers.cloudflare.com/workers/configuration/secrets/) and [Turnstile server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## 6. Deploy manually after review

In GitHub Actions, choose **Deploy to Cloudflare**, select the reviewed branch/commit, and choose **Run workflow**. The workflow uses the `production` environment, verifies the project, builds production HTML with the selected public variables, and runs the project's locked Wrangler CLI. Cloudflare credentials are exposed only to the deployment step. Pushes and pull requests do not trigger this workflow.

Configure any desired environment reviewers and branch protection in GitHub. The workflow does not add a custom domain or replace an existing domain's DNS on its own; connect the intended domain deliberately in the Cloudflare configuration/dashboard. Use a preview for review before replacing the existing public site.

After deployment, inspect the actual serving path: homepage, one service, one city per country, a slug collision, invalid route, page-two directory, sitemap index, noindex rules and legacy redirects. Verify actual inbox delivery only after the owner has configured the provider. Analytics verification has its own [setup and test guide](./ANALYTICS_SETUP.md).

Production build mode makes eligible core pages available for indexing. It does not automatically approve city content: city records remain subject to `content/locations/editorial.json` and the shared editorial gate. A successful deployment is not evidence that search engines have indexed or ranked the site.

## 7. Troubleshooting

| Symptom | Check |
|---|---|
| CI cannot find `package-lock.json` | Put the application at the repository root and commit the lockfile |
| Missing `cloudflare:workers` types | Run `npm run cf:types` and check the generated declaration file is included |
| Deployment asks for credentials | Add the two Cloudflare GitHub secrets to the selected repository/environment |
| Contact submission returns `not_configured` | Check Worker API key, verified sender and Turnstile secret; the email-app fallback should still work |
| Analytics is absent | Check both public IDs, production/preview mode, consent choice, GTM publication and browser blocking |
| Preview noindex remains on production | Rebuild with `SITE_ENV=production`; runtime variables do not rewrite prebuilt HTML |
| Cities are missing from the sitemap | Review editorial eligibility; route existence alone does not make a city indexable |

No workflow or account-side verification is claimed until it has actually run in the owner's GitHub and Cloudflare accounts.
