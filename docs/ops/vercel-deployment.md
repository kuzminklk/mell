# Vercel deployment runbook

Operational runbook for publishing the Mell lounge-bar site on Vercel from the standalone GitHub repository. It is written for the shared team infrastructure and contains **no secret values** — credentials live outside the repository (see [Authentication](#authentication)).

- **Repository:** <https://github.com/kuzminklk/mell> (public, default branch `main`)
- **Clone URLs:** `https://github.com/kuzminklk/mell.git` (HTTPS) — `git@github.com:kuzminklk/mell.git` (SSH)
- **Vercel account:** `kuzminklk`, scope/team: `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`)
- **Project name:** `mell-lounge` (`prj_gXhWi4YXkOLy0xz0xtm6hLhSCaJV`)
- **App root:** the repository root (`./`). The repository is the standalone Next.js application; the parent monorepo path `web/mell` is **not** a Vercel root directory.
- **Framework / runtime:** Next.js preset, Node.js **24.x**.
- **Environment variables:** none required — no backend, analytics or third-party scripts.
- **Deployment path:** Git integration only — a push to `main` triggers a production build. **No deploy hook is configured.**
- **Production URL:** <https://mell-lounge.vercel.app> — confirmed canonical production domain.

## Launch status

**Launched 2026-12-10 (Europe/Minsk); v3 "Paper & Ink" released 2026-12-14.** The repository is pushed to `main`, imported into Vercel in team `kuzminklk-projects` and connected through the Git integration only: every push to `main` builds production, and no deploy hook was created. The current verified application deployment is the **v3 build** `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` (**READY**, target `production`, commit `f9db35b`, branch `main`), released 2026-12-14 and verified (see [Release verification](#release-verification)); the full QA report is [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). The v3 commit chain on `main` is `c7673ba` (design foundation) → `5ed1e06` (shell/home) → `367cc8d` (inner pages) → `63b0001` (tests) → `f9db35b` (docs); the previous HEAD was `1b215ab`. The v2 deployment `dpl_7ZnJEYtdRwpKgY842F64JTWyazz3` (commit `cac7e083`) and the v1 launch deployment `dpl_AXqZeNzh9EVLn32xArZWCWWvqmGy` (commit `ea56b0c5`) are kept as release history and remain available for rollback. The documentation follow-up commit `8de514d` (this runbook together with the QA report) then produced `dpl_AFPmQbDpxgLfhXBKNuWd4KtPpM6b` (**READY**, identical application code), which is the **latest docs-only production build at the time of this record** (later documentation commits rebuild the same application code); it was verified with 18/18 locale × route URLs `200`, `/` → `307 /ru`, unknown route `404` and print/OG assets `200`. The verified application deployment `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` (`f9db35b`) remains the application baseline for rollback and history.

| Item                | Status                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GitHub repository   | <https://github.com/kuzminklk/mell> (public, default branch `main`) — created                                            |
| Vercel project      | `mell-lounge`, team `kuzminklk-projects`, id `prj_gXhWi4YXkOLy0xz0xtm6hLhSCaJV` — created                                |
| Git integration     | connected; production branch `main`; every push to `main` builds production                                              |
| Verified deployment | **v3** `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` — `READY`, target `production`, commit `f9db35b` (`main`), released 2026-12-14 |
| Latest docs-only build | `dpl_AFPmQbDpxgLfhXBKNuWd4KtPpM6b` — `READY`, docs-only commit `8de514d`; identical v3 application code, verified (later docs-only commits rebuild the same code) |
| Previous deployment | v2 `dpl_7ZnJEYtdRwpKgY842F64JTWyazz3` — `READY`, commit `cac7e083`; kept for rollback                                    |
| Earlier deployment  | v1 `dpl_AXqZeNzh9EVLn32xArZWCWWvqmGy` — `READY`, commit `ea56b0c5`; kept for rollback                                    |
| Deploy hook         | none configured — Git integration is the only deployment path                                                            |
| Production URL      | **<https://mell-lounge.vercel.app>** — canonical production domain                                                       |

## Live deployment

| Item                  | Value                                                                                                                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Team / scope          | `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`)                                                                                                                                                           |
| Project               | `mell-lounge` — `prj_gXhWi4YXkOLy0xz0xtm6hLhSCaJV`                                                                                                                                                               |
| Framework preset      | **Next.js** (auto-detected), Next.js 16.4.6                                                                                                                                                                      |
| Root Directory        | `./` — the imported repository is the app                                                                                                                                                                        |
| Node.js Version       | **24.x**                                                                                                                                                                                                         |
| Environment Variables | **none**                                                                                                                                                                                                         |
| Production domain     | <https://mell-lounge.vercel.app>                                                                                                                                                                                 |
| Deployment aliases    | The public production URL above is canonical; Vercel's team/Git deployment aliases are SSO-protected and not canonical, and no custom domain is configured. Manage versions in Project → Domains.                |
| Verified deployment   | `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` — `READY`, target `production`, source Git, branch `main`, released 2026-12-14                                                                                                |
| Deployed commit       | `f9db35b` — "docs: record the paper & ink redesign" (v3 release); chain `c7673ba` → `5ed1e06` → `367cc8d` → `63b0001` → `f9db35b`                                                                                |
| Release history       | v3 `f9db35b` (application) + `8de514d` (docs-only, final, 2026-12-14) · v2 `cac7e083` (2026-12-10) · v1 `ea56b0c5` (2026-12-10); v2/v1 kept for rollback                                                         |
| Git integration       | connected to `kuzminklk/mell`, production branch `main`                                                                                                                                                          |
| Deployment path       | Git integration only: push to `main` → production build; **no deploy hook**                                                                                                                                      |
| Latest docs-only build | `dpl_AFPmQbDpxgLfhXBKNuWd4KtPpM6b` — `READY`, docs-only commit `8de514d`; serves the **identical v3 application code**; verified 18/18 routes `200`, `/` → `307 /ru`, unknown route `404`, print/OG assets `200`; later docs-only commits produce equivalent builds |

## Release verification

Measured against the verified application deployment `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` (`f9db35b`), production domain, Europe/Minsk. The latest docs-only production build at the time of this record is `dpl_AFPmQbDpxgLfhXBKNuWd4KtPpM6b` (commit `8de514d`); it serves the identical v3 application code, and any later documentation commit rebuilds that same code.

### v3 "Paper & Ink" release — `f9db35b` (current application build, 2026-12-14)

| Check                   | Result                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Root redirect           | `/` → `307 https://mell-lounge.vercel.app/ru`                                                                            |
| Locale × route URLs     | **18/18** return `200` (`ru`, `be`, `en` × `/`, `/play`, `/menu`, `/events`, `/gallery`, `/visit`)                       |
| Release tree checks     | `pnpm check` exit 0 — typecheck, lint (0 warnings), i18n parity (430 strings) and **109/109** Vitest tests               |
| Monochrome print assets | `python3 scripts/generate-print.py --check` OK — 24 originals × 2 variants = 48 files, largest 116 KiB (≤120 KiB budget) |
| Assets                  | `/og/{ru,be,en}.png` and the page image assets return `200`                                                              |
| v3 print markers        | monochrome paper/ink bands, cut-out prints, stamps/crop marks and the blob wordmark render in the deployed HTML          |
| Unknown route           | returns HTTP `404` (raw-HTML caveat: see [Troubleshooting](#troubleshooting))                                            |

The docs-only follow-up deployment `dpl_AFPmQbDpxgLfhXBKNuWd4KtPpM6b` (`8de514d`, `READY`) serves the same v3 application code and was verified with 18/18 locale × route URLs `200`, `/` → `307 /ru`, unknown route `404` and the print/OG assets `200`.

### v2 poster-sheet release — `cac7e083` (historical, 2026-12-10)

| Check                 | Result                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Root redirect         | `/` → `307 https://mell-lounge.vercel.app/ru`                                                                                               |
| Locale × route URLs   | **18/18** return `200` (`ru`, `be`, `en` × `/`, `/play`, `/menu`, `/events`, `/gallery`, `/visit`)                                          |
| Locales and titles    | correct `<html lang>` per locale and localized `<title>` on every page                                                                      |
| Poster markers        | the v2 poster devices render in the deployed HTML (blobby `MELL` wordmark, condensed poster headlines, paper/ink/red bands, duotone prints) |
| OG and duotone assets | `/og/{ru,be,en}.png` return `200`; the duotone print reprints referenced by the pages return `200`                                          |
| Unknown route         | returns HTTP `404` (raw-HTML caveat: see [Troubleshooting](#troubleshooting))                                                               |

### Initial v1 launch build — `ea56b0c5` (historical, still available for rollback)

| Check               | Result                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| Root redirect       | `/` → `307 https://mell-lounge.vercel.app/ru`                                                                  |
| Locale × route URLs | **18/18** return `200`                                                                                         |
| Document shell      | correct `<html lang>` per locale; exactly one `<h1>` per page                                                  |
| Metadata            | localized `<title>` and meta description; canonical and `hreflang` alternates on the production host           |
| Sitemap             | `sitemap.xml` lists 18 URLs with language alternates                                                           |
| robots.txt          | allows all crawling and references the sitemap                                                                 |
| Open Graph images   | `/og/{ru,be,en}.png` return `200`                                                                              |
| Security headers    | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` |
| Structured data     | `BarOrPub` JSON-LD correct (address, geo, phone, hours, Instagram)                                             |
| Unknown route       | returns HTTP `404` (raw-HTML caveat: see [Troubleshooting](#troubleshooting))                                  |

The v3 release was verified on production on 2026-12-14 (18/18 routes, assets, root redirect and 404), first on the application build `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` (`f9db35b`) and then on the docs-only build `dpl_AFPmQbDpxgLfhXBKNuWd4KtPpM6b` (`8de514d`, identical application code); later documentation-only pushes rebuild that same code. Full browser-level QA evidence — screenshots, keyboard/axe results, responsive matrix and the measured v2→v3 reduction numbers — is published in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).

## Prerequisites

| Requirement     | Value / note                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| GitHub CLI      | authenticated as `kuzminklk`; repository public, default branch `main`                                                          |
| Node.js         | 24.x (Next.js 16 requires Node ≥ 20.9; local and Vercel builds use Node 24)                                                     |
| pnpm            | 11.2.2 — pinned via `"packageManager": "pnpm@11.2.2"` in `package.json`                                                         |
| Vercel CLI      | run ephemeral with `pnpm dlx vercel@latest`; do **not** add it to `package.json`                                                |
| Vercel account  | `kuzminklk` with TOTP 2FA; team `kuzminklk-projects` shared with the sibling projects                                           |
| GitHub ↔ Vercel | the Vercel GitHub App is already authorised for `kuzminklk`; every other project deploys from a public `kuzminklk/*` repository |

The local directories `.next/`, `node_modules/`, `.vercel/` and `.cache/` are git-ignored and must never be committed.

## Authentication

### Token

- **Path:** `~/.config/digital-belarus/vercel-token` — outside the repository, directory mode `700`, file mode `600`. The path may be referenced in documentation; the value must never be printed, pasted, logged or committed.
- **Scope:** account `kuzminklk` with access to team `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`).
- **Sanity check:**

    ```bash
    VERCEL_TOKEN="$(cat ~/.config/digital-belarus/vercel-token)" pnpm dlx vercel@latest whoami
    # expected: kuzminklk
    VERCEL_TOKEN="$(cat ~/.config/digital-belarus/vercel-token)" \
      pnpm dlx vercel@latest list --scope kuzminklk-projects
    ```

- **Known limitation (shared credential):** Vercel treats CLI production deployments and token creation as sensitive actions and may answer `Challenge required` with a TOTP prompt for this session credential. Do not retry or try to bypass it — deploy through the Git integration (push to `main`); a project deploy hook is optional and not configured here. Read/manage CLI calls (`whoami`, `list`, `inspect`, `link`) work.
- **Durable token:** if the account owner rotates the credential, create a new token in the Vercel dashboard (<https://vercel.com/account/settings/tokens>) scoped to team `kuzminklk-projects`, no expiration, store it at the same path with mode `600`. Never commit it.

### Deploy hook (not configured)

No deploy hook is configured for this project: the Git integration is the deployment path. Git-integrated builds need no hook. If a project deploy hook is created for manual replays of `main`, store its URL outside the repository under `~/.config/digital-belarus/` (mode `600`, project-specific file name) and never commit it. Manage hooks in the dashboard: Project → Settings → Git → Deploy Hooks.

## First deploy (completed 2026-12-10 — kept as reference for fresh environments)

The production launch used Option A: the repository was pushed, imported into Vercel and connected through the Git integration, and every later push to `main` deploys production. The steps below are the reproducible procedure for a fresh environment.

### Option A — GitHub integration + push (recommended, token-free)

1. Ensure `main` is pushed:

    ```bash
    git remote add origin git@github.com:kuzminklk/mell.git
    git push -u origin main
    ```

2. In the Vercel dashboard: **Add New… → Project → Import Git Repository → `kuzminklk/mell` → Import**.
3. Use the settings in [Project settings](#project-settings): framework auto-detects as Next.js, root directory `./`, no environment variables.
4. **Deploy**. Every later push to `main` produces a production deployment; other branches produce preview deployments.

### Option B — CLI (blocked for production on the shared session token)

Only reference material: if a durable token is issued and the TOTP challenge no longer applies, the sequence is:

```bash
export VERCEL_TOKEN="$(cat ~/.config/digital-belarus/vercel-token)"
pnpm dlx vercel@latest whoami
pnpm dlx vercel@latest deploy --prod --yes --scope kuzminklk-projects --project mell-lounge --create-if-missing
pnpm dlx vercel@latest link --project mell-lounge --scope kuzminklk-projects --yes
pnpm dlx vercel@latest git connect --scope kuzminklk-projects
```

With the current shared credential this fails with `Challenge required` — use Option A instead.

## Project settings

| Setting               | Value                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------- |
| Team / scope          | `kuzminklk-projects`                                                                          |
| Project name          | `mell-lounge`                                                                                 |
| Framework preset      | **Next.js** (auto-detected)                                                                   |
| Root Directory        | **`./`** — the repository is the app; do not enter a monorepo path                            |
| Build Command         | `pnpm build` (auto-detected)                                                                  |
| Install Command       | `pnpm install` (auto-detected from `pnpm-lock.yaml` + `packageManager`)                       |
| Output Directory      | `.next` (Next.js default, leave empty)                                                        |
| Node.js Version       | **24.x** (Next.js 16 requires Node ≥ 20.9)                                                    |
| Production Branch     | `main`                                                                                        |
| Environment Variables | **none required** — no backend, no analytics, no third-party scripts                          |
| Git integration       | connected to `kuzminklk/mell`, production branch `main`                                       |
| Domains               | `mell-lounge.vercel.app` (canonical; a custom domain can be added later in Project → Domains) |

### Canonical host

`src/lib/site.ts` resolves the site URL from `NEXT_PUBLIC_SITE_URL` when set, otherwise from the Vercel build environment (`VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`), otherwise `https://mell-lounge.vercel.app`. Canonical links, `hreflang` and `og:url` therefore follow the production domain with no code change. To pin a domain explicitly, set `NEXT_PUBLIC_SITE_URL` in Project → Settings → Environment Variables and redeploy.

## Post-deploy verification

Repeat these checks on every release. Wait until the deployment is `READY`, then verify every route and locale:

```bash
# deployment state and URL
pnpm dlx vercel@latest list --scope kuzminklk-projects
pnpm dlx vercel@latest inspect <deployment-url>

# redirect: / -> /ru (302/307)
curl -sS -o /dev/null -w "/ -> %{http_code} %{redirect_url}\n" https://mell-lounge.vercel.app/

# every route x locale (18 URLs) must return 200
for locale in ru be en; do
  for route in "" "/play" "/menu" "/events" "/gallery" "/visit"; do
    curl -sS -o /dev/null -w "/$locale$route -> %{http_code}\n" \
      "https://mell-lounge.vercel.app/$locale$route"
  done
done

# locale shell, title, canonical and hreflang
curl -sS https://mell-lounge.vercel.app/ru | grep -oE '<html lang="[^"]+"'
curl -sS https://mell-lounge.vercel.app/ru | grep -oE '<title>[^<]+' | head -1
curl -sS https://mell-lounge.vercel.app/ru | grep -oE '<link rel="canonical"[^>]*>'
curl -sS https://mell-lounge.vercel.app/ru | grep -oE '<link rel="alternate"[^>]*hreflang[^>]*>' | head -5

# sitemap lists 18 URLs and robots points to it
curl -sS https://mell-lounge.vercel.app/sitemap.xml | grep -c '<loc>'
curl -sS https://mell-lounge.vercel.app/robots.txt
```

Also check the unknown-route 404 (`/ru/does-not-exist`), the localized not-found page and that no console errors appear in a browser pass. Results belong in the launch QA report: [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).

## Rollback

Rollback paths for this project are a Git revert on `main` (the Git integration rebuilds and promotes the reverted state) or promoting a previous immutable `READY` deployment in the dashboard/CLI. Rollbacks are instant — production is re-pointed to a previous immutable deployment — and no deploy hook is involved.

### Dashboard (fastest; no TOTP challenge)

Project → **Deployments** → open the last known-good `READY` production deployment → **⋯ → Promote to Production** (or **Instant Rollback** in the banner after a failed deploy).

### CLI

```bash
export VERCEL_TOKEN="$(cat ~/.config/digital-belarus/vercel-token)"
pnpm dlx vercel@latest list --scope kuzminklk-projects
pnpm dlx vercel@latest rollback <deployment-url-or-id> --scope kuzminklk-projects --yes
pnpm dlx vercel@latest rollback status --scope kuzminklk-projects
```

If the CLI answers `Challenge required`, use the dashboard path.

### Git-based revert

```bash
git revert <commit-sha>
git push origin main
```

The Git integration builds and promotes the reverted state as a new production deployment.

## Troubleshooting

| Symptom                                                                                                | Cause / fix                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Error: No framework detected`                                                                         | Set Framework Preset to **Next.js** in Project → Settings → Build & Development.                                                                                                                                                                                                                                                                                                                                                                                           |
| Install fails / lockfile mismatch                                                                      | Commit `pnpm-lock.yaml`; Vercel must use pnpm (detected from `"packageManager": "pnpm@11.2.2"`). Never commit `node_modules`.                                                                                                                                                                                                                                                                                                                                              |
| Build uses Node < 20.9                                                                                 | Project → Settings → General → Node.js Version → **24.x**, then redeploy.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `next-intl` plugin resolution error                                                                    | `src/i18n/request.ts` must exist and be committed — `next.config.ts` references it.                                                                                                                                                                                                                                                                                                                                                                                        |
| Push to `main` does not trigger a deployment                                                           | Check Git integration production branch is `main` and the commit is on `main` (Project → Settings → Git).                                                                                                                                                                                                                                                                                                                                                                  |
| Project created in the wrong scope                                                                     | Always pass `--scope kuzminklk-projects`; deleting and recreating the project in the right team is the clean fix.                                                                                                                                                                                                                                                                                                                                                          |
| `vercel` asks for login despite a token                                                                | Export `VERCEL_TOKEN` **and** pass `--scope kuzminklk-projects`, or check the token's team access.                                                                                                                                                                                                                                                                                                                                                                         |
| `vercel deploy --prod` → `Challenge required`                                                          | Expected for the shared session credential; deploy via Git integration instead. Do not bypass.                                                                                                                                                                                                                                                                                                                                                                             |
| CLI returns `401`/`403` where it worked before                                                         | Token revoked or rotated (owner signed out). Re-provision at the token path per [Authentication](#authentication).                                                                                                                                                                                                                                                                                                                                                         |
| Canonical URLs point at `localhost`                                                                    | `site.url` fell back to the hardcoded default because no Vercel env was present — verify the build ran on Vercel, not locally.                                                                                                                                                                                                                                                                                                                                             |
| Old content after a deploy                                                                             | Check the deployment's commit SHA; a failed build keeps the previous production deployment live. Re-deploy `main` after the fix.                                                                                                                                                                                                                                                                                                                                           |
| `.vercel` appears in `git status`                                                                      | It must stay out of git (covered by `.gitignore`). Remove with `git rm -r --cached .vercel` if it was ever staged.                                                                                                                                                                                                                                                                                                                                                         |
| Unknown route returns 404, but its raw HTML is Next's error shell (no `<html lang>`, no header/footer) | Known Next.js 16.4.6 limitation, not a routing or SEO defect: the HTTP status is `404`, the payload contains the localized not-found copy and, after hydration, the page is fully correct (`lang`, header/footer, noindex). A `src/app/[locale]/[...rest]` catch-all already routes unknown paths to `notFound()`; Next 16.4.6 still serves its error shell in the raw HTML. Follow-up is the Next 16.5 `global-not-found.js` upgrade; the QA report documents the caveat. |

## Security rules

- Never commit `VERCEL_TOKEN`, the Vercel CLI auth file, `.env*`, a deploy hook URL or the contents of `~/.config/digital-belarus/`. The credential paths themselves may be referenced in docs.
- The site needs no environment variables, stores no user data and sets no cookies; do not add secrets to the Vercel project "just in case".
- Revoke a leaked token immediately at <https://vercel.com/account/settings/tokens> and issue a new one; store it only at the documented path with mode `600`.
- Keep `main` deployable: every merge to `main` publishes to production. Use branches + preview deployments for risky changes, and run `pnpm check` + `pnpm build` locally before pushing.
- Deployment is not allowed to change content policy: no analytics snippets, no third-party scripts, no external font/request sources may be added "for the deploy".
