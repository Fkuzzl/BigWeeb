# BigWeeb

An editorial Cloudflare Pages portfolio that presents selected public GitHub data and five self-contained browser games. It intentionally excludes email, location, company, follower counts, organizations, private repository names, and contact forms.

The homepage also contains a read-only stress-index note for a future local Codex usage synchronizer. Its public API exposes only a derived percentage and update time. Codex authentication and account details remain on the local machine and are never stored in this repository or sent to the browser.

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

## Runtime behavior

- Profile data is fresh for one hour.
- Repository data is fresh for fifteen minutes.
- Contributions and language statistics are fresh for one hour.
- A successful response can remain available as a stale fallback for up to seven days if GitHub is temporarily unavailable.
- Language statistics use paginated GraphQL requests rather than one REST request per repository, keeping external subrequests bounded for Cloudflare Pages Functions.
- If no cached data exists, the page shows a quiet unavailable state instead of invented content.
