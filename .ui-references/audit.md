# Portfolio rebuild review

Pending owner selection and cleanup approval. No application changes.

## Baseline

The initial working tree was clean on `rebuild/portfolio`, tracking `origin/rebuild/portfolio` at `f1f49525af449ecec0a00d702f9993c5514f2654`. Its parent matches the local `origin/main` reference at `8f2bff81a25a711d051f84570c7f3b23a587dd34`. Only `CODEX_HANDOVER.md` was added between them. Origin points to [emmzyrayz/portfolio-n](https://github.com/emmzyrayz/portfolio-n).

This static audit covers the 171 tracked paths before design review. It uses Git inventory, route and dependency inspection, and the old roadmap. Dependencies are absent in this checkout. No app, migration, test, export or remote service was run. No secret values were needed. To inspect an old file without changing branches, use e.g. `git show 8f2bff81:src/app/page.tsx`. Keep both commits in history.

## Proposed disposition of all 171 existing paths

| Action after approval | Count | Paths and reason |
| --- | ---: | --- |
| Preserve | 3 | `CODEX_HANDOVER.md`, `AGENTS.md`, `.gitignore`. Keep protections for local credentials, exports and legacy files. |
| Leave developer tooling alone | 8 | `.claude/skills/neon/` and `skills-lock.json`. These sit outside the application and install no runtime dependencies. |
| Replace from scratch | 119 | All tracked `src/` paths. This covers 34 app files, 37 components, 37 library files, five content modules, two avatars, two DB modules, a hook and the proxy. Recreate only the public app and the few components it needs. |
| Retire database tooling | 21 | `drizzle/` (nine SQL migrations and ten metadata files), `drizzle.config.ts`, `neon.ts`. Preserve the old schema in Git. No SQL or rollback. |
| Retire Hub tooling | 3 | `packages/hub-sdk/` and `scripts/hub-export.mjs`. The portfolio needs neither a tenant SDK nor an export tool. |
| Retire starter assets | 5 | `public/{file,globe,next,vercel,window}.svg`. Add only approved project media and original identity assets. |
| Retire superseded guidance | 4 | `docs/PLAN.md`, `docs/HUB_HANDOVER_PLAYBOOK.md`, `docs/HUB_INTEGRATION_GUIDE.md`, `MIGRATION_PROGRESS.md`. The baseline preserves the operational guides. |
| Retire obsolete setup | 2 | `.env.example` and `pnpm-workspace.yaml`. No required secrets for V1. The YAML currently lists build permissions only. Reassess any needed pnpm settings for the new dependencies. |
| Regenerate or rewrite | 6 | `package.json`, `pnpm-lock.yaml`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `README.md`. Use one pnpm application. Avoid carrying forward old build flags or database scripts. |

Use explicit tracked paths in reviewable commits on this branch. Recheck status first and preserve unrelated work, ignored files and the new review material.

## Why start fresh

- The public layout reads metadata and navigation from the profile service. The homepage loads sections backed by database overrides, static fallbacks, a testimonial section and a mail form. A typed public content file and direct contact links cover the new brief.
- The old roadmap built a second product into the site. Login, dashboard, content editors, CV generation, PDF routes, tenant management, eight Hub routes, server actions and proxy checks can leave the rebuild together.
- `src/components/projects.tsx` gives database overrides priority. The fallback in `src/lib/github.ts` reads a single page of up to 100 repositories, requires a homepage and has no topic gate. The separate owner import in `src/lib/github-repos.ts` queries public and private records. Neither fits public opt-in discovery.

## External dependencies to leave untouched

| Existing integration | Rebuild boundary |
| --- | --- |
| Neon Postgres and Drizzle | No database access, data export, migration, account deletion or credential changes. |
| SMTP via Nodemailer, OTP and sessions | Replace public contact form with email and profile links. No mail sends. |
| Google GenAI and React PDF | Omit CV generation, PDF rendering and dashboard. Check inbound links to `/resume.pdf` before any eventual cutover. |
| Tenant Hub, SDK and consumers | Auth, configuration, mail, telemetry and ping under `/api/hub/v1/*` would disappear on a future switch. Check for live consumers before retiring the deployed version. No usage was inferred from code. |
| GitHub and Vercel | Preserve repos, topics, tokens, aliases, production and settings. No push or deployment. |

## Proposed sequence

1. After selection, lock the chosen references and tokens. Check the supported toolchain and read the installed Next.js guides before application work. Build a new Next.js, TypeScript and Tailwind single page with normal anchor navigation, a short introduction, direct project index, four manually curated projects, upstream contributions, other work, background, stack and contact. Verify public profile facts, PR states and destinations before publication.
2. Prototype only [UniArchive](https://uniarchive.com.ng) in motion. Keep DIUSCADI, TAS Hub and TechBridge static until motion approval. Use the selected brief below. No animation dependency unless the prototype establishes a need.
3. Add a cached server-only public GitHub index for `emmzyrayz`. Require the `portfolio` topic and useful public metadata. Paginate, validate links, honor exclusions and curated overrides, deduplicate by stable ID and keep a local fallback. Test these rules, stale data and rate limits with fixtures. Document tagging and removal. No mutation of repos.
4. Verify lint, types, tests and build locally. Check 360, 390, tablet, 1024 and 1440px layouts, keyboard navigation, focus, data saver, reduced motion, hidden tabs, failed media and API, and no JavaScript. Review the results locally. Publishing requires separate approval.

## Design review

[A · Illustration](options/a/brief.md) · [B · Profile](options/b/brief.md) · [C · Cinematic hybrid](options/c/brief.md)

Both files were inspected directly in the Figma browser editor after the connector hit its Starter quota. Frame dimensions and links come from the editor. Proposed colors, type, spacing and timing are design decisions. The previews are generated studies using owner-supplied portrait references and synthetic product screens. No design is locked.

### Owner-supplied images

| File | Placement |
| --- | --- |
| `20260725_140301.jpg` | A uses the smiling portrait and patterned shirt as an ink drawing reference. |
| `Gemini_Generated_Image_ozyo5rozyo5rozyo.png` | B uses the formal headshot. Use the actual supplied image for the site, with its original proportions and attribution mark intact. |
| `20260725_140305.jpg` | C uses the smiling portrait as a print illustration reference. This is also a candidate for a natural photo in About. |
| `20260725_140310.jpg` | Reserve the photo with the visible plaque for the DIUSCADI feature. Keep the real photo and plaque intact. Avoid inferring partnerships from the backdrop. |

The previews show the introduction and UniArchive only. They illustrate framing and can vary from the source photos. Use the original selected files for photographic placements. Honor the JPEG rotation before cropping, keep faces and the plaque visible at small widths, and strip private metadata from published derivatives. Raw downloads stay outside the repository.

### Manga accents for any direction

The owner requested subtle anime, manga, manhwa and cultivation fantasy influences. Use a recurring illustrated version of Nnamdi, with his cap and the dotted pattern of his blue shirt carrying across the drawings. Keep the artwork original and avoid series logos or character costumes.

- **About** — Place the [ink study](art/about.png) beside the Industrial Mathematics paragraph, about 260px wide on desktop and 160px on phones. Give it a light background and let the ink taper into the margin. This is an imagined scene inspired by `20260725_140310.jpg`.
- **Contact** — Set the [paper plane drawing](art/contact.png) beside the email invitation, around 88px on desktop and 64px on phones. It uses `20260725_140305.jpg` as its portrait reference. Keep the email link separate and easy to select.

Use each drawing once, with empty alt text where decorative. Keep them still, reserve their space and load them below the fold. No floating mascot, repeated portrait on each project or artwork covering links. Keep full-size studies here only. Prepare smaller web assets after approval.
