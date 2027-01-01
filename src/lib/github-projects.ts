type Project = { title: string; description: string; url: string; language?: string; homepage?: string };
type Override = Partial<Pick<Project, "title" | "description">> & { hide?: boolean };
const overrides: Record<number, Override> = {};
const exclude = new Set(["emmzyrayz", "portfolio", "portfolio-n", "main-portfolio", "techbridge-task-1",
  "uniarchive", "diuscadi", "tashub", "tas-hub"]);
const owner = "emmzyrayz";

function homepage(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value)) return;
  const link = new URL(value);
  if (link.protocol === "https:" && !link.username && !link.password) return link.href;
}

export function selectProjects(rows: unknown[], edits = overrides) {
  const selected = new Map<number, Project>();
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const { id, name, description, topics } = r;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || selected.has(id) ||
        typeof name !== "string" || !/^[a-z0-9_.-]+$/i.test(name) || exclude.has(name.toLowerCase()) ||
        (r.owner as {login?: string} | null)?.login !== owner ||
        r.private !== false || r.fork !== false || r.archived !== false || r.disabled !== false ||
        r.visibility !== "public" || typeof r.size !== "number" || r.size <= 0 ||
        typeof description !== "string" || !description.trim() ||
        !Array.isArray(topics) || !topics.includes("portfolio") || topics.includes("wip") ||
        edits[id]?.hide) continue;
    selected.set(id, {
      title: edits[id]?.title || name,
      description: (edits[id]?.description || description).trim().slice(0, 180),
      language: typeof r.language === "string" ? r.language : undefined,
      url: "https://github.com/" + owner + "/" + name,
      homepage: homepage(r.homepage),
    });
  }
  return [...selected.values()];
}

// Curated public demos, kept separate from discovery when the API is unavailable.
const fallback: Project[] = [
  {title: "Panda Academy", url: "https://github.com/emmzyrayz/pandaacademy", description: "An education platform demo."},
  {title: "OkeyMart", url: "https://github.com/emmzyrayz/OkeyMart", description: "A storefront with simulated checkout."},
  {title: "PanFlix", url: "https://github.com/emmzyrayz/panflix", description: "A catalog for discovering films and trailers."},
];

export async function discover(request = fetch) {
  const rows: unknown[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const response = await request(
        "https://api.github.com/users/" + owner + "/repos?type=owner&sort=full_name&per_page=100&page=" + page,
        { next: { revalidate: 1800 }, headers: { Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(5000) }
      );
      if (!response.ok) throw new Error("GitHub " + response.status);
      const batch: unknown = await response.json();
      if (!Array.isArray(batch)) throw new Error("Invalid repository list");
      rows.push(...batch);
      if (batch.length < 100) break;
    }
    return { projects: selectProjects(rows), offline: false };
  } catch {
    return { projects: fallback, offline: true };
  }
}
