"use client";

import { useState } from "react";
import type { Visibility } from "@/lib/github-projects";
import type { Choice } from "./catalog";

export function Picker({repos}: {repos: Choice[]}) {
  const [filter, setFilter] = useState("");
  const [saved, setSaved] = useState<Visibility>(() => Object.fromEntries(repos.map(r => [r.id, r.visible])));
  const [selected, setSelected] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const recent = repos.filter(r => r.recent && !r.reason);
  const shown = repos.filter(r => (r.name + " " + r.title).toLowerCase().includes(filter.trim().toLowerCase()));
  const changed = repos.filter(r => selected[r.id] !== saved[r.id]);

  function update(next: Visibility) {
    setNotice("");
    setSelected(next);
  }

  async function save() {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/admin/selection", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify(Object.fromEntries(changed.map(r => [r.id, selected[r.id]]))),
      });
      if (response.status !== 204) {
        setNotice(response.status === 409 ? "Repository list changed. Refresh before saving."
          : "Could not save. Check GitHub access and try again.");
        return;
      }
      setSaved(selected);
      setNotice("Saved locally. Push the selection file to publish.");
    } catch {
      setNotice("Connection lost. Refresh to check your selections.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="mt-9">
    <div className="flex flex-wrap items-center gap-3">
      <input type="search" aria-label="Find a repository" placeholder="Find a repository"
        value={filter} onChange={e => setFilter(e.target.value)}
        className="min-h-12 min-w-0 grow rounded-md border border-black/30 bg-white/60 px-4"/>
      <button disabled={busy || recent.every(r => selected[r.id])} className="rounded-md border border-black/40 px-4 font-semibold disabled:opacity-50"
        onClick={() => {
          setFilter("");
          update({...selected, ...Object.fromEntries(recent.map(r => [r.id, true]))});
        }}>Select recent ({recent.length})</button>
    </div>
    <p className="my-4 text-sm text-[#574d44]">Select recent adds eligible public and private projects updated in the last 30 days. It keeps your other choices.</p>
    <ul className="divide-y divide-black/15 border-y border-black/25">
      {shown.map(r => <li key={r.id} className="flex items-center justify-between gap-3 py-3">
        <div className="min-w-0">
          <strong className="wrap-anywhere text-lg">{r.title}</strong>
          <p className="text-sm text-[#574d44]">{r.private ? "Private" : "Public"} · {r.updated}{r.language && " · "+r.language}{r.recent && <strong className="text-[#993811]"> · Recent</strong>}</p>
          <div className="flex flex-wrap gap-x-4 text-sm">
            {r.url && <a href={r.url} target="_blank" rel="noreferrer">GitHub ↗</a>}
            {r.live && <a href={r.live} target="_blank" rel="noreferrer">
              <span className="sm:hidden">Live ↗</span>
              <span className="hidden sm:inline">{new URL(r.live).host} ↗</span>
            </a>}
            {r.reason && <span className="mt-1 text-[#943716]">{r.reason}</span>}
          </div>
        </div>
        <button role="switch" aria-label={"Show "+r.title} aria-checked={selected[r.id]} disabled={busy || !!r.reason}
          onClick={() => update({...selected, [r.id]: !selected[r.id]})}
          className="shrink-0 px-1 text-sm font-medium disabled:opacity-50">
          {selected[r.id] ? "Shown" : "Hidden"}
          <span className={"flex h-6 w-11 rounded-full p-1 "+(selected[r.id] ? "justify-end bg-[#216342]" : "bg-[#756f66]")}>
            <span className="size-4 rounded-full bg-white"/>
          </span>
        </button>
      </li>)}
    </ul>
    {!shown.length && <p className="py-8">No matching repositories.</p>}
    <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-black/30 bg-paper py-4">
      <div className="text-sm" role="status">
        <strong>{repos.filter(r => selected[r.id]).length} of {repos.filter(r => !r.reason).length} selected</strong>
        {changed.length > 0 && " · "+changed.length+" unsaved"}
        {notice && <p>{notice}</p>}
      </div>
      <div className="flex gap-4">
        <button disabled={!changed.length || busy} className="disabled:opacity-50" onClick={() => update(saved)}>Undo</button>
        <button disabled={!changed.length || busy} className="rounded-md bg-ink px-4 font-semibold text-white disabled:opacity-50"
          onClick={save}>{busy ? "Saving…" : "Save changes"}</button>
      </div>
    </div>
  </div>;
}
