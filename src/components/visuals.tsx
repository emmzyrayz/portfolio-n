import Image from "next/image";
import type { Slug } from "@/data/portfolio";

function Library() {
  return <div className="library">
    <div className="library-screen">
      <div className="flex w-4/5 items-center justify-between"><b>◧ UniArchive</b><small>Home　 Courses</small></div>
      <strong>A study library for<br/>university students.</strong>
      <p>Find course materials and read offline.</p>
      <div className="query">⌕　Calculus I <span>Search</span></div>
      <div className="tabs"><span>▤　Notes</span><span>▣　Textbooks</span><span>◷　Past papers</span></div>
    </div>
    <div className="sheet">
      <small>▤　Calculus I.pdf</small><hr/>
      <strong>Calculus I</strong><b>3.2　Derivatives</b>
      <p>For the function f(x) = x²</p>
      <i>f′(x) = 2x</i>
      <svg viewBox="0 0 120 68"><path d="M5 55H115M17 66V3" fill="none" stroke="currentColor"/>
        <path d="M17 55Q80 54 105 5" fill="none" stroke="#245be6" strokeWidth="2"/>
        <circle cx="74" cy="38" r="3" fill="#245be6"/><text x="48" y="21" fontSize="10">y = x²</text>
      </svg>
      <small>Page 12 of 48</small>
    </div>
  </div>;
}

function Workspace() {
  return <div className="workspace">
    <div className="hub"><b>✳　Tech &amp; Sun</b><span>Workspace</span>
      <strong>Hub check-in</strong><p>Choose a workspace</p>
      <div>◉　Open desk</div><div>○　Meeting room</div>
      <em>Check in　↗</em>
    </div>
    <div className="pass"><small>✳　TAS HUB</small><b>✓</b><strong>Checked in</strong><span>Open desk</span></div>
  </div>;
}

function Endpoint() {
  return <div className="terminal">
    <header>● ● ●　　api / request</header>
    <b>GET</b> /api/records/1
    <hr/>
    <p>200 OK</p>
    <pre>{'{\n  "id": 1,\n  "name": "Sample record",\n  "active": true\n}'}</pre>
    <div>▱　Database connected</div>
  </div>;
}

export function Visual({ slug }: { slug: Slug }) {
  if (slug === "diuscadi") return <figure className="award">
    <Image src="/award.webp" alt="Nnamdi holding the DIUSCADI Merit Award at LASCADSS 7.0" width={850} height={1510} unoptimized/>
    <figcaption>DIUSCADI Merit Award　 /　 July 2026</figcaption>
  </figure>;
  return <figure className="demo" aria-label="Illustrative interface, synthetic data">
    <div aria-hidden="true">{slug === "uniarchive" ? <Library/> : slug === "tas-hub" ? <Workspace/> : <Endpoint/>}</div>
    <figcaption>Interface study</figcaption>
  </figure>;
}
