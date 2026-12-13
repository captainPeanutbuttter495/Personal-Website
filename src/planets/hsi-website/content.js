// src/planets/hsi-website/content.js
import { BRAND } from "./tuning";

/* ============================================================
   🔢 BY THE NUMBERS (EDIT THESE)
   The figures on the home page of hsiequityinnovationhub.org,
   shown over the map. They count up when CSUN is clicked. The
   number of partners is not here: it is counted from the list
   in campuses.js.
   ============================================================ */

export const STATS = [
  { value: 51000, suffix: "+", label: "Total served to date" },
  { value: 21000, suffix: "+", label: "Served in 2025" },
];
export const PARTNERS_LABEL = "HSI partners in the network";

export const HUB_NAME = "Global HSI Equity Innovation Hub";
export const HUB_HOME = "CSUN";
export const HUB_MOTTO = "Innovation Belongs to the People";

export const HSI_WEBSITE_CONTENT = {
  overview: {
    type: "overview",
    title: "HSI Equity Innovation Hub Website",
    overview:
      "The public website for the Global HSI Equity Innovation Hub and its Virtual Immersive Platform (VIP): " +
      "a national network of 18 Hispanic-Serving Institutions that has served more than 51,000 people to date, " +
      "over 21,000 of them in 2025.\n\n" +
      "The site is the first phase of a larger ecosystem. The Django API behind it is meant to become the shared data layer " +
      "for future web, mobile and AR/VR clients.",
    pointsTitle: "What it covers",
    points: [
      "Program pages for the Hub's challenges, showcase, events, projects and partner network",
      "\"The Source\", a resource library of partner-program material shown as grouped carousels with a detail view",
      "A content-driven build: every page reads a typed content object, so copy and media change without touching components",
    ],
    link: "https://hsiequityinnovationhub.org",
    linkLabel: "Visit the site",
  },
  role: {
    type: "overview",
    title: "My Role",
    overview:
      "Software Engineer Intern at the Global HSI Equity Innovation Hub (May 2026 - Present).",
    pointsTitle: "What I do",
    points: [
      "Ship features for hsiequityinnovationhub.org, hosted on AWS Amplify",
      "Build within a CMS-ready architecture of 34 prop-driven section components, each with a single typed props contract and all copy and media in typed content files",
      "Populated the \"Source\" resource library (grouped carousels plus a detail modal) from partner-program documents",
      "Created the Django/DRF backend: a UUID-keyed events model with slug generation and soft delete, and 5 versioned /api/v1 endpoints with a standard { code, message, details } error envelope and OpenAPI 3.0 / Swagger docs",
      "Containerized the service with Docker Compose so local, CI and production run identical databases, and added a /healthz/ readiness endpoint for load-balancer health checks",
      "Built a 2-job GitHub Actions pipeline (Ruff, pytest against a live PostgreSQL service container) with a migration-drift gate, and wrote 26 pytest contract tests covering CRUD, validation, soft vs. permanent deletion, and error responses that leak no internals",
    ],
  },
  tech: {
    type: "projects",
    title: "Architecture & Tech",
    items: [
      {
        id: 1,
        title: "Website",
        description:
          "A Next.js App Router site built from reusable section components. Pages are assembled from typed content files, which keeps the door open for a CMS later.",
        technologies: [
          "Next.js (App Router)",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "shadcn/ui",
          "Motion",
          "AWS Amplify",
        ],
        link: "https://hsiequityinnovationhub.org",
        linkLabel: "Visit the site",
      },
      {
        id: 2,
        title: "API",
        description:
          "A versioned REST API with generated OpenAPI docs, a consistent error format, and a readiness probe that checks the database.",
        technologies: [
          "Django",
          "Django REST Framework",
          "drf-spectacular",
          "PostgreSQL",
          "Docker Compose",
          "pytest",
          "Ruff",
          "GitHub Actions",
        ],
      },
    ],
  },
};

/* ============================================================
   🎨 THEMES (EDIT THESE)
   The navbar and panels in the live site's two modes. Dark is
   what the page opens in; the switch over the map turns it to
   light and back. The colours are named in tuning.js.
   ============================================================ */

const SANS = "'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, Consolas, monospace";

const HUB_LOOK = {
  hub: true, // the Hub's look, in src/shared/themeStyle.js
  fontFamily: SANS,
  headingFont: SANS,
  monoFont: MONO,
  eyebrow: HUB_NAME, // the small line over each panel's title
};

export const HSI_WEBSITE_THEME_DARK = {
  ...HUB_LOOK,
  colorScheme: "dark",
  primaryColor: BRAND.cyan, // sub-headings
  accentColor: BRAND.lightGrey, // card titles
  textColor: BRAND.lightGrey,
  bodyColor: BRAND.lightGrey,
  backgroundColor: BRAND.carbon, // panels
  secondaryBackground: BRAND.onyx, // cards inside a panel
  barColor: "rgba(26, 28, 32, 0.88)", // the navbar: carbon, a little see-through
  borderColor: "rgba(255, 255, 255, 0.1)", // hairlines
  hoverColor: "rgba(255, 255, 255, 0.1)", // behind a button under the pointer
  ctaColor: BRAND.cherry,
  ctaHoverColor: BRAND.brownRed,
  ctaTextColor: BRAND.lightGrey,
  backdropColor: "rgba(18, 19, 22, 0.78)",
};

export const HSI_WEBSITE_THEME_LIGHT = {
  ...HUB_LOOK,
  colorScheme: "light",
  primaryColor: BRAND.cyan600,
  accentColor: BRAND.onyx,
  textColor: BRAND.onyx,
  bodyColor: BRAND.onyx,
  backgroundColor: BRAND.white,
  secondaryBackground: BRAND.parchment,
  barColor: "rgba(242, 238, 233, 0.9)", // parchment
  borderColor: "#E4E5E7",
  hoverColor: "rgba(0, 0, 0, 0.08)",
  ctaColor: BRAND.burntRose,
  ctaHoverColor: BRAND.brownRed,
  ctaTextColor: BRAND.lightGrey,
  backdropColor: "rgba(242, 238, 233, 0.72)",
};
