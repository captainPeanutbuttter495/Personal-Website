// src/planets/about-me/panels.jsx
// The four About Me panels, drawn as pages of a crew file. What they say is
// in content.js; the shared modal (shared/PlanetModal.jsx) gives each one the
// page's theme.
import { useState } from "react";

import { bodyColor, corner, dossierSlot } from "../../shared/themeStyle";
import {
  EDUCATION,
  EXPERIENCE,
  INTERESTS,
  PROFILE,
  RESUME_BUTTONS,
  RESUME_PROJECTS,
  SKILL_GROUPS,
} from "./content";

const MUTED = "#8496AD";

/* ---------------- shared pieces ---------------- */

/** The small capital label over a field or a section. */
function Label({ theme, children, style }) {
  return (
    <div
      style={{
        fontFamily: theme.headingFont,
        fontSize: "13px",
        fontWeight: "600",
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: theme.primaryColor,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** A card of the file. */
function Slot({ theme, children, style }) {
  return (
    <div
      style={{
        padding: "16px 18px",
        borderRadius: corner(theme, "12px"),
        ...dossierSlot(theme),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function TextLink({ href, theme, children }) {
  return (
    <a
      href={href}
      target={href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noopener noreferrer"
      style={{ color: theme.primaryColor }}
    >
      {children}
    </a>
  );
}

/** A button of the file: filled with the page's colour, or outlined. */
function FileButton({ button, theme }) {
  const [hovered, setHovered] = useState(false);
  const { primaryColor } = theme;

  return (
    <a
      href={button.href}
      download={button.download}
      target={button.newTab ? "_blank" : undefined}
      rel={button.newTab ? "noopener noreferrer" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "10px 22px",
        borderRadius: corner(theme, "8px"),
        fontFamily: theme.headingFont,
        fontSize: "15px",
        fontWeight: "600",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        textDecoration: "none",
        border: `1px solid ${primaryColor}`,
        background: button.filled
          ? primaryColor
          : hovered
            ? `${primaryColor}26`
            : "transparent",
        color: button.filled ? "#06101D" : theme.textColor,
        filter: button.filled && hovered ? "brightness(1.15)" : "none",
        transition: "background 0.2s ease, filter 0.2s ease",
      }}
    >
      {button.label}
    </a>
  );
}

/* ---------------- About Me ---------------- */

export function AboutPanel({ theme }) {
  return (
    <>
      <Slot theme={theme} style={{ marginBottom: "20px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "max-content 1fr",
            columnGap: "20px",
            rowGap: "8px",
            alignItems: "baseline",
          }}
        >
          {PROFILE.fields.map((field) => (
            <FieldRow key={field.label} label={field.label} theme={theme}>
              {field.value}
            </FieldRow>
          ))}
          <FieldRow label="Contact" theme={theme}>
            <TextLink href={`mailto:${PROFILE.email}`} theme={theme}>
              {PROFILE.email}
            </TextLink>
            {PROFILE.links.map((link) => (
              <span key={link.label}>
                {" · "}
                <TextLink href={link.href} theme={theme}>
                  {link.label}
                </TextLink>
              </span>
            ))}
          </FieldRow>
        </div>
      </Slot>

      <p style={{ color: bodyColor(theme), margin: "0 0 24px 0" }}>
        {PROFILE.bio}
      </p>

      {SKILL_GROUPS.map((group, i) => (
        <div
          key={group.title}
          style={{ marginBottom: i < SKILL_GROUPS.length - 1 ? "20px" : 0 }}
        >
          <Label
            theme={theme}
            style={{ color: `rgb(${group.rgb})`, marginBottom: "10px" }}
          >
            {group.title}
          </Label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {group.skills.map((skill) => (
              <span
                key={skill}
                style={{
                  background: `rgba(${group.rgb}, 0.14)`,
                  padding: "5px 12px",
                  borderRadius: corner(theme, "20px"),
                  fontSize: "14px",
                  color: `rgb(${group.rgb})`,
                  border: `1px solid rgba(${group.rgb}, 0.32)`,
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

/** One line of the form at the head of the file: its label, then its value. */
function FieldRow({ label, theme, children }) {
  return (
    <>
      <Label theme={theme}>{label}</Label>
      <div style={{ color: theme.textColor, overflowWrap: "anywhere" }}>
        {children}
      </div>
    </>
  );
}

/* ---------------- Work Experience ---------------- */

export function ExperiencePanel({ theme }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {EXPERIENCE.map((job) => (
        <Slot key={job.title} theme={theme}>
          <h3
            style={{
              margin: "0 0 4px 0",
              fontSize: "18px",
              color: theme.accentColor,
            }}
          >
            {job.title}
          </h3>
          <p style={{ color: MUTED, fontSize: "14px", margin: "0 0 10px 0" }}>
            {job.meta}
          </p>
          <ul
            style={{
              color: bodyColor(theme),
              paddingLeft: "20px",
              margin: 0,
              fontSize: "15px",
            }}
          >
            {job.bullets.map((bullet) => (
              <li key={bullet} style={{ marginBottom: "6px" }}>
                {bullet}
              </li>
            ))}
          </ul>
        </Slot>
      ))}
    </div>
  );
}

/* ---------------- Resume ---------------- */

export function ResumePanel({ theme }) {
  return (
    <>
      <Label theme={theme} style={{ marginBottom: "10px" }}>
        Education
      </Label>
      <Slot theme={theme} style={{ marginBottom: "24px" }}>
        <p style={{ color: theme.textColor, margin: "0 0 4px 0" }}>
          <strong>{EDUCATION.school}</strong>
        </p>
        <p style={{ color: MUTED, fontSize: "14px", margin: "0 0 10px 0" }}>
          {EDUCATION.degree}
        </p>
        <p style={{ color: bodyColor(theme), fontSize: "14px", margin: 0 }}>
          {EDUCATION.courses}
        </p>
      </Slot>

      <Label theme={theme} style={{ marginBottom: "10px" }}>
        Projects
      </Label>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        {RESUME_PROJECTS.map((project) => (
          <Slot key={project.name} theme={theme}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <strong style={{ color: theme.accentColor }}>{project.name}</strong>
              {project.link && (
                <span style={{ fontSize: "13px" }}>
                  <TextLink href={project.link.href} theme={theme}>
                    {project.link.text}
                  </TextLink>
                </span>
              )}
            </div>
            <p style={{ color: MUTED, fontSize: "13px", margin: "2px 0 6px 0" }}>
              {project.stack}
            </p>
            <p style={{ color: bodyColor(theme), fontSize: "14px", margin: 0 }}>
              {project.summary}
            </p>
          </Slot>
        ))}
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        {RESUME_BUTTONS.map((button) => (
          <FileButton key={button.label} button={button} theme={theme} />
        ))}
      </div>
    </>
  );
}

/* ---------------- Interests ---------------- */

// The things by the campfire, drawn in a few strokes on a 48 by 48 square.
const ICONS = {
  telescope: (
    <>
      <path d="M8 22 L34 9 L38 17 L12 30 Z" />
      <path d="M34 9 L40 6 L45 15 L38 17" />
      <path d="M23 26 L15 43 M23 26 L31 43 M23 26 L23 43" />
    </>
  ),
  console: (
    <>
      <rect x="4" y="14" width="40" height="20" rx="6" />
      <rect x="15" y="18" width="18" height="12" rx="1.5" />
      <path d="M9.5 21 V27 M6.5 24 H12.5" />
      <circle cx="38.5" cy="21.5" r="1.4" />
      <circle cx="38.5" cy="27" r="1.4" />
    </>
  ),
  cards: (
    <>
      <rect x="7" y="12" width="17" height="25" rx="2" transform="rotate(-14 15.5 24.5)" />
      <rect x="24" y="12" width="17" height="25" rx="2" transform="rotate(14 32.5 24.5)" />
      <rect x="15.5" y="9" width="17" height="25" rx="2" fill="#081222" />
      <circle cx="24" cy="21.5" r="4.5" />
    </>
  ),
};

function InterestIcon({ name, color }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="48"
      height="48"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      {ICONS[name]}
    </svg>
  );
}

export function InterestsPanel({ theme }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      {INTERESTS.map((interest) => (
        <Slot
          key={interest.name}
          theme={theme}
          style={{ display: "flex", alignItems: "center", gap: "18px" }}
        >
          <InterestIcon name={interest.icon} color={theme.primaryColor} />
          <div>
            <Label theme={theme} style={{ fontSize: "16px", marginBottom: "4px" }}>
              {interest.name}
            </Label>
            <p style={{ color: bodyColor(theme), margin: 0, fontSize: "15px" }}>
              {interest.line}
              {interest.link && (
                <>
                  {" "}
                  <TextLink href={interest.link.href} theme={theme}>
                    {interest.link.text}
                  </TextLink>
                </>
              )}
            </p>
          </div>
        </Slot>
      ))}
    </div>
  );
}
