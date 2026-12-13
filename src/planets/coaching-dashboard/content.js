// src/planets/coaching-dashboard/content.js

export const COACHING_DASHBOARD_CONTENT = {
  overview: {
    type: "overview",
    title: "Coaching Dashboard",
    overview:
      "A web dashboard where CSUN coaches and athletes see athlete and team data collected by the companion mobile apps. " +
      "It comes out of the ARCS research program and is the coach-facing half of the athlete-monitoring platform; the Smart-Textile App is the athlete-facing half.\n\n" +
      "The React frontend reads everything through an Express API. Firebase owns accounts, roles, rosters and invitations, " +
      "and health data is read through a swappable source so the dashboard can move to the Boracle wearable-data platform without the pages changing.",
    pointsTitle: "How it is organised",
    points: [
      "Three roles - admin, coach and athlete - each with its own home route and its own slice of the app",
      "Coaches invite athletes, athletes decide who can see their data, and the roster follows those permissions",
      "Charts for sprint performance and health metrics such as sleep and heart rate",
    ],
  },
  role: {
    type: "overview",
    title: "My Role",
    overview:
      "NASA Research Associate, Team Lead and Full Stack Developer at CSUN (Sep 2023 - Present).",
    pointsTitle: "What I do",
    points: [
      "Worked with stakeholders to define requirements and produced interactive Figma prototypes for the dashboard used by university soccer staff and athletes",
      "Built the React + Chart.js athlete visualizations from those wireframes, fed by Firebase data",
      "Implemented component-level role-based access control and covered it with Vitest permission tests",
      "Designed the Firestore health schema the dashboard shares with the mobile app (one document per athlete per day)",
      "Lead the 7-student senior design team that works across the dashboard and the mobile app",
    ],
  },
  tech: {
    type: "projects",
    title: "Architecture & Tech",
    items: [
      {
        id: 1,
        title: "Frontend",
        description:
          "Single-page React app with role-based routing and permission-gated components.",
        technologies: [
          "React",
          "Vite",
          "React Router",
          "Material UI",
          "Chart.js",
          "Recharts",
          "Vitest",
        ],
      },
      {
        id: 2,
        title: "API and data",
        description:
          "An Express API sits between the pages and the data. Firebase handles login, profiles, roles, rosters and invitations; health reads go through repositories that can be pointed at a different source.",
        technologies: [
          "Node.js",
          "Express",
          "Firebase Authentication",
          "Cloud Firestore",
          "Firebase Admin",
          "Nodemailer",
        ],
      },
    ],
  },
};

// Theme - sky blue, matching the planet colour
export const COACHING_DASHBOARD_THEME = {
  primaryColor: "#38BDF8",
  backgroundColor: "rgba(30, 41, 59, 0.7)",
  textColor: "#ffffff",
  borderColor: "rgba(56, 189, 248, 0.2)",
  accentColor: "#7DD3FC",
  secondaryBackground: "#0F172A",
};

export const COACHING_DASHBOARD_NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "role", label: "My Role" },
  { id: "tech", label: "Architecture & Tech" },
];
