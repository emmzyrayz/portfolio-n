import { mkdir, readFile, writeFile } from "node:fs/promises";

type Project = { title: string; description: string; url?: string; language?: string; homepage?: string };
type Override = Partial<Pick<Project, "title" | "description">> & { hide?: boolean; homepage?: string | null };
export type Visibility = Record<number, boolean>;
type SavedProject = Project & {id: number};
export type Selection = {
  public: Visibility;
  hosted: {title: string; homepage: string}[];
  fallback?: SavedProject[];
};
export type Repository = { id: number; name: string; updated: number; automatic: boolean; project: Project };

const owner = "emmzyrayz";
const exclude = new Set(["emmzyrayz", "portfolio", "portfolio-n", "main-portfolio", "techbridge-task-1",
  "uniarchive", "diuscadi", "tashub", "tas-hub"]);
const demos = [
  {id: 829501486, name: "pandaacademy", title: "Panda Academy", description: "Short, practical courses.", homepage: "https://pandaacademy.vercel.app"},
  {id: 865558786, name: "OkeyMart", title: "OkeyMart", description: "A storefront with simulated checkout.", homepage: "https://okeymart.vercel.app"},
  {id: 640056588, name: "panflix", title: "PanFlix", description: "A catalog for discovering films and trailers.", homepage: "https://panflix-lyart.vercel.app"},
];
const overrides: Record<number, Override> = {
  ...Object.fromEntries(demos.map(demo => [demo.id, demo])),
  1110862994: {title: "NeonSwitch", homepage: "https://neonswitch.vercel.app"},
  1377937626: {title: "VectorPoint Technologies", homepage: "https://vectorpointtech.vercel.app"},
  827882930: {title: "OvenJoy", homepage: "https://ovenjoybakery-656d8.web.app"},
  // These older domains returned 404 during the link audit.
  851231242: {homepage: null},
  668080953: {homepage: null},
  858414451: {homepage: null},
};
const repoUrl = (name: string) => "https://github.com/" + owner + "/" + name;

function homepage(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value)) return;
  const link = new URL(value);
  if (link.protocol === "https:" && !link.username && !link.password) return link.href;
}

// The admin and public page share the same eligibility checks.
export function candidates(rows: unknown[], edits = overrides) {
  const eligible = new Map<number, Repository>();
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const { id, name, topics } = r;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0 || eligible.has(id) ||
        typeof name !== "string" || !/^[a-z0-9_.-]+$/i.test(name) || exclude.has(name.toLowerCase()) ||
        (r.owner as {login?: string} | null)?.login !== owner ||
        r.private !== false || r.fork !== false || r.archived !== false || r.disabled !== false ||
        r.visibility !== "public" || typeof r.size !== "number" || r.size <= 0 ||
        !Array.isArray(topics) || topics.includes("wip") || edits[id]?.hide) continue;

    const description = typeof r.description === "string" ? r.description.trim() : "";
    eligible.set(id, {
      id, name,
      updated: Math.max(...[r.updated_at, r.pushed_at].map(date => typeof date === "string" ? Date.parse(date) || 0 : 0)),
      automatic: !!description && topics.includes("portfolio"),
      project: {
        title: edits[id]?.title || name,
        description: (edits[id]?.description || description).trim().slice(0, 180),
        language: typeof r.language === "string" ? r.language : undefined,
        url: repoUrl(name),
        homepage: homepage(edits[id]?.homepage === undefined ? r.homepage : edits[id].homepage),
      },
    });
  }
  return [...eligible.values()].sort((a,b) => b.updated - a.updated || a.name.localeCompare(b.name));
}

export function selectProjects(rows: unknown[], edits = overrides, visibility: Visibility = {}) {
  return candidates(rows, edits).filter(repo => visibility[repo.id] ?? repo.automatic).map(repo => repo.project);
}

// Persist only display fields for explicitly selected, eligible public projects.
export function publicFallback(rows: unknown[], visibility: Visibility): SavedProject[] {
  return candidates(rows).filter(repo => visibility[repo.id] === true)
    .map(({id, project}) => ({id, ...project}));
}

async function repositoryRows(request: typeof fetch) {
  const rows: unknown[] = [];
  for (let page = 1; page <= 20; page++) {
    const response = await request(
      "https://api.github.com/users/" + owner + "/repos?type=owner&sort=full_name&per_page=100&page=" + page,
      { next: {revalidate: 1800},
        headers: { Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(5000) }
    );
    if (!response.ok) throw new Error("GitHub " + response.status);
    const batch: unknown = await response.json();
    if (!Array.isArray(batch)) throw new Error("Invalid repository list");
    rows.push(...batch);
    if (batch.length < 100) return rows;
  }
  throw new Error("Incomplete repository list");
}

// A short-lived local copy keeps the editor usable through anonymous API rate limits.
const cacheFile = ".next/cache/portfolio-public.json";

export async function catalog(request = fetch) {
  try {
    const rows = await repositoryRows(request);
    if (process.env.NODE_ENV === "development") {
      const publicRows = rows.filter(row => {
        const repo = row as Record<string, unknown>;
        return repo?.private === false && repo.visibility === "public";
      });
      const snapshot = JSON.stringify({saved: Date.now(), rows: publicRows});
      await mkdir(".next/cache", {recursive:true}).then(() => writeFile(cacheFile, snapshot)).catch(() => {});
    }
    return {rows, cached: false};
  } catch {
    if (process.env.NODE_ENV === "development") {
      const snapshot = await readFile(cacheFile,"utf8").then(text => JSON.parse(text)).catch(() => null);
      if (Array.isArray(snapshot?.rows) && Date.now() - snapshot.saved < 86400000) {
        return {rows: snapshot.rows as unknown[], cached: true};
      }
    }
    return null;
  }
}

export async function discover(request = fetch, visibility: Visibility = {}, fallback?: SavedProject[]) {
  const result = await catalog(request);
  if (!result) {
    if (fallback) {
      const projects = fallback.filter(item => visibility[item.id] === true);
      return {projects, offline: true};
    }
    const projects: Project[] = demos.filter(demo => visibility[demo.id] !== false)
      .map(({title, description, name, homepage}) => ({title, description, homepage, url: repoUrl(name)}));
    return {projects, offline: true};
  }
  return {projects: selectProjects(result.rows, overrides, visibility), offline: false};
}

// Project only the two fields explicitly approved for public display.
export function hostedProjects(entries: Selection["hosted"]): Project[] {
  return entries.flatMap(({title, homepage: address}) => {
    const live = homepage(address);
    if (!live || !title.trim()) return [];
    const url = new URL(live);
    if (!url.hostname.endsWith(".vercel.app") || live !== url.origin + "/") return [];
    return [{title, homepage: url.origin, description: ""}];
  });
}
