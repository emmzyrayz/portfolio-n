# Codex handover — Portfolio N rebuild

**Target repository:** [emmzyrayz/portfolio-n](https://github.com/emmzyrayz/portfolio-n)  
**Saved baseline:** `main` at `8f2bff81a25a711d051f84570c7f3b23a587dd34`  
**Existing Vercel production alias:** [nnamdiemmanueldike.vercel.app](https://nnamdiemmanueldike.vercel.app)  
**Old portfolio (different repo):** [nnamdidike.vercel.app](https://nnamdidike.vercel.app), [Main-Portfolio](https://github.com/emmzyrayz/Main-Portfolio)  
**Date:** 2027-01-01

## Product vision

Build a professional, cinematic full-stack developer portfolio for Nnamdi Emmanuel Dike. Use the supplied Figma designs as visual references and combine a concise, instantly readable introduction with a sequence of immersive, full-viewport featured-project sections. Each project should feel like its own world: a relevant motion/video background, beautiful layered perspective, fading transitions and clear information about the actual project. The user wants a site that can keep its project list current via GitHub, deployed through the existing GitHub-to-Vercel integration.

**Keep it simple.** The previous attempt was abandoned because the implementation became overcomplicated. This is a portfolio, not a SaaS platform. The core experience should be fully usable without accounts, database, AI services, a CMS, email delivery, a custom admin, or complex shared packages. Add those only if the owner gives a specific requirement later.

## 1. Protect the existing work

- Work on the dedicated `rebuild/portfolio` branch; this handover was prepared there. Preserve `main`, commit history, current production Vercel project, aliases and any existing databases/services. Check local Git status/remotes before editing. Do not force-push, delete a branch/repo, erase uncommitted files, change production config or promote a deployment without permission.
- A fresh implementation on this branch is fine: replace obsolete application files in ordinary reviewable commits, with the owner's approval after audit. Don't use a destructive blanket deletion command, and preserve this handover during the rebuild. Keep a path to recover older code from the baseline commit.
- Current repository is a Next.js project (declared Next 16.4.2, React 19.3.0, TypeScript, Tailwind 4, pnpm 12.9.1) with `src/app`, `src/components`, `src/content`, `src/assets`, `src/db`, `src/hooks`, `src/lib`, `src/proxy.ts`, Drizzle/Neon, Nodemailer, Google GenAI, React PDF and a workspace `packages/hub-sdk`. Existing docs: `docs/PLAN.md`, `docs/HUB_HANDOVER_PLAYBOOK.md`, `docs/HUB_INTEGRATION_GUIDE.md`, `MIGRATION_PROGRESS.md`. Audit whether any feature is still required; do not migrate databases or preserve auth infrastructure merely because it exists. Respect `AGENTS.md` and the installed Next.js docs; use a supported Node version and a clean single-app dependency graph, retaining one package manager.
- No credentials or private data should be carried into the new implementation. Never read/log/copy production env values merely to inspect the code. Report old external integrations separately; don't delete external services even if their code is no longer used.

## 2. Figma source-of-truth and visual selection

The owner supplied both:
- **UI 1:** [Illustration Based Portfolio Website Template (Community copy)](https://www.figma.com/design/q42Knix9sgJFsDWcvHhXrJ/Illustration-Based-Portfolio-Website-Template--Community---Copy-?m=auto&t=LX6I37OwTjf7ogGl-6). File key `q42Knix9sgJFsDWcvHhXrJ`; Figma MCP verified the top-level Mockup page `412:655`, and Components page `43:401`. Specific frames and artwork have not been visually inspected yet.
- **UI 2:** [Personal Portfolio Website Template | Mobile & Desktop (Community)](https://www.figma.com/design/gb4eGfZ9nq5nIOmWkiN36Y/Personal-Portfolio-Website-Template-%7C-Mobile---Desktop--Community-?m=auto&t=LX6I37OwTjf7ogGl-6). File key `gb4eGfZ9nq5nIOmWkiN36Y`. Detailed inspection was blocked by Figma MCP Starter call limits; don't invent visual details.

Open and inspect the actual desktop/mobile frames via the Figma connection or ask the owner to export high-resolution PNGs of the chosen frames if MCP access is limited. Use frame-specific URLs/IDs; don't guess. Check original Community license/creator attribution and individual illustration, font and image rights before incorporating or redistributing anything. Use original code, and replace unlicensed assets with authorized originals. Glint from Main-Portfolio was a learning clone and is not the basis of the new implementation. See [prior handover and provenance](https://github.com/emmzyrayz/Main-Portfolio/blob/main/CLAUDE_HANDOVER.md). Don't import its JS/CSS or port its layout.

Follow the owner's `.ui-references/` workflow if available:
1. Audit both Figma directions and current roadmap; optionally research a few cinematic developer portfolio patterns to inform transitions, not to copy them.
2. Show UI 1, UI 2, and a distinct cinematic hybrid (recommended default: use the illustration-led hero as inspiration, the responsive desktop/mobile layout as the structural reference, and a separate immersive project sequence). Only recommend a final hybrid after actually viewing the frames. Store `preview.png` and `brief.md` for each in `.ui-references/options/`, with exact links, source frame IDs, tokens, motion storyboard and license notes. The previews must include real portfolio content, not just palette swaps.
3. Owner selects one direction or a combination. Record `status: locked`, active references and design tokens in `.ui-references/manifest.json` and `.ui-references/active/`. Stop before production UI code until the owner chooses. If they explicitly approve a direction, implement against the locked references rather than generic AI defaults.
4. Review desktop, tablet and mobile as each page renders; compare with active reference. Use actual component assets and typography; never simply use a Figma screenshot as page UI.

## 3. Minimal information architecture

A single accessible homepage with case-study routes if genuinely helpful:
- Hero: name, concise headline, location, one-line value proposition, primary CTA View selected work, secondary GitHub/Contact. Illustrations only if licensed and relevant.
- Featured work: full-screen cinematic sections for the four selected production projects; stable anchor links (e.g., `#uniarchive`). Include role, what it solves, 2–3 technical highlights, live link and optional details.
- Open-source contributions: actual upstream PR links/status, honest descriptions. Keep accepted and pending visibly distinct.
- More projects: automatically populated public project index with concise cards, optional filtering or a simple view-all list. A quick list/index lets a recruiter jump directly to a project without scrolling through motion.
- About/stack/contact: concise, factual content. No fake client stats, testimonial wall, awards, contact forms without service or unverified credentials. Public email link and GitHub/LinkedIn/X are enough for V1.

### Owner content (verified public profile)

Source of truth: [GitHub profile README](https://github.com/emmzyrayz/emmzyrayz/blob/main/README.md). Re-check it before publishing.

- Nnamdi Emmanuel Dike (@emmzyrayz), Full-Stack Developer & Industrial Mathematics student at UNIZIK, Awka, Nigeria. Next.js, React, TypeScript, Tailwind, Node.js, MongoDB, REST APIs, Git/GitHub Actions and tests. Open to paid freelance projects, internships and junior full-stack roles.
- **UniArchive — Founder & Lead Developer** ([live](https://uniarchive.com.ng)): searchable study materials for Nigerian students, PDF reading and offline study. Suggested ambient visual: original/captured synthetic course search and reader interaction, layered document cards, not real student records.
- **DIUSCADI — Webmaster & Lead Platform Developer** ([live](https://diuscadi.org.ng)): accessible community/event website. Visual: authorized event photos or abstract community/event interface, light/dark transitions and semantic colors; don't imply attendance statistics.
- **Tech & Sun / TAS Hub — Contributor** ([live](https://techandsun.com)): preview features, attendance/check-in, hub/blog and handover documentation. Visual: synthetic interface of attendance/blog workflow or approved public shots only.
- **TechBridge internship project — Completed SIWES project** ([repo](https://github.com/emmzyrayz/techbridge-task-1)): practical API/database development. Verify live URL before claiming one. Visual: public repo or synthetic workflow, not confidential internship data.
- **Open Source Discovery Platform PR #339** ([merged](https://github.com/hannahro15/open-source-discovery-platform/pull/339)): language/framework tags and searchable frameworks, component/search tests.
- **TV Info PR #28** ([PR](https://github.com/25mohit/tv-info/pull/28)): accessible catalog Load more, observer fallback, duplicate-request protection, focus management; review changes addressed, 55 local tests passed, status pending re-review as of Jan 1. Check state before publishing; don't claim merge until verified.
- Secondary demos: [Panda Academy](https://github.com/emmzyrayz/pandaacademy), [OkeyMart](https://github.com/emmzyrayz/OkeyMart) (simulated checkout), [PanFlix](https://github.com/emmzyrayz/panflix) (catalog/discovery and trailers, not full movie streaming).
- Contact: [GitHub](https://github.com/emmzyrayz), [LinkedIn](https://www.linkedin.com/in/nnamdiemmanueldike), [X](https://x.com/OKAYINTERRUPT), public email `emmanueldike275@gmail.com`. No private project source, private links/contact data or unsupported metrics.

## 4. Cinematic project-section design

The motion is part of the experience, not an obstacle to seeing the work. Start with **one excellent prototype of UniArchive** using real or synthetic content; test it at mobile/desktop and with motion disabled. Scale only after the approach is right.

### Scene anatomy
Each section should use normal semantic HTML and progressive enhancement:
- `<section id="project-slug">` with min-height `100svh` or an accessible natural height for content; optional sticky/pinned background on large screens. Never truncate content at 100vh or force scrolling to be captured.
- Background poster, optional short scene-specific silent video/animated background, dark or light scrim that maintains text contrast. Foreground layered product imagery/device mockup; subtle CSS `perspective`, `translateZ`, scales and shadows provide depth. Anchor text, CTAs and links remain real DOM and usable at all times.
- Enter: background fade in, foreground translate/scale and copy opacity reveal at modest offsets, hold while visible, then gently crossfade into the next section. If scroll-linked parallax is used, constrain distance and use transforms/opacity. Avoid nausea, long delay on text, or an animation before a user can navigate. Optional small scene progress indicator / jump links.
- Prefer browser-native CSS, IntersectionObserver, and at most one motion library if needed. Start with 2.5D layering before WebGL/Three.js; no physics engine, complicated camera rigs or every scene running simultaneously. Isolate a small client motion component; data and visible content should be server-rendered.
- Only the active scene can animate/play video. Pause offscreen and when tab is hidden; lazy-load the next scene, unload unused media if needed. Default background video muted, `playsInline`, short looping, user-visible pause/disable control; do not autoplay audio. No required music. Use static poster if autoplay or network fails.
- `prefers-reduced-motion`: no transform/parallax/cinematic capture, no automatic video, immediate readable content. Also provide a persistent "Pause motion" choice; support keyboard, touch, screen readers; no hover-only controls; no focus stealing. Respect data saver / mobile low bandwidth with still images and optional play. Scroll works normally with keyboard and browser history; content accessible if JS unavailable.

### Media plan
Create one original or authorized short clip/poster per featured project (e.g., 6–12s loop). Use real public app screenshots/screen recordings, authorized assets or original animated mockups; redact any personally identifying/admin data and label synthetic demonstrations. Never download or reuse movie/TV footage, soundtrack, logos, external stock clips or Community assets without appropriate rights. Use posters and optimized WebM/MP4, responsive sizes, sensible compression, captions/transcripts for informational videos, and alt text for meaningful images. Store only reasonably-sized assets in the repo; large media can be hosted via an approved storage solution if needed. Avoid expensive asset services or upgrades without approval. Suggested initial asset layout: `public/projects/<slug>/{poster.webp,scene.webm,scene.mp4}`, plus descriptive manifest/provenance; don't include missing paths.

## 5. GitHub and Vercel: keep projects updated automatically

**Two separate update paths:** Git connection controls code deployments; it does not automatically list projects created in other repositories. Build a small, server-side discovery layer for that.

### Recommend opt-in public repo discovery
- Use a static typed project manifest for the four production projects and contributor case studies (including projects with private source). Owner controls roles, screenshots, narrative, scene/media, display order and URLs via a simple data file. Never automatically expose private repositories, source, secrets or unfinished work.
- Fetch only public repositories owned by `emmzyrayz` through the GitHub public REST API; paginate, exclude forks, archived/disabled repos, profile and portfolio repos, empty/unfinished items, and require a public topic such as **`portfolio`** to opt in. Repositories with the topic should appear in the additional-projects index without a portfolio code change. Existing pinned projects are not an automatic license to expose all old work. Do not set topics without the owner's approval.
- A new tagged public repo gets a title, safe description, primary language/topics, repo URL and verified homepage if present. It receives a generic still/poster until the owner adds a custom approved scene. Don't auto-generate unsupported claims from Git commit messages. Allow curated overrides keyed by stable repo identifier, and explicit opt-out / hide. Featured scenes are deliberately selected and remain under manual control because each needs high-quality approved media.
- Use server-side fetch/cache and a reasonable revalidation window (e.g. 30–60 minutes; confirm on installed Next.js/Vercel). No client PAT, no per-visitor GitHub polling. An optional least-privilege server-only token may increase quota only if genuinely needed. No calls to private GitHub APIs or Vercel APIs from the browser. Handle GitHub errors/rate limits with known fallback data and gracefully show stale content; don't blank the homepage. Validate URL schemes, sanitize descriptions and avoid rendering repository Markdown/HTML unsafely. Keep per-repo metadata small. Avoid reliance on untrusted external README instructions.
- Vercel is already linked to `portfolio-n` (production alias `nnamdiemmanueldike.vercel.app`). Normal commits to the chosen production branch trigger deployments; a rebuild branch can produce a preview. For V1 use caching/revalidation rather than extra paid jobs or database. If the owner wants instant updates later, consider a signed GitHub webhook with idempotency/HMAC + on-demand revalidation; do **not** implement unless needed and approved. Test the scheduled-refresh behavior without altering the user's live repos by using synthetic API fixtures.
- Document the exact owner routine: "Create/update a public repository → add topic `portfolio` → supply meaningful description, optional live homepage → portfolio lists it at next refresh. To promote it to cinematic featured section, edit manifest with narrative, role and authorized media." Remove the topic to hide from automated index. Test fork/archived/private exclusions, error/rate-limit fallback, pagination, duplicate IDs and curated-overrides precedence.

### Proposed architecture (lean V1)
```text
src/app/page.tsx               # Server-rendered profile + featured + index
src/app/layout.tsx             # Metadata and global theme
src/components/sections/      # Hero, FeaturedProjectScene, ProjectIndex, Contact
src/components/motion/        # Single small client motion controller
src/data/portfolio.ts         # Curated public content, featured overrides, fallback
src/lib/github-projects.ts    # Read-only cached server fetch + validation/merge
public/projects/              # Approved posters and optimized optional clips
.ui-references/               # Locked screenshots/design/motion notes
```
No database, auth, server actions, custom CMS or admin dashboard needed. Keep a tiny typed data layer and one animation approach; keep configuration comprehensible.

## 6. Roadmap and QA gates

**Phase A, audit/design**: inspect current repo and Figma, capture baseline, identify what can be removed, present previews + motion storyboard + lean roadmap. Wait for approval of layout and feature scope.

**Phase B, foundation**: clean branch rebuild shell with tested metadata/nav/responsive hierarchy and curated content. No live production changes yet.

**Phase C, motion prototype**: implement one full-screen scene; verify smooth scroll, content remains readable and accessible, responsive poster fallback, playback controls, reduced motion, JS/no-video fallback, and load performance. Owner approves motion before scaling to all projects.

**Phase D, dynamic projects**: implement public GitHub fetch/merge/cache, fixtures, tests, opt-in documentation, and additional cards. Add verified featured media incrementally.

**Phase E, verify and release**: run lint, typecheck, tests and build. Verify using 360/390px mobile, tablet, 1024px/1440px desktop, keyboard-only, reduced motion, data-saver simulation, no video/network and failed GitHub API. Ensure no unexpected scroll lock/focus loss, no horizontal overflow, no inaccessible CTA, no long tasks from inactive video/animations, and no leaked tokens or private repos. Measure actual performance before claiming improvements; prioritize meaningful LCP and minimal layout shifts. Review short recordings/screenshots with owner. Deploy preview on existing linked Vercel project, validate public visitor view, verify hostname metadata and link behavior. Do not merge into main, promote, or repoint short/long aliases until owner approves. Once final site is live and approved, update profile and public contact links consistently.

## 7. Start prompt for Codex

Read `CODEX_HANDOVER.md` and repository instructions. Work on `rebuild/portfolio`, not `main`. Inspect the existing abandoned implementation and both Figma references; propose the simplest clean rebuild, including original visual design options and a one-project motion storyboard. Use the owner's visual reference selection workflow. Stop for design approval before production UI. Keep all existing Git history and deployments intact. Then implement the approved plan in phases, starting with a working static portfolio and one cinematic project, followed by GitHub opt-in discovery. Test locally, report specific commands and outcomes, do not push to main, publish or perform irreversible actions without the owner's approval.
