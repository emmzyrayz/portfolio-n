# Nnamdi Emmanuel Dike

A single-page portfolio built with Next.js App Router, strict TypeScript and Tailwind CSS v4. All four featured projects, images and contact links work with JavaScript disabled.

## Run locally

Use Node.js 24 or newer and pnpm 12.9.1. No credentials, database or environment file are needed.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost](http://localhost:3000). Use a production build for browser and network checks.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:browser
```

The browser suite uses Playwright Chromium or installed Chrome, starts a temporary server at 127.0.0.1 on port 3218 and saves local screenshots in `.ui-references/review/`. It emulates device and connection signals in the browser.

## Editing the work

- [Portfolio data](src/data/portfolio.ts) holds the featured projects, roles, contacts and manually reviewed contribution statuses. The interface studies use illustrative data.
- [Public project discovery](src/lib/github-projects.ts) reads the public GitHub repository list for `emmzyrayz` on the server. The page and fetch use 30-minute revalidation. Requests can trigger a refresh after that interval.
- To opt in a completed public project, give it a description and add the GitHub topic `portfolio`. Remove that topic or add `wip` to opt out. Only nonempty, active, original public repositories owned by the profile qualify. Profile, portfolio and featured entries are excluded. An HTTPS homepage is optional.
- Use numeric GitHub repository IDs in `overrides` to edit a title or description, or set `hide: true`. The separately curated `fallback` appears only when the API fails. Update that list too when retiring a demo. A successful empty response shows the repository link alone.

## Media and effects

The stippled portrait and About and Contact drawings use the owner's likeness. The DIUSCADI photo is an optimized copy of the supplied `20260725_140310.jpg`. The four generated backgrounds have separate mobile and desktop WebP files. Only web derivatives in `public/` are served.

The server renders static posters. The [client controller](src/components/effects.tsx) respects reduced motion, data saving, slow connections, low memory and low core counts. A visitor's manual choice persists under `portfolio.effects`. The footer restores automatic selection.

Full mode loads the [SVG scenes](src/components/sprites.tsx) when a project is visible. Only the most visible scene mounts. Leaving the showcase or hiding the tab removes its effects and stops playback.

No clips are configured. To add one, put an approved decorative loop in `public/projects/<slug>/` and set the corresponding entry in `videos`, for example `uniarchive: "/projects/uniarchive/scene.webm"`. Keep both posters. The active poster slowly scales in full mode while video is absent, blocked or unavailable. Lite mode never mounts a video.
