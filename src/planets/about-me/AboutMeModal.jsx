// src/planets/about-me/AboutMeModal.jsx
// The four panels opened by the floating spheres on the About Me page.
// Rendered outside the Canvas.
import { closeModal, useActivePanel } from "../../shared/modalStore";

const RESUME_URL = `${import.meta.env.BASE_URL || "/"}Garcia_Matthew_Resume.pdf`;

const TEXT = "#d0d8e0";
const MUTED = "#888";
const LINK = "#4a9eff";

/* ---------------------------- content ---------------------------- */

const EDUCATION = {
  school: "California State University Northridge",
  degree: "Bachelor of Science in Computer Science | Graduation: December 2026",
  courses:
    "Relevant courses: OOP in Java/C++, Intro/Advanced DSA, OS, Software Engineering, Intro/Advanced Web Engineering, " +
    "Software Requirements & Analysis, Software V&V, Multimedia System Design, Senior Design",
};

const RESUME_PROJECTS = [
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

const RESUME_BUTTONS = [
  { label: "Preview", href: RESUME_URL, gradient: "#4a9eff, #6bb3ff", newTab: true },
  {
    label: "Download",
    href: RESUME_URL,
    gradient: "#34d399, #4ade80",
    download: "Matthew_Garcia_Resume.pdf",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/matthew-garcia-b0301b217/",
    gradient: "#0077b5, #00a0dc",
    newTab: true,
  },
  {
    label: "GitHub",
    href: "https://github.com/captainPeanutbuttter495",
    gradient: "#333, #555",
    newTab: true,
  },
];

const EXPERIENCE = [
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

const SKILL_GROUPS = [
  {
    title: "Languages",
    rgb: "107, 203, 119",
    skills: ["Python", "JavaScript", "TypeScript", "Java", "C++", "SQL"],
  },
  {
    title: "Frontend",
    rgb: "74, 158, 255",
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

const INTERESTS = [
  { icon: "🎮", name: "Gaming" },
  { icon: "📚", name: "Reading" },
  { icon: "🎵", name: "Music" },
  { icon: "✈️", name: "Travel" },
  { icon: "📷", name: "Photography" },
  { icon: "🏃", name: "Fitness" },
];

/* ---------------------------- panels ---------------------------- */

function ResumePanel() {
  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ color: "#ffc88a", marginBottom: "12px" }}>Education</h3>
        <p style={{ color: TEXT, marginBottom: "8px" }}>
          <strong>{EDUCATION.school}</strong>
        </p>
        <p style={{ color: MUTED, fontSize: "14px", marginBottom: "12px" }}>
          {EDUCATION.degree}
        </p>
        <p style={{ color: TEXT, fontSize: "14px" }}>{EDUCATION.courses}</p>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ color: "#ffc88a", marginBottom: "12px" }}>Projects</h3>
        {RESUME_PROJECTS.map((project) => (
          <div key={project.name} style={{ marginBottom: "16px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <p style={{ color: TEXT, fontWeight: "500" }}>{project.name}</p>
              {project.link && (
                <a
                  href={project.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: LINK, fontSize: "13px" }}
                >
                  {project.link.text}
                </a>
              )}
            </div>
            <p style={{ color: MUTED, fontSize: "13px" }}>{project.stack}</p>
            <p style={{ color: TEXT, fontSize: "14px" }}>{project.summary}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        {RESUME_BUTTONS.map((button) => (
          <a
            key={button.label}
            href={button.href}
            download={button.download}
            target={button.newTab ? "_blank" : undefined}
            rel={button.newTab ? "noopener noreferrer" : undefined}
            style={{
              background: `linear-gradient(90deg, ${button.gradient})`,
              padding: "12px 24px",
              borderRadius: "8px",
              color: "#fff",
              fontWeight: "600",
              cursor: "pointer",
              fontSize: "14px",
              textDecoration: "none",
            }}
          >
            {button.label}
          </a>
        ))}
      </div>
    </>
  );
}

function ExperiencePanel() {
  return EXPERIENCE.map((job, i) => (
    <div
      key={job.title}
      style={{ marginBottom: i < EXPERIENCE.length - 1 ? "24px" : 0 }}
    >
      <h3 style={{ color: "#ff6b6b", marginBottom: "8px" }}>{job.title}</h3>
      <p style={{ color: MUTED, fontSize: "14px", marginBottom: "8px" }}>
        {job.meta}
      </p>
      <ul style={{ color: TEXT, paddingLeft: "20px", margin: 0 }}>
        {job.bullets.map((bullet) => (
          <li key={bullet} style={{ marginBottom: "6px" }}>
            {bullet}
          </li>
        ))}
      </ul>
    </div>
  ));
}

function AboutPanel() {
  return (
    <>
      <p style={{ color: TEXT, marginBottom: "16px" }}>
        Hi! I'm Matthew Garcia, a Computer Science student at California State
        University Northridge graduating December 2026. I build full-stack
        applications: I lead a research team building an athlete-monitoring
        platform, and I'm a software engineer intern at the Global HSI Equity
        Innovation Hub, working across React, Next.js, React Native, Django,
        Node.js and AWS.
      </p>
      <p style={{ color: TEXT, marginBottom: "20px" }}>
        Feel free to reach out at{" "}
        <a href="mailto:garciamatthew2024@gmail.com" style={{ color: LINK }}>
          garciamatthew2024@gmail.com
        </a>{" "}
        or call me at <span style={{ color: LINK }}>747-463-4068</span>.
      </p>
      {SKILL_GROUPS.map((group, i) => (
        <div
          key={group.title}
          style={{ marginBottom: i < SKILL_GROUPS.length - 1 ? "20px" : 0 }}
        >
          <h3 style={{ color: `rgb(${group.rgb})`, marginBottom: "12px" }}>
            {group.title}
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {group.skills.map((skill) => (
              <span
                key={skill}
                style={{
                  background: `rgba(${group.rgb}, 0.2)`,
                  padding: "6px 14px",
                  borderRadius: "20px",
                  fontSize: "14px",
                  color: `rgb(${group.rgb})`,
                  border: `1px solid rgba(${group.rgb}, 0.3)`,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function InterestsPanel() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "16px",
      }}
    >
      {INTERESTS.map((interest) => (
        <div
          key={interest.name}
          style={{
            background: "rgba(255, 217, 61, 0.1)",
            padding: "16px",
            borderRadius: "12px",
            textAlign: "center",
            border: "1px solid rgba(255, 217, 61, 0.2)",
          }}
        >
          <div style={{ fontSize: "32px", marginBottom: "8px" }}>
            {interest.icon}
          </div>
          <p style={{ color: "#ffd93d", margin: 0, fontWeight: "500" }}>
            {interest.name}
          </p>
        </div>
      ))}
    </div>
  );
}

// Keys match the panelId of each FloatingSphere in OceanScene.jsx
const PANELS = {
  resume: { title: "Resume", Content: ResumePanel },
  experience: { title: "Work Experience", Content: ExperiencePanel },
  about: { title: "About Me", Content: AboutPanel },
  interests: { title: "Interests & Hobbies", Content: InterestsPanel },
};

/* ---------------------------- modal ---------------------------- */

export default function AboutMeModal() {
  const activePanel = useActivePanel();
  const panel = PANELS[activePanel];
  if (!panel) return null;

  const { title, Content } = panel;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(8px)",
        zIndex: 99999,
      }}
      onClick={closeModal}
    >
      <div
        style={{
          background:
            "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          borderRadius: "20px",
          padding: "40px",
          maxWidth: "600px",
          width: "90%",
          maxHeight: "80vh",
          overflow: "auto",
          boxShadow:
            "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 60px rgba(255, 200, 100, 0.15)",
          border: "1px solid rgba(255, 200, 100, 0.2)",
          color: "#ffffff",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            borderBottom: "1px solid rgba(255, 200, 100, 0.3)",
            paddingBottom: "16px",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "28px",
              fontWeight: "600",
              background: "linear-gradient(90deg, #ffc88a, #ffdd99)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {title}
          </h2>
          <button
            type="button"
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "none",
              color: "#ffffff",
              fontSize: "24px",
              cursor: "pointer",
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={(e) => {
              e.stopPropagation();
              closeModal();
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.background = "rgba(255, 100, 100, 0.3)")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)")
            }
          >
            ×
          </button>
        </div>
        <div style={{ lineHeight: "1.7", fontSize: "16px" }}>
          <Content />
        </div>
      </div>
    </div>
  );
}
