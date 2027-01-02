import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import visibility from "@/data/repository-visibility.json";
import { publicFallback, type Selection } from "@/lib/github-projects";
import { loadChoices } from "../catalog";
import { isLocal } from "../local";

export async function POST(request: Request) {
  const { headers } = request;
  if (!isLocal(headers)) return new Response(null, {status: 404});
  if (headers.get("origin") !== "http://" + headers.get("host") ||
      headers.get("content-type") !== "application/json") {
    return new Response(null, {status: 403});
  }
  const changes = await request.json().catch(() => null);
  if (!changes || typeof changes !== "object" || Array.isArray(changes) ||
      !Object.keys(changes).length || Object.values(changes).some(v => typeof v !== "boolean")) {
    return new Response("Invalid selection.", {status: 400});
  }
  const choices = await loadChoices(visibility);
  if (!choices) return new Response("Repository list unavailable.", {status: 503});
  const allowed = new Map(choices.repos.filter(r => !r.reason).map(r => [String(r.id),r]));

  const file = join(process.cwd(), "src/data/repository-visibility.json");
  try {
    const next: Selection = JSON.parse(readFileSync(file, "utf8"));
    for (const [id, show] of Object.entries(changes)) {
      const repo = allowed.get(id);
      if (!repo) return new Response("Repository eligibility changed.", {status: 409});
      if (repo.private) {
        if (!repo.live) return new Response("Missing deployment.", {status: 409});
        next.hosted = next.hosted.filter(site => site.homepage !== repo.live);
        if (show) next.hosted.push({title: repo.title, homepage: repo.live});
      } else {
        next.public[repo.id] = show === true;
      }
    }
    if (choices.publicRows) next.fallback = publicFallback(choices.publicRows, next.public);
    writeFileSync(file + ".tmp", JSON.stringify(next, null, 2) + "\n", {flag: "wx"});
    renameSync(file + ".tmp", file);
  } catch {
    return new Response("Could not update the local selection file.", {status: 500});
  }
  revalidatePath("/");
  revalidatePath("/admin");
  return new Response(null, {status: 204});
}
