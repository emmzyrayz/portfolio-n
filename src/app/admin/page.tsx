import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import visibility from "@/data/repository-visibility.json";
import { isLocal } from "./local";
import { loadChoices } from "./catalog";
import { Picker } from "./picker";

export const metadata = { title: "Project visibility · Nnamdi Dike", robots: {index: false, follow: false} };

export default async function Admin() {
  if (!isLocal(await headers())) notFound();
  const choices = await loadChoices(visibility);

  return <main className="paper min-h-screen">
    <div className="mx-auto max-w-4xl px-5 py-8 sm:px-10 sm:py-14">
      <div className="flex items-center justify-between text-sm">
        <Link href="/#projects" prefetch={false} className="font-semibold">← Portfolio</Link>
        <span className="font-mono text-xs uppercase tracking-widest text-[#943716]">Local only</span>
      </div>
      <h1 className="mt-7 text-4xl font-extrabold tracking-tight sm:text-6xl">More projects<span>.</span></h1>
      <p className="mt-4 max-w-xl text-[#574d44]">Choose projects for your next portfolio push. Private projects show only the public site name and live link. Featured projects are managed separately.</p>
      {choices?.cached && <p className="mt-4 text-sm">GitHub is unavailable. Using the last local list from the past 24 hours.</p>}
      {choices?.unavailable && <p className="mt-4 text-sm">GitHub is unavailable. Only the local deployment list is shown.</p>}
      {choices && !choices.hasAudit && <p>Local deployment audit missing. Private projects are unavailable.</p>}
      {choices === null ? <p className="mt-10" role="alert">Repository list unavailable. Refresh to try again. Your selections are unchanged.</p>
        : <Picker repos={choices.repos}/>}
    </div>
  </main>;
}
