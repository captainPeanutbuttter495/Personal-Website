// src/planets/about-me/content.js
// Everything the About Me panels say. The panels themselves (how it is laid
// out) are in panels.jsx.

const RESUME_URL = `${import.meta.env.BASE_URL || "/"}Garcia_Matthew_Resume.pdf`;
const LINKEDIN_URL = "https://www.linkedin.com/in/matthew-garcia-b0301b217/";
const GITHUB_URL = "https://github.com/captainPeanutbuttter495";

/* ============================================================
   🪪 WHO (EDIT THESE)
   The name and line shown over the sea as the page opens, and
   the fields at the head of the About Me panel.
   ============================================================ */

export const PROFILE = {
  name: "Matthew Garcia",
  tagline: "Full-stack developer · Computer Science at CSUN",
  fields: [
    { label: "Name", value: "Matthew Garcia" },
    { label: "Role", value: "Full-stack developer, research team lead" },
    { label: "Home base", value: "CSUN, Northridge, CA" },
    { label: "Status", value: "Graduating May 2027" },
  ],
  email: "garciamatthew2024@gmail.com",
  links: [
    { label: "LinkedIn", href: LINKEDIN_URL },
    { label: "GitHub", href: GITHUB_URL },
  ],
  bio:
    "Hi! I'm Matthew Garcia, a Computer Science student at California State " +
    "University Northridge graduating May 2027. I build full-stack " +
    "applications: I lead a research team building an athlete-monitoring " +
    "platform, and I'm a software engineer intern at the Global HSI Equity " +
    "Innovation Hub, working across React, Next.js, React Native, Django, " +
    "Node.js and AWS.",
};

export const SKILL_GROUPS = [
  {
    title: "Languages",
    rgb: "107, 203, 119",
    skills: ["Python", "JavaScript", "TypeScript", "Java", "C++", "SQL"],
  },
  {
    title: "Frontend",
    rgb: "96, 165, 250",
    skills: [
      "React",
      "Next.js",
      "React Native",
      "Expo",
      "TanStack Query",
      "Tailwind CSS",
      "shadcn/ui",
      "Framer Motion",
      "Chart.js",
      "Figma",
    ],
  },
  {
    title: "Backend & APIs",
    rgb: "249, 115, 22",
    skills: [
      "Django",
      "Django REST Framework",
      "Node.js",
      "Express",
      "REST / OpenAPI",
      "Prisma",
      "PostgreSQL",
      "MongoDB",
      "Firebase / Firestore",
      "Claude API",
      "Auth0 / JWT",
      "Stripe",
    ],
  },
  {
    title: "Testing & DevOps",
    rgb: "255, 217, 61",
    skills: [
      "pytest",
      "Vitest",
      "Jest",
      "React Testing Library",
      "MSW",
      "Docker",
      "GitHub Actions",
      "AWS (Amplify, ECS, Lambda, S3, CloudFront, RDS)",
      "Git",
    ],
  },
];

/* ============================================================
   🛰️ WORK EXPERIENCE (EDIT THESE)
   ============================================================ */

export const EXPERIENCE = [
  {
    title: "Software Engineer Intern @ Global HSI Equity Innovation Hub",
    meta: "May 2026 - Present | Next.js, TypeScript, Django, DRF, PostgreSQL, Docker, AWS",
    bullets: [
      "Ship features for hsiequityinnovationhub.org, the public site for a national network of 18 Hispanic-Serving Institutions reaching 11k+ students",
      "Built within a CMS-ready architecture of 34 prop-driven section components with all copy and media in typed content files, and populated the \"Source\" resource library",
      "Created the Django/DRF backend: a UUID-keyed events model with soft delete and 5 versioned /api/v1 endpoints with a standard error envelope and OpenAPI/Swagger docs",
      "Containerized the service with Docker Compose and built a GitHub Actions pipeline (Ruff, pytest against a live PostgreSQL container) backed by 26 contract tests",
    ],
  },
  {
    title: "NASA Research Associate - Team Lead, Full Stack Developer @ CSUN",
    meta: "Sep 2023 - Present | React Native, Expo, Node.js, Express, Firebase, Claude API, Jest",
    bullets: [
      "Lead a 7-student senior design team building an athlete-monitoring platform: the Smart-Textile mobile app and the Coaching Dashboard",
      "Built an AI coaching proof of concept end to end: a Node/Express service pulls sleep, heart-rate and workout data, verifies Firebase ID tokens, and calls Claude with structured output to give athletes grounded daily feedback in a React Native app",
      "Designed the shared Firestore health schema (one document per athlete per day), cutting writes from ~1,440 to 2-4 per athlete per day",
      "Built React + Chart.js athlete visualizations from Figma wireframes with component-level role-based access control and Vitest permission tests",
    ],
  },
  {
    title: "Student Assistant - Library @ CSUN",
    meta: "Jan 2023 - Present | Northridge, CA",
    bullets: [
      "Assisted an average of 5 patrons per day with research tools, catalog navigation, and library technology services",
      "Guided students and faculty in locating academic sources and using scholarly databases for coursework and research",
    ],
  },
  {
    title: "Student Mentor - Student Development and Transitional Program @ CSUN",
    meta: "May 2023 - Aug 2024 | Northridge, CA",
    bullets: [
      "Mentored first-year students in goal setting, study planning, and time management to promote academic success",
      "Partnered with staff and faculty to connect students with campus resources, contributing to improved engagement and retention",
    ],
  },
];

