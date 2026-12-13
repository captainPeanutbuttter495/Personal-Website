// src/planets/smart-textile/content.js

export const SMART_TEXTILE_CONTENT = {
  overview: {
    type: "overview",
    title: "Smart-Textile App",
    overview:
      "A React Native + Expo mobile app for CSUN student-athletes, built in the ARCS research program. " +
      "Athletes create an account, enter their body metrics, and choose which coaches can see their data. " +
      "Coaches then review that data in the companion Coaching Dashboard.\n\n" +
      "The research goal is to make smart-textile and wearable data understandable to the people wearing it: " +
      "bring vital signs from smart garments and smartwatches into one place and turn them into training insight an athlete can act on.",
    pointsTitle: "Where it stands",
    points: [
      "Working today: email/password accounts, athlete profiles and body metrics, and coach invitations delivered by push notification",
      "In progress: wearable data sync through Google Health Connect on Android and Apple HealthKit on iOS",
      "Part of a larger system: it shares its data layer with the Coaching Dashboard, with Boracle (the ARCS wearable-data platform) planned as the long-term health-data pipeline",
    ],
  },
  role: {
    type: "overview",
    title: "My Role",
    overview:
      "NASA Research Associate, Team Lead and Full Stack Developer at CSUN (Sep 2023 - Present).",
    pointsTitle: "What I do",
    points: [
      "Lead a 7-student senior design team (3 direct reports) building the athlete-monitoring platform: this mobile app plus the Coaching Dashboard",
      "Built an AI coaching proof of concept end to end: a Node/Express service pulls sleep, heart-rate and workout data through Fitbit OAuth2, verifies Firebase ID tokens, and calls Claude with JSON-schema structured output to give athletes grounded daily feedback in the app, with consent and offline caching",
      "Designed the shared Firestore health schema: one document per athlete per day with embedded sleep stages and a 5-minute heart-rate timeline, cutting writes from about 1,440 to 2-4 per athlete per day",
      "Scoped and assigned the features built on that schema: team-level AI insights, the athlete dashboard page, and the iOS Apple Watch / HealthKit port",
    ],
  },
  tech: {
    type: "projects",
    title: "Architecture & Tech",
    items: [
      {
        id: 1,
        title: "Mobile app",
        description:
          "Cross-platform app with an auth/main navigation switch, bottom tabs and native stacks. All Firebase calls live in Redux thunks, and the session is cached on the device.",
        technologies: [
          "React Native",
          "Expo",
          "React Navigation",
          "Redux + thunk",
          "React Native Paper",
          "Expo Notifications",
          "Jest",
          "React Native Testing Library",
        ],
      },
      {
        id: 2,
        title: "Backend",
        description:
          "Firebase is the system of record and is shared with the Coaching Dashboard. A Cloud Function sends the push notification when a coach invites an athlete.",
        technologies: [
          "Firebase Authentication",
          "Cloud Firestore",
          "Cloud Functions",
          "Expo Push Service",
        ],
      },
      {
        id: 3,
        title: "AI coaching proof of concept",
        description:
          "A separate service that reads an athlete's recent health data and asks Claude for feedback in a fixed JSON shape, so the app can render it reliably.",
        technologies: [
          "Node.js",
          "Express",
          "Fitbit OAuth2",
          "Firebase Admin",
          "Claude API (structured output)",
        ],
      },
    ],
  },
};

// Theme - blossom pink, matching the planet colour
export const SMART_TEXTILE_THEME = {
  primaryColor: "#FFB7C5",
  backgroundColor: "rgba(45, 43, 58, 0.7)",
  textColor: "#ffffff",
  borderColor: "rgba(255, 183, 197, 0.2)",
  accentColor: "#FFD1DC",
  secondaryBackground: "#1A1820",
};

export const SMART_TEXTILE_NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "role", label: "My Role" },
  { id: "tech", label: "Architecture & Tech" },
];
