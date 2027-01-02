# Nnamdi Emmanuel Dike

A single-page portfolio built with Next.js App Router, strict TypeScript and Tailwind CSS v4. All four featured projects, images and contact links work with JavaScript disabled.

## Run locally

Use Node.js 24 or newer and pnpm 12.9.1. No credentials, database or environment file are needed.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local site](http://127.0.0.1:3000). Use a production build for browser and network checks.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:browser
```

The browser suite uses Playwright Chromium or installed Chrome, starts a temporary server at 127.0.0.1 on port 3218 and saves local screenshots in `.ui-references/review/`. It emulates device and connection signals in the browser.

## Choosing repositories

1. Run `pnpm dev` and visit [the local admin page](http://127.0.0.1:3000/admin). Keep the development server bound to loopback. Both admin routes return 404 in production.
2. Search by name and toggle individual repositories. **Select recent** adds eligible public and private projects updated or pushed to in the last 30 days. It keeps older selections and clears the search.
3. Choose **Save changes**, then check [More projects](http://127.0.0.1:3000/#projects). **Undo** discards unsaved changes.
4. Include [the selection file](src/data/repository-visibility.json) in your next portfolio commit and push. Saving only writes to the local checkout. It never changes GitHub topics or starts a deployment.

The file stores public show or hide decisions by numeric GitHub repository ID, so a rename keeps your choice. Removing a public entry restores topic-based selection. Public projects with a description and the `portfolio` topic appear automatically. Manual selection also permits projects without a description. Only active, nonempty repositories owned by `emmzyrayz` qualify. Forks, profile and portfolio repositories, featured entries and projects marked `wip` are excluded.

The local picker also reads the Git-ignored `.portfolio-local/audit.json`. This is a point-in-time inventory, matched by GitHub repository ID to verified Vercel production domains. Refresh the audit after changing project connections, visibility or domains. Without the inventory, the picker offers public repositories only. Private projects without verified public sites are disabled. The tracked `hosted` list stores only the approved public site title and Vercel URL. Private repository IDs, names, source URLs and descriptions stay out of that list.

During GitHub outages the local picker can use a cached public list for up to 24 hours. If no recent list is available, it leaves the selection file alone. Production checks eligibility independently and never reads that development cache.

## Editing the work

Run `pnpm resume` after editing the shared profile, experience, work or skills in `src/data/portfolio.ts`. It uses Playwright with installed Chromium or Chrome to create [the one-page résumé](public/resume.pdf) locally. It leaves the current PDF untouched if the new content exceeds one page. With Poppler installed, `pnpm resume --preview` also renders a PNG in `.ui-references/review/`. Include the regenerated PDF with future content changes.

- [Portfolio data](src/data/portfolio.ts) holds the featured projects, roles, contacts and manually reviewed contribution statuses. The interface studies use illustrative data.
- [Public project discovery](src/lib/github-projects.ts) reads the public GitHub repository list for `emmzyrayz` on the server. The page and fetch use 30-minute revalidation. Requests can trigger a refresh after that interval.
- When GitHub is unavailable, the page uses the `fallback` entries in the selection file. Saving in the local picker refreshes these display fields for explicitly selected public projects when a public catalog is available. A successful GitHub response always takes precedence, even if empty. Private projects continue to use only approved hosted links.

## Media and effects

The Inter variable font files in `public/fonts/inter/` come from Fontsource Inter 5.3.2 (Inter v21). The [font license](public/fonts/inter/OFL.txt) is included. [Local font rules](src/app/inter.css) cover upright and italic weights 100–900. Unicode ranges let browsers load just the subsets they use. The serif and monospace styles use system fonts.

The stippled portrait and About and Contact drawings use the owner's likeness. The DIUSCADI photo is an optimized copy of the supplied `20260725_140310.jpg`. The four generated backgrounds have separate mobile and desktop WebP files. Only web derivatives in `public/` are served.

The server renders static posters. The [client controller](src/components/effects.tsx) respects reduced motion, data saving, slow connections, low memory and low core counts. A visitor's manual choice persists under `portfolio.effects`. The footer restores automatic selection.

Full mode loads the [SVG scenes](src/components/sprites.tsx) when a project is visible. Only the most visible scene mounts. Leaving the showcase or hiding the tab removes its effects and stops playback.

No clips are configured. To add one, put an approved decorative loop in `public/projects/<slug>/` and set the corresponding entry in `videos`, for example `uniarchive: "/projects/uniarchive/scene.webm"`. Keep both posters. The active poster slowly scales in full mode while video is absent, blocked or unavailable. Lite mode never mounts a video.
