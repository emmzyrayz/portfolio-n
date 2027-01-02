import { readFile } from "node:fs/promises";
import { candidates, catalog, hostedProjects, type Selection } from "@/lib/github-projects";

type AuditRow = {
  id: number; name: string; visibility: string; updated: string;
  title: string | null; host: string | null; status: number | null; reason: string | null;
};

export type Choice = {
  id: number; name: string; title: string; language?: string; url?: string; live?: string;
  recent: boolean; updated: string; visible: boolean; private: boolean; reason?: string;
};

export async function loadChoices(selection: Selection) {
  if (process.env.NODE_ENV !== "development") return null;
  const result = await catalog();
  const audit: {repos: AuditRow[]} | null = await readFile(".portfolio-local/audit.json", "utf8")
    .then(text => JSON.parse(text)).catch(() => null);
  if (!result && !audit) return null;

  const cutoff = Date.now() - 30 * 86400000;
  const dates = (stamp: number) => ({
    updated: stamp ? new Date(stamp).toISOString().slice(0,10) : "Unknown",
    recent: stamp >= cutoff,
  });
  const repos: Choice[] = candidates(result?.rows ?? []).map(({id,name,project,updated,automatic}) => ({
    id, name, title: project.title, language: project.language, url: project.url, live: project.homepage,
    ...dates(updated), visible: selection.public[id] ?? automatic, private: false,
  }));
  for (const row of audit?.repos ?? []) {
    if (row.visibility !== "private" || row.reason === "Featured") continue;
    const live = row.status === 200 && row.host && row.title && !row.reason
      ? hostedProjects([{title: row.title, homepage: row.host}])[0]?.homepage : undefined;
    repos.push({
      id: row.id, name: row.name, title: row.title ?? row.name, private: true, live,
      ...dates(Date.parse(row.updated)), reason: live ? undefined : "No verified public deployment",
      visible: !!live && selection.hosted.some(site => site.homepage === live),
    });
  }
  repos.sort((a,b) => b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name));
  return {repos, publicRows: result?.rows, cached: result?.cached, unavailable: !result, hasAudit: !!audit};
}
