// src/planets/challenge-platform/content.js

export const CHALLENGE_PLATFORM_CONTENT = {
  overview: {
    type: "overview",
    title: "Challenge Platform",
    overview:
      "An in-house platform for the innovation challenges run by the Global HSI Equity Innovation Hub. " +
      "People register, form teams and submit their work, and judges score it. " +
      "Today that process is spread across separate third-party tools; the Challenge Platform replaces them with one system the Hub owns and reuses for every challenge.",
    pointsTitle: "Where it stands",
    points: [
      "In progress: the design is documented and the backend foundation is being built",
      "Designed around roles - participants, judges, staff admins, super users and organization admins - each with its own flow",
      "User flows were written first, then the data model, with every decision recorded in a decision log",
    ],
  },
  role: {
    type: "overview",
    title: "My Role",
    overview:
      "Software Engineer Intern at the Global HSI Equity Innovation Hub, working on the platform with the Hub's tech team.",
    pointsTitle: "What I do",
    points: [
      "Contribute to the design docs the team builds from: role-by-role user flows, the entity relationship diagram, the architecture notes and the decision log",
      "Work on the Express + TypeScript API foundation: project structure with one module per area of the API, and a local PostgreSQL setup in Docker",
      "Set up CI checks for the backend, including a formatting gate",
    ],
  },
  tech: {
    type: "projects",
    title: "Architecture & Tech",
    items: [
      {
        id: 1,
        title: "API",
        description:
          "A TypeScript Express API that holds the business rules and data access, organised as one module per resource (challenges, teams, submissions, judging and more) under /api/v1.",
        technologies: [
          "Node.js",
          "Express",
          "TypeScript",
          "Prisma",
          "PostgreSQL",
          "Docker",
          "Vitest",
          "Supertest",
          "ESLint + Prettier",
          "GitHub Actions",
        ],
      },
      {
        id: 2,
        title: "Planned architecture",
        description:
          "A Next.js app with pages for every role calls the API, which reads and writes a PostgreSQL database. Uploaded files go straight from the browser to object storage, and everything runs on AWS.",
        technologies: ["Next.js", "AWS", "PostgreSQL", "S3"],
      },
    ],
  },
};

// Theme - amber, matching the planet colour
export const CHALLENGE_PLATFORM_THEME = {
  primaryColor: "#FBBF24",
  backgroundColor: "rgba(45, 38, 20, 0.7)",
  textColor: "#ffffff",
  borderColor: "rgba(251, 191, 36, 0.2)",
  accentColor: "#FCD34D",
  secondaryBackground: "#1A1508",
};

export const CHALLENGE_PLATFORM_NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "role", label: "My Role" },
  { id: "tech", label: "Architecture & Tech" },
];
