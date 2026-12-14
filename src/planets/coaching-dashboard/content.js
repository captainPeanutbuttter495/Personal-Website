// src/planets/coaching-dashboard/content.js
// The page's panels and its look. The panels describe the whole system the
// dashboard is part of, from the wearables to the note Claude writes.
import { COLORS } from "./tuning";

/* ============================================================
   🏷️ OVER THE COURT (EDIT THESE)
   The two lines at the top left of the scene.
   ============================================================ */

export const LAB_EYEBROW = "CSUN ARCS · Athlete monitoring";
export const LAB_MOTTO = "From a heartbeat to a coach's note";

/* ============================================================
   📝 PANELS (EDIT THESE)
   ============================================================ */

export const COACHING_DASHBOARD_CONTENT = {
  overview: {
    type: "overview",
    title: "Coaching Dashboard",
    overview:
      "The coach's end of an athlete-monitoring system built in CSUN's ARCS research program, in use with CSUN volleyball athletes. " +
      "Athletes wear a sensor shirt, a watch or a WHOOP band; phone apps gather each day's heart rate, sleep, breathing and workouts; " +
      "and the dashboard shows it to their coaches, with a short weekly note written by Claude.\n\n" +
      "This page is the whole path, from a heartbeat to a coach's note. The court behind it is a sketch of that path, and every reading on it is simulated.",
    pointsTitle: "How the dashboard is organised",
    points: [
      "Three roles (admin, coach and athlete), each with its own home route and its own slice of the app",
      "Coaches invite athletes, athletes decide who can see their data, and the roster follows those permissions",
      "Charts for heart rate, sleep stages, VO2 max and breathing, for one athlete or several side by side",
      "A weekly insight card for each athlete, written by Claude from seven days of data and held back when the data is too thin",
    ],
  },
  path: {
    type: "projects",
    title: "Data Path",
    items: [
      {
        id: 1,
        title: "1 · Wearables",
        description:
          "A Hexoskin sensor shirt sends heart rate, breathing rate and movement over Bluetooth. Watches report through Android Health Connect, and WHOOP bands through WHOOP's own API.",
        technologies: ["Hexoskin", "Bluetooth", "Health Connect", "WHOOP API"],
      },
      {
        id: 2,
        title: "2 · Phone apps",
        description:
          "The Smart-Textile app is the athlete's side: sign-up, coach invitations, day views and a daily note. A second app, the Middleman, collects from the shirt and from Health Connect and keeps the readings on the phone until they are uploaded.",
        technologies: ["React Native", "Expo", "Redux", "Firebase"],
      },
      {
        id: 3,
        title: "3 · Health data",
        description:
          "Each athlete's day is one Firestore document: steps, sleep stages, resting heart rate, heart rate in five-minute averages, and workouts. " +
          "Boracle, the research center's open platform for wearable data, is the planned second source: the dashboard already reads through a switch that can be pointed at it.",
        technologies: [
          "Cloud Firestore",
          "Firebase Authentication",
          "Boracle (Spring Boot, PostgreSQL)",
        ],
      },
      {
        id: 4,
        title: "4 · Coaching Dashboard",
        description:
          "A React app that talks only to its own Express API. The API checks who is asking and what they may see, reads the athlete's days, and returns the charts and the weekly insight.",
        technologies: [
          "React",
          "Vite",
          "React Router",
          "Tailwind CSS",
          "Material UI",
          "Recharts",
          "Chart.js",
          "Node.js",
          "Express",
          "Firebase Admin",
          "Nodemailer",
          "Vitest",
          "Netlify",
          "Render",
        ],
      },
    ],
  },
  feedback: {
    type: "overview",
    title: "AI Feedback",
    overview:
      "Claude writes two notes. Coaches get a weekly card for each athlete on the dashboard: a performance summary, key insights, and anything that needs attention. " +
      "Athletes get a short daily note in the phone app: a headline, up to two key signals and up to two things to focus on.\n\n" +
      "Both are written only from the athlete's recorded numbers. The note the core types on this page is a sample in the same two shapes, filled in from the simulated readings.",
    pointsTitle: "How it is kept honest",
    points: [
      "The coach's card covers a completed seven-day window, and is not written at all unless at least four of those days have usable data: the card says \"More data needed\" instead",
      "The prompt allows no claim without a number behind it, no diagnosis, and no filling in of missing values: a missing field is unavailable, not zero",
      "It never guesses at a cause. Where something stands out, it suggests a check-in",
      "A written card is saved and reused until the underlying days change, so opening a page does not send a new request",
      "The wording was tuned with feedback from a CSUN volleyball athlete",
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
      "Designed the Firestore health schema the dashboard shares with the mobile app (one document per athlete per day), cutting writes from about 1,440 to 2-4 per athlete per day",
      "Built the AI feedback proof of concept end to end: a day of readings in, a grounded note from Claude out",
      "Lead the 7-student senior design team that works across the dashboard and the mobile app",
    ],
  },
};

/* ============================================================
   🎨 THEME (EDIT THESE)
   The navbar and panels: a bedside monitor crossed with a
   scoreboard (the "vitals" look in src/shared/themeStyle.js).
   The fonts are fetched in lab.css.
   ============================================================ */

export const COACHING_DASHBOARD_THEME = {
  vitals: true,
  radius: "4px",
  fontFamily: "'Barlow', 'Segoe UI', system-ui, sans-serif",
  headingFont: "'Chakra Petch', 'Segoe UI', system-ui, sans-serif",
  monoFont: "'JetBrains Mono', ui-monospace, Consolas, monospace",
  primaryColor: COLORS.teal, // sub-headings, outlines, the open tab
  accentColor: COLORS.tealPale, // card titles
  pulseColor: COLORS.heart, // the beating dot and the trace under a title
  textColor: COLORS.text,
  bodyColor: "#CBD5E1",
  backgroundColor: "#07111C", // panels
  secondaryBackground: "#040A12",
  barColor: "rgba(3, 8, 14, 0.84)", // the navbar
  borderColor: "rgba(45, 212, 191, 0.25)",
  backdropColor: "rgba(2, 6, 11, 0.8)",
};
