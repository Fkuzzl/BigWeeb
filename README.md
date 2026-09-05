# BigWeeb

An editorial Cloudflare Pages portfolio that presents selected public GitHub data and five self-contained browser games. It intentionally excludes email, location, company, follower counts, organizations, private repository names, and contact forms.

The standalone `/marksix/` route is a bilingual Mark Six number laboratory. It builds Single, Multiple, and Banker entries with Web Crypto; calculates component lines, ticket cost, first-prize coverage, and a clearly conditional sole-winning-unit return illustration; and stores up to 100 draw-bound entries only in the visitor's browser. Completed results settle saved entries combinatorially against official dividends without expanding millions of lines. Valid v1 picks migrate as unassigned Single entries, and the separate six-plus-extra simulator remains entertainment only. The route does not place bets, predict results, or claim affiliation with HKJC.

The homepage retrieves one quote of the day through a server-side Pages Function. Visitors contact only BigWeeb; the Function requests ZenQuotes, validates a bounded JSON response, and caches the public quote until the next UTC day. The required ZenQuotes attribution remains visible beside the quotation.

BigWeeb includes a local favicon, touch icon, canonical URL, and a 1200 × 630 social card. Link previews use only repository-owned assets and do not add analytics or third-party browser scripts.

The homepage also contains a read-only Stress Index synchronized from the local Codex weekly usage limit. Its public API exposes only a derived percentage and update time. Codex authentication, reset times, and account details remain on the local machine and are never stored in this repository or sent to the browser.

## Local GitHub configuration

The private local configuration file is `.dev.vars` in the project root. It is already excluded by `.gitignore`.

```dotenv
GITHUB_USERNAME="your-public-github-username"
GITHUB_TOKEN="your-token"
```

Create a fine-grained GitHub personal access token with:

- A short expiration date that you are comfortable renewing.
- Repository access set to **Public repositories (read-only)**.
- No additional repository permissions.
- No account permissions.

The token is used only by Cloudflare Pages Functions for authenticated public REST requests and GitHub GraphQL contribution/language queries. Never put it in `wrangler.jsonc`, HTML, client JavaScript, or a committed file.

## Install and verify

```powershell
npm.cmd install
npm.cmd run check
npm.cmd run build
npm.cmd run dev
```

The local site is then served by Wrangler with Pages Functions enabled. Project covers belong in `assets/projects/` and must exactly match the repository name, including case, for example `FEN-HOU-LA.webp`.

## Cloudflare Pages configuration

Connect the GitHub repository from **Workers & Pages**, or deploy with `npm.cmd run deploy` after signing in with Wrangler.

For Git integration use:

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root

Before the production deployment, open the Pages project and go to **Settings → Variables and Secrets → Add**:

1. Add `GITHUB_USERNAME` as plain text for both Production and Preview.
2. Add `GITHUB_TOKEN`, select **Encrypt**, and save it for both Production and Preview.
3. Trigger a new deployment after saving the values.

`wrangler.jsonc` is the version-controlled Pages configuration. `.dev.vars` is local-only. Cloudflare stores the production token as an encrypted secret and exposes it only to server-side Functions.

## Hourly Stress Index

The `STRESS_INDEX` KV binding in `wrangler.jsonc` points to the remote BigWeeb namespace. The namespace ID is safe to commit; it is not a credential. Wrangler authentication and Codex authentication remain in the current Windows user profile.

Test a read without writing:

```powershell
npm.cmd run stress:sync:dry
```

Write the current weekly percentage to remote KV:

```powershell
npm.cmd run stress:sync
```

Install or update the Windows task that runs once per hour:

```powershell
npm.cmd run stress:task:install
```

The installer performs one successful sync before registering the task. It runs only while this Windows user is logged in, because it relies on that user's existing Codex and Wrangler sessions. Before registration, it creates a private runtime at `%LOCALAPPDATA%\BigWeeb\updater`, grants access only to the current user, `SYSTEM`, and Administrators, and copies the updater scripts and pinned dependencies there. The development workspace remains unchanged, and the Scheduled Task executes only the protected copy. The task launches absolute system executable paths through a hidden, non-interactive window. Each run resolves the current Codex executable from the installed Windows app package instead of retaining a version-specific app path or depending on an interactive shell alias. Failed runs do not overwrite the last successful KV value, and transient failures are retried up to three times. The public KV record contains only `usedPercent` and `updatedAt`.

Task results are recorded locally at `%LOCALAPPDATA%\BigWeeb\stress-sync.log`; the log is not part of the repository or website. If a run reports Cloudflare authentication error `10000`, refresh Wrangler with `npm.cmd exec wrangler -- login`, then reinstall the task.

## Runtime behavior

- Profile data is fresh for one hour.
- Repository data is fresh for fifteen minutes.
- Contributions and language statistics are fresh for one hour.
- The daily quotation changes once per UTC day and falls back to a quiet local message if its provider is unavailable.
- A successful response can remain available as a stale fallback for up to seven days if GitHub is temporarily unavailable.
- Language statistics use paginated GraphQL requests rather than one REST request per repository, keeping external subrequests bounded for Cloudflare Pages Functions.
- If no cached data exists, the page shows a quiet unavailable state instead of invented content.
- Mark Six data comes through `/api/marksix`, which normalizes the observed HKJC GraphQL responses, keeps next-draw and completed-result fields separate, caches fresh data for two minutes, and can serve the last valid response as explicitly stale for up to 24 hours. No API key is required, but HKJC may change or restrict its internal endpoint without notice.
