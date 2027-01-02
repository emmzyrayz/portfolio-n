export const github = "https://github.com/emmzyrayz";
export const email = "emmanueldike275@gmail.com";

export const profile = {
  name: "Nnamdi Emmanuel Dike",
  role: "Full-Stack Developer",
  location: "Awka, Nigeria",
  portfolio: "https://nnamdiemmanueldike.vercel.app",
  linkedin: "https://www.linkedin.com/in/nnamdiemmanueldike",
  summary: "Full-stack developer and Industrial Mathematics undergraduate at UNIZIK building TypeScript, React, Next.js, Node.js, and MongoDB applications focused on responsive UX, reliable APIs, and low-bandwidth delivery. Open to paid freelance work, internships, and full-stack roles.",
  degree: "B.Sc. Industrial Mathematics",
  university: "Nnamdi Azikiwe University (UNIZIK), Awka, Nigeria",
  award: "DIUSCADI Merit Award",
  awardDate: "25 July 2026",
};

export const work = [
  {
    slug: "uniarchive",
    title: "UniArchive",
    role: "Founder & Lead Developer",
    year: "2026 – Present",
    status: "Live",
    description:
      "Free academic archive and exam-prep library for Nigerian university students.",
    highlights: [
      "Engineered course search across past questions, lecture notes, and textbooks.",
      "Implemented PDF reading and offline-first caching for low-bandwidth connections.",
    ],
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    url: "https://uniarchive.com.ng",
  },
  {
    slug: "diuscadi",
    title: "DIUSCADI",
    role: "Webmaster & Lead Platform Developer",
    year: "2026 – Present",
    status: "Live",
    description:
      "Community portal for career seminars, announcements, and event workflows.",
    highlights: [
      "Built responsive event and update pages supporting LASCADSS 7.0 operations.",
      "Delivered accessible light and dark themes with consistent contrast tokens.",
    ],
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    url: "https://diuscadi.org.ng",
  },
  {
    slug: "tas-hub",
    title: "TAS Hub",
    role: "Frontend & Docs Contributor (Tech & Sun)",
    year: "2026",
    status: "Live",
    description:
      "Member check-in and editorial publishing hub for a solar-powered workspace.",
    highlights: [
      "Shipped member attendance flows and article preview states.",
      "Authored publishing and handover documentation for ongoing maintenance.",
    ],
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    url: "https://techandsun.vercel.app",
  },
  {
    slug: "techbridge",
    title: "TechBridge",
    role: "Full-Stack Intern, SIWES",
    year: "Sep – Oct 2026",
    status: "Completed",
    description:
      "Task-tracking dashboard and API for remote SIWES engineering interns.",
    highlights: [
      "Built an Express and MongoDB REST API backing intern task progress.",
      "Implemented indexed task lookup by challenge number for faster review.",
    ],
    stack: ["JavaScript", "Node.js", "Express", "MongoDB"],
    url: "https://techbridge-task-1-five.vercel.app",
    source: github + "/techbridge-task-1",
  },
] as const;

export type Slug = (typeof work)[number]["slug"];
// Add only approved files that exist under public/projects/<slug>/.
export const videos: Partial<Record<Slug, string>> = {};

export const experience = [
  {
    date: "Jan 2027",
    title: "TV Info · Open Source Contributor (PR #28)",
    impact:
      "Shipped keyboard-accessible pagination and a focus-regression test for the final page.",
    url: "https://github.com/25mohit/tv-info/pull/28",
  },
  {
    date: "Dec 2026",
    title: "Open Source Discovery Platform · Contributor (PR #339)",
    impact:
      "Added framework-based project filtering with tag and search-result test coverage.",
    url: "https://github.com/hannahro15/open-source-discovery-platform/pull/339",
  },
  {
    date: "Sep – Oct 2026",
    title: "TechBridge Services · SIWES Intern",
    impact:
      "Delivered a MongoDB-backed task API and dashboard for tracking intern coursework.",
    url: "#techbridge",
  },
  {
    date: "2026",
    title: "Tech & Sun Hub · Contributor",
    impact:
      "Implemented check-in and preview flows plus handover docs for smooth continuity.",
    url: "#tas-hub",
  },
  {
    date: "2026",
    title: "DIUSCADI · Webmaster & Lead Platform Developer",
    impact:
      "Architected the pro bono platform and supported LASCADSS 7.0 event workflows.",
    url: "#diuscadi",
  },
  {
    date: "2026",
    title: "UniArchive · Founder & Lead Developer",
    impact:
      "Built and scaled an offline-capable study archive for low-connectivity students.",
    url: "#uniarchive",
  },
];

export const skills = {
  Languages: ["TypeScript", "JavaScript"],
  Frontend: ["React", "Next.js", "Tailwind CSS"],
  "Backend & Data": ["Node.js", "Express", "REST APIs", "MongoDB"],
  "Tooling & Deployment": ["Git", "GitHub Actions", "Vitest", "Vercel"],
};
