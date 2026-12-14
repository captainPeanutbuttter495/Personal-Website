// src/planets/challenge-platform/parts.js
// What each part of the station stands for on the real Challenge Platform,
// and how far along it is. The scene draws a part solid, framed or as a
// drawing by its status, and the readout over the scene says the rest.

/* ============================================================
   📅 AS OF (EDIT THIS)
   When the statuses below were last checked against the real
   repositories. Shown under the scene.
   ============================================================ */

export const STATUS_AS_OF = "December 2026";

/* ============================================================
   🧩 STATUSES
   ============================================================ */

export const STATUS = {
  built: { label: "Built" },
  building: { label: "In progress" },
  planned: { label: "Planned" },
  launched: { label: "Launched" }, // the moored ships: the other planets
};

/* ============================================================
   🛰️ PARTS (EDIT THESE)
   Change a part's `status` as the real build moves on, and the
   scene follows: "built" is solid and lit, "building" is a
   frame, "planned" is a drawing.

     name   - what the part is called on the station
     stands - what it is on the real platform
     line   - a sentence about it, for the readout
     tech   - what it is made with
   ============================================================ */

export const PARTS = [
  {
    id: "office",
    name: "Drafting office",
    stands: "Design docs",
    status: "built",
    line: "Role-by-role user flows, the entity relationship diagram, the architecture notes and the decision log. All of it was written before the code.",
    tech: "User flows · ERD · Decision log",
  },
  {
    id: "hub",
    name: "Core hub",
    stands: "API foundation",
    status: "built",
    line: "The skeleton of the Express API: the one place for the business rules and the data access, under /api/v1.",
    tech: "Node.js · Express · TypeScript · Vitest",
  },
  {
    id: "gate",
    name: "Inspection gate",
    stands: "CI checks",
    status: "built",
    line: "Every change goes through the checks before it is merged, a formatting gate among them.",
    tech: "GitHub Actions · ESLint + Prettier",
  },
  {
    id: "sockets",
    name: "Module sockets",
    stands: "API modules",
    status: "building",
    line: "One module per area of the API: challenges, teams, submissions, judging and more. The frames are up and the endpoints come next.",
    tech: "Express routers · Supertest",
  },
  {
    id: "bay",
    name: "Database bay",
    stands: "Database",
    status: "building",
    line: "PostgreSQL runs locally in Docker, and the schema is going on a plate at a time.",
    tech: "PostgreSQL · Prisma · Docker",
  },
  {
    id: "shell",
    name: "App shell",
    stands: "Web app",
    status: "planned",
    line: "A Next.js app with pages for every role. It calls the API and holds no rules of its own.",
    tech: "Next.js · AWS",
  },
  {
    id: "cargo",
    name: "Cargo dock",
    stands: "File storage",
    status: "planned",
    line: "Uploaded files go straight from the browser to object storage, past the API.",
    tech: "S3 · AWS",
  },
];

// The sockets that are named in the drawing, by their place round the hub
// (0 to 3 are the four facing the front); the rest are "and more".
export const SOCKET_NAMES = {
  0: "challenges",
  1: "teams",
  2: "submissions",
  3: "judging",
};

/* ============================================================
   🚪 ROLES (EDIT THESE)
   One docking port each, left to right.
   ============================================================ */

export const ROLES = [
  {
    id: "org",
    name: "Organization admins",
    line: "One of the five roles, with its own flow through the app.",
  },
  {
    id: "staff",
    name: "Staff admins",
    line: "One of the five roles, with its own flow through the app.",
  },
  {
    id: "participants",
    name: "Participants",
    line: "They register, form teams and submit their work.",
  },
  {
    id: "judges",
    name: "Judges",
    line: "They score the work that teams submit.",
  },
  {
    id: "super",
    name: "Super users",
    line: "One of the five roles, with its own flow through the app.",
  },
];

/* ============================================================
   🚀 AN ENTRY'S STEPS (EDIT THESE)
   What happens to a team's entry, in order, and whose port
   lights for each step.
   ============================================================ */

export const ENTRY_STEPS = [
  { id: "register", label: "Register", role: "participants" },
  { id: "team", label: "Form a team", role: "participants" },
  { id: "submit", label: "Submit", role: "participants" },
  { id: "screened", label: "Screened", role: "staff" },
  { id: "judged", label: "Judged", role: "judges" },
  { id: "results", label: "Results", role: "staff" },
];

/* ============================================================
   Looking things up
   ============================================================ */

const PART_BY_ID = Object.fromEntries(PARTS.map((part) => [part.id, part]));

/** How far along the part with this id is. */
export function statusOf(id) {
  return PART_BY_ID[id]?.status ?? "built";
}

/** How many parts have each status, for the legend. */
export function countByStatus() {
  const counts = { built: 0, building: 0, planned: 0 };
  PARTS.forEach((part) => (counts[part.status] += 1));
  return counts;
}

/**
 * What the readout says about the thing with this id: a part, one of the
 * module sockets ("socket-2"), a docking port ("port-judges") or a moored
 * ship ("ship-3", told from the list of the other planets). Null for an id
 * that is none of them.
 */
export function describe(id, ships = []) {
  if (!id) return null;
  if (PART_BY_ID[id]) return PART_BY_ID[id];

  const [kind, which] = id.split("-");
  if (kind === "socket") {
    const name = SOCKET_NAMES[which];
    return {
      ...PART_BY_ID.sockets,
      id,
      name: name ? `Module socket: ${name}` : "Module socket",
    };
  }
  if (kind === "port") {
    const role = ROLES.find((entry) => entry.id === which);
    if (!role) return null;
    return {
      id,
      name: `Docking port: ${role.name}`,
      stands: "A role's way in",
      status: PART_BY_ID.shell.status,
      line: role.line,
      tech: "Click to follow an entry",
    };
  }
  if (kind === "ship") {
    const planet = ships[Number(which)];
    if (!planet) return null;
    return {
      id,
      name: planet.label,
      stands: "Moored ship",
      status: "launched",
      line: "Finished and flying. Moored at the yard while the ninth is built.",
      tech: "Another planet of this galaxy",
      color: planet.color,
    };
  }
  return null;
}