/* ============================================================
   📄 RESUME (EDIT THESE)
   ============================================================ */

export const EDUCATION = {
  school: "California State University Northridge",
  degree: "Bachelor of Science in Computer Science | Graduation: May 2027",
  courses:
    "Relevant courses: OOP in Java/C++, Intro/Advanced DSA, OS, Software Engineering, Intro/Advanced Web Engineering, " +
    "Software Requirements & Analysis, Software V&V, Multimedia System Design, Senior Design",
};

export const RESUME_PROJECTS = [
  {
    name: "PokeShop",
    link: { href: "https://chrillspoketcg.click/", text: "chrillspoketcg.click" },
    stack: "React, TanStack Query, Tailwind, Node.js, Express, PostgreSQL, Prisma, Auth0, Stripe, AWS",
    summary:
      "Production e-commerce site for Pokemon cards: a React frontend with infinite scroll and skeleton loading, a Node/Express REST API " +
      "with 15+ endpoints, Auth0 JWT authentication with buyer/seller/admin roles, Stripe checkout, and a 3-layer cache that cut response " +
      "times from 25-60s to under 200ms. Deployed on AWS (Lambda, S3, CloudFront, RDS).",
  },
  {
    name: "Minimalist C Compiler",
    stack: "Python, x86 Assembly",
    summary:
      "Built a compiler from scratch translating a C subset into x86 assembly with a regex-based lexer and recursive descent parser covering 100% of test grammar cases.",
  },
  {
    name: "Full Stack Authentication App",
    link: { href: "https://comp484.click/", text: "comp484.click" },
    stack: "React, Vite, Tailwind CSS, Node.js, Express, AWS, DynamoDB, Docker",
    summary:
      "Built a full-stack auth system with secure REST APIs, bcrypt hashing with salting, and a responsive React UI.",
  },
  {
    name: "Marks Automation Script",
    stack: "Python, MongoDB",
    summary:
      "Automated 4 VFX pipeline tasks, reducing processing time from 30+ minutes to under 60 seconds.",
  },
];

// `filled` buttons are in the page's colour; the others are outlined.
export const RESUME_BUTTONS = [
  { label: "Preview", href: RESUME_URL, newTab: true, filled: true },
  {
    label: "Download",
    href: RESUME_URL,
    download: "Matthew_Garcia_Resume.pdf",
    filled: true,
  },
  { label: "LinkedIn", href: LINKEDIN_URL, newTab: true },
  { label: "GitHub", href: GITHUB_URL, newTab: true },
];

/* ============================================================
   🔥 INTERESTS (EDIT THESE)
   One for each thing by the campfire. `icon` picks the drawing
   in panels.jsx: "telescope", "console" or "cards".

   DRAFT LINES: the `line` of each was written from what the
   rest of this site says. Reword them in your own voice.
   ============================================================ */

export const INTERESTS = [
  {
    icon: "telescope",
    name: "Space and astronomy",
    line: "The reason this site is a galaxy. At CSUN I work as a NASA Research Associate.",
  },
  {
    icon: "console",
    name: "Gaming",
    line: "One of the pages on this site is built as Minecraft's End.",
  },
  {
    icon: "cards",
    name: "Pokemon cards",
    line: "I collect them, and I built PokeShop, a production store for buying and selling them.",
    link: { href: "https://chrillspoketcg.click/", text: "Visit PokeShop" },
  },
];

/* ============================================================
   🎨 THEME
   A crew dossier: dark navy pages with a registration mark in
   each corner, folder-tab buttons, and a round mission patch at
   the head of each panel (see shared/themeStyle.js).
   ============================================================ */

export const ABOUT_ME_THEME = {
  primaryColor: "#60A5FA",
  backgroundColor: "rgba(8, 18, 34, 0.82)",
  textColor: "#EAF3FF",
  borderColor: "rgba(96, 165, 250, 0.35)",
  accentColor: "#BFDBFE",
  secondaryBackground: "#050B16",

  // Both fonts are loaded by home-world.css. Body text keeps the usual font.
  headingFont: "'Saira Condensed', 'Arial Narrow', system-ui, sans-serif",
  titleFont: "'Saira Stencil One', 'Saira Condensed', system-ui, sans-serif",
  radius: 3,
  dossier: true,
  patch: { text: "MG" },
  bodyColor: "#CFDDEE",
  backdropColor: "rgba(3, 8, 16, 0.82)",
};
