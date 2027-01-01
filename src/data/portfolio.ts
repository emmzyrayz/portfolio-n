export const github = "https://github.com/emmzyrayz";
export const email = "emmanueldike275@gmail.com";

export const work = [
  {
    slug: "uniarchive", title: "UniArchive", role: "Founder & Lead Developer",
    description: "I built a study library where Nigerian students can find course materials, read PDFs and study offline.",
    url: "https://uniarchive.com.ng",
  },
  {
    slug: "diuscadi", title: "DIUSCADI", role: "Webmaster & Lead Platform Developer",
    description: "I built an accessible home for community news and events, with light and dark themes for easier reading.",
    url: "https://diuscadi.org.ng",
  },
  {
    slug: "tas-hub", title: "TAS Hub", role: "Contributor at Tech & Sun",
    description: "I worked on attendance check-ins, article previews and the hub blog, then documented the workflows for the next developer.",
    url: "https://techandsun.vercel.app",
  },
  {
    slug: "techbridge", title: "TechBridge", role: "Developer · SIWES internship",
    description: "During my internship I built a database-backed API and traced how requests move from an endpoint to stored records.",
    url: "https://techbridge-task-1-five.vercel.app",
    source: github + "/techbridge-task-1",
  },
] as const;

export type Slug = (typeof work)[number]["slug"];
// Add only approved files that exist under public/projects/<slug>/.
export const videos: Partial<Record<Slug, string>> = {};

export const contributions = [
  {
    title: "Open Source Discovery Platform", number: 339, status: "Merged",
    description: "Added searchable framework tags and tests for search and components.",
    url: "https://github.com/hannahro15/open-source-discovery-platform/pull/339",
  },
  {
    title: "TV Info", number: 28, status: "Merged",
    description: "Added accessible catalog pagination with keyboard focus management and duplicate request protection.",
    url: "https://github.com/25mohit/tv-info/pull/28",
  },
];
