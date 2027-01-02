import Image from "next/image";
import { email, experience, github, profile, skills, videos, work } from "@/data/portfolio";
import { discover, hostedProjects } from "@/lib/github-projects";
import visibility from "@/data/repository-visibility.json";
import { Visual } from "@/components/visuals";
import { Effects } from "@/components/effects";

export const revalidate = 1800;

function Arrow({ down = false }: { down?: boolean }) {
  return <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={down ? "M10 2v16m-7-7 7 7 7-7" : "M3 17 17 3M4 3h13v13"}/>
  </svg>;
}

function Hero() {
  const [firstName, ...otherNames] = profile.name.split(" ");
  return <div className="paper" id="top">
    <header className="wrap flex items-center justify-between">
      <a className="mark" href="#top" aria-label="Nnamdi Dike home">ND</a>
      <nav className="nav flex items-center" aria-label="Main">
        <a href="#work">Work</a><a href="#about">About</a><a href="#experience">Résumé</a>
        <a href={github} className="github">GitHub <Arrow/></a><a href="#contact">Contact <Arrow/></a>
      </nav>
    </header>
    <div className="wrap intro">
      <div className="headline">
        <div className="meta flex flex-wrap items-center">
          <span>{profile.role}　/　{profile.location}</span>
          <span className="availability">Open to work</span>
        </div>
        <h1>{firstName}<br/>{otherNames.join(" ")}<span>.</span></h1>
        <p>I build web apps for students and communities.</p>
        <a href="#work" className="cta">View selected work <Arrow down/></a>
      </div>
      <div className="portrait">
        <Image src="/portrait.webp" width={1080} height={810} unoptimized loading="eager" fetchPriority="high" alt="Stippled portrait of Nnamdi Emmanuel Dike"/>
      </div>
    </div>
    <nav id="work" aria-label="Selected work" className="wrap index grid grid-cols-2 md:grid-cols-4">
      {work.map((project, i) => <a key={project.slug} href={"#" + project.slug}><span>0{i+1}</span>{project.title}</a>)}
    </nav>
  </div>;
}

async function Index() {
  const { projects, offline } = await discover(fetch, visibility.public, visibility.fallback);
  return <div className="wrap archive">
    <section id="about" className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
      <div><h2>About me<span>.</span></h2>
        <p>I’m Nnamdi, a full-stack developer and Industrial Mathematics student at UNIZIK in Awka, Nigeria. I work with TypeScript, React, Next.js, Tailwind CSS, Node.js, and MongoDB.</p>
        <p>I’m open to paid freelance work, internships, and full-stack roles.</p>
      </div>
      <Image src="/about.webp" alt="" width={270} height={180} unoptimized/>
    </section>
    <section id="experience">
      <h2>Experience<span>.</span></h2>
      <ol className="timeline">
        {experience.map(item => <li key={item.url}>
          <small>{item.date}</small>
          <div>
            <h3><a href={item.url}>
              {item.title}
              {item.url.includes("/pull/") ? <small>Merged <Arrow/></small> : <span aria-hidden="true"> ↑</span>}
            </a></h3>
            <p>{item.impact}</p>
          </div>
        </li>)}
      </ol>
    </section>
    <div className="credentials">
      <section id="skills">
        <h2>Technical skills<span>.</span></h2>
        <dl>
          {Object.entries(skills).map(([group, items]) => <div key={group}>
            <dt>{group}</dt><dd>{items.join(" · ")}</dd>
          </div>)}
        </dl>
      </section>
      <section id="education">
        <h2>Education &amp; recognition<span>.</span></h2>
        <div>
          <small>In progress</small>
          <h3>{profile.degree}</h3>
          <p>{profile.university}</p>
        </div>
        <div>
          <small>{profile.awardDate}</small>
          <h3>{profile.award}</h3>
          <p>Recognized for coordinating LASCADSS 7.0 and building the DIUSCADI website at no cost.</p>
        </div>
      </section>
    </div>
    <section id="projects">
      <h2>More projects<span>.</span></h2>
      {offline && <p>GitHub is temporarily unavailable. Showing saved projects.</p>}
      {[...projects, ...hostedProjects(visibility.hosted)].map(item => <div className="entry" key={item.url ?? item.homepage}>
        <div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div>
        <small>{item.language}</small>
        <div className="flex flex-wrap justify-end gap-x-4 text-sm font-semibold">
          {item.url && <a href={item.url} aria-label={item.title + " on GitHub"}>GitHub <Arrow/></a>}
          {item.homepage && <a href={item.homepage} aria-label={"Visit " + item.title}>Live <Arrow/></a>}
        </div>
      </div>)}
      <a className="more" href={github + "?tab=repositories"}>Browse repositories on GitHub <Arrow/></a>
    </section>
  </div>;
}

export default function Page() {
  return <>
    <a className="skip" href="#work">Skip to work</a>
    <main>
      <Hero/>
      {work.map(({slug,title,role,year,status,description,highlights,stack,url,...links},i) =>
        <section id={slug} key={slug} className="scene" data-scene={slug} data-video={videos[slug]} aria-labelledby={slug + "-title"}>
          <picture className="backdrop">
            <source media="(max-width: 767px)" srcSet={"/projects/"+slug+"/mobile.webp"}/>
            <Image src={"/projects/"+slug+"/poster.webp"} width={1600} height={900} unoptimized alt=""/>
          </picture>
          <div className="wrap stage">
            <div className="copy">
              <div className="number">
                {slug === "techbridge"
                  ? <Image className="wordmark" src="/logos/techbridge.png" alt="" unoptimized width={600} height={90}/>
                  : <Image src={slug === "diuscadi" ? "/logos/diuscadi.png" : `/logos/${slug}.svg`} alt="" unoptimized width={44} height={44}/>}
                <div>0{i+1} / 04<span>{year} · {status}</span></div>
              </div>
              <h2 id={slug+"-title"}>{title}</h2>
              <h3>{role}</h3>
              <p>{description}</p>
              <ul className="highlights">
                {highlights.map(line => <li key={line}>{line}</li>)}
              </ul>
              <ul className="stack" aria-label="Technology stack">
                {stack.map(tool => <li key={tool}>{tool}</li>)}
              </ul>
              <div className="flex flex-wrap gap-x-6">
                <a href={url}>Live Site <Arrow/></a>
                {"source" in links && <a href={links.source}>Source <Arrow/></a>}
              </div>
            </div>
            <div className="visual">
              <div className="tilt"><Visual slug={slug}/></div>
              <div className="slot" />
            </div>
          </div>
        </section>)}
      <div className="paper"><Index/></div>
    </main>
    <footer id="contact">
      <div className="wrap">
        <div className="flex items-center gap-4"><Image src="/contact.webp" width={88} height={88} alt="" unoptimized/><h2>Get in touch<span>.</span></h2></div>
        <a className="mail" href={"mailto:"+email}>{email} <Arrow/></a>
        <nav aria-label="Contact" className="flex flex-wrap gap-x-7">
          <a href={github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a>
          <a href="https://x.com/OKAYINTERRUPT">X</a>
          <a href="/resume.pdf" download>Download Resume (PDF)</a>
          <a href="#top">Back to top ↑</a>
        </nav>
        <Effects/>
      </div>
    </footer>
  </>;
}
