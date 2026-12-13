// src/planets/hsi-website/content.js

export const HSI_WEBSITE_CONTENT = {
  overview: {
    type: "overview",
    title: "HSI Equity Innovation Hub Website",
    overview:
      "The public website for the Global HSI Equity Innovation Hub and its Virtual Immersive Platform (VIP): " +
      "a national network of 18 Hispanic-Serving Institutions reaching more than 11,000 students.\n\n" +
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

// Theme - emerald, matching the planet colour
export const HSI_WEBSITE_THEME = {
  primaryColor: "#34D399",
  backgroundColor: "rgba(20, 40, 36, 0.7)",
  textColor: "#ffffff",
  borderColor: "rgba(52, 211, 153, 0.2)",
  accentColor: "#6EE7B7",
  secondaryBackground: "#0B1A17",
};

export const HSI_WEBSITE_NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "role", label: "My Role" },
  { id: "tech", label: "Architecture & Tech" },
];
