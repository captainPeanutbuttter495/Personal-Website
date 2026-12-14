// src/planets/challenge-platform/content.js
// The page's panels and its look. What each part of the station in the
// scene stands for, and how far along it is, is in parts.js.
import { STATUS_AS_OF } from "./parts";
import { COLORS } from "./tuning";

/* ============================================================
   🏷️ OVER THE YARD (EDIT THESE)
   The two lines at the top left of the scene.
   ============================================================ */

export const YARD_EYEBROW = "Global HSI Equity Innovation Hub · Challenge Platform";
export const YARD_MOTTO = "Drawn first, then built a plate at a time";

/* ============================================================
   📝 PANELS (EDIT THESE)
   ============================================================ */

export const CHALLENGE_PLATFORM_CONTENT = {
  overview: {
    type: "overview",
    title: "Challenge Platform",
    overview:
      "An in-house platform for the innovation challenges run by the Global HSI Equity Innovation Hub. " +
      "People register, form teams and submit their work, and judges score it. " +
      "Today that process is spread across separate third-party tools; the Challenge Platform replaces them with one system the Hub owns and reuses for every challenge.\n\n" +
      "The station behind this page is a sketch of the build: solid where the platform is built, a frame where it is being built, and a drawing where it is still planned.",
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

/* ============================================================
   🎨 LOOK (EDIT THESE)
   The navbar and the panels are sheets of a set of drawings:
   amber ink and blue lines on dark drafting paper. The fonts
   are loaded in yard.css.
   ============================================================ */

const MONO = "'Overpass Mono', ui-monospace, Consolas, monospace";

export const CHALLENGE_PLATFORM_THEME = {
  primaryColor: COLORS.amber,
  accentColor: COLORS.amberPale,
  backgroundColor: "#0B1626", // the drafting paper
  secondaryBackground: "#070F1C",
  textColor: COLORS.text,
  bodyColor: "#C6D3E3",
  borderColor: "rgba(143, 180, 217, 0.3)",
  backdropColor: "rgba(3, 7, 13, 0.82)",

  fontFamily: "'Overpass', 'Segoe UI', system-ui, sans-serif",
  headingFont: MONO,
  titleFont: "'Allerta Stencil', 'Overpass', 'Segoe UI', sans-serif",
  monoFont: MONO,
  radius: "2px",

  blueprint: true,
  lineColor: COLORS.steel,
  barColor: "rgba(4, 9, 17, 0.86)",
  // The title block at the foot of each panel. The sheet number is added
  // to it by the panel itself.
  titleBlock: [
    ["Project", "Challenge Platform"],
    ["Status", "In progress"],
    ["Checked", STATUS_AS_OF],
  ],
};
