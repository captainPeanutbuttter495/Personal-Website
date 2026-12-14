// src/shared/PlanetModal.jsx
import { useState } from "react";

import { closeModal } from "./modalStore";
import {
  DEFAULT_FONT,
  backdropColor,
  bevelButton,
  bevelPanel,
  bevelSlot,
  blueprintBlock,
  blueprintClose,
  blueprintPanel,
  blueprintRule,
  blueprintSlot,
  blueprintTag,
  blueprintTitle,
  bodyColor,
  corner,
  dialogButton,
  dialogClose,
  dialogMore,
  dialogPanel,
  dialogSlot,
  dialogTitle,
  dossierPanel,
  dossierSlot,
  dossierTitle,
  flatTitle,
  glowPanel,
  glowSlot,
  glowTitle,
  hubClose,
  hubCta,
  hubEyebrow,
  hubPanel,
  hubRule,
  hubSlot,
  hubTag,
  hubTitle,
  inkPanel,
  inkSlot,
  inkTitle,
  missionPatch,
  prismPanel,
  prismSlot,
  prismTitle,
  sealStamp,
  vitalsClose,
  vitalsDot,
  vitalsPanel,
  vitalsRule,
  vitalsSlot,
  vitalsTag,
  vitalsTitle,
} from "./themeStyle";

// Which renderer a panel uses. A panel can set `type` itself; otherwise the
// nav item id decides (the course pages rely on this).
const TYPE_BY_ID = {
  description: "overview",
  assignments: "cards",
  projects: "projects",
};

/**
 * Modal overlay that shows one panel of a planet's content.
 *
 * @param {Object} props.content - panels keyed by id; each has a title and
 *   optionally a type: "overview" | "cards" | "projects", or "custom" for a
 *   panel that draws itself: its `Body` component is given the theme
 * @param {Object} props.theme - Theme colors, plus the optional looks listed
 *   in themeStyle.js
 * @param {string|null} props.activePanel - id of the panel to show
 */
export default function PlanetModal({ content = {}, theme = {}, activePanel }) {
  if (!activePanel) return null;

  const {
    primaryColor = "#FFB7C5",
    backgroundColor = "#2D2B3A",
    secondaryBackground = "#1A1820",
    accentColor = "#FFD1DC",
  } = theme;

  const panelContent = content[activePanel];
  if (!panelContent) return null;

  const panelType = panelContent.type || TYPE_BY_ID[activePanel];
  const contentTheme = { ...theme, primaryColor, accentColor };
  const seal = sealStamp(theme);
  const patch = missionPatch(contentTheme);
  const dot = vitalsDot(contentTheme);
  const more = dialogMore(contentTheme);
  const eyebrow = hubEyebrow(contentTheme);
  const block = blueprintBlock(contentTheme);
  // Which sheet of the set this panel is: its place among the page's panels.
  const sheets = Object.keys(content);
  const sheet = `${sheets.indexOf(activePanel) + 1} of ${sheets.length}`;
  const closeRest =
    hubClose(contentTheme)?.background ??
    vitalsClose(contentTheme)?.background ??
    blueprintClose(contentTheme)?.background ??
    "rgba(255, 255, 255, 0.1)";

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: backdropColor(theme),
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        zIndex: 99999,
      }}
      onClick={closeModal}
    >
      <div
        style={{
          background: `linear-gradient(135deg, ${backgroundColor} 0%, ${secondaryBackground} 100%)`,
          borderRadius: corner(theme, "20px"),
          padding: "40px",
          maxWidth: "700px",
          width: "90%",
          maxHeight: "80vh",
          overflow: "auto",
          boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 60px ${primaryColor}20`,
          border: `1px solid ${primaryColor}30`,
          color: "#ffffff",
          fontFamily: theme.fontFamily ?? DEFAULT_FONT,
          ...bevelPanel(theme),
          ...glowPanel(theme),
          ...inkPanel(contentTheme),
          ...prismPanel(contentTheme),
          ...dossierPanel(contentTheme),
          ...dialogPanel(contentTheme),
          ...hubPanel(contentTheme),
          ...vitalsPanel(contentTheme),
          ...blueprintPanel(contentTheme),
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={theme.vitals ? "vitals-rule" : undefined}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            borderBottom: `1px solid ${primaryColor}40`,
            paddingBottom: "16px",
            ...hubRule(contentTheme),
            ...vitalsRule(contentTheme),
            ...blueprintRule(contentTheme),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            {seal && (
              <span aria-hidden="true" style={seal}>
                {theme.seal.text}
              </span>
            )}
            {patch && (
              <span aria-hidden="true" style={patch}>
                {theme.patch.text}
              </span>
            )}
            {dot && <span aria-hidden="true" className="vitals-dot" style={dot} />}
            <div>
              {eyebrow && <div style={eyebrow}>{theme.eyebrow}</div>}
              <h2
                style={{
                  margin: 0,
                  fontSize: "28px",
                  fontWeight: "600",
                  fontFamily: theme.headingFont,
                  ...(flatTitle(contentTheme) ??
                    glowTitle(contentTheme) ??
                    inkTitle(contentTheme) ??
                    prismTitle(contentTheme) ??
                    dossierTitle(contentTheme) ??
                    dialogTitle(contentTheme) ??
                    hubTitle(contentTheme) ??
                    vitalsTitle(contentTheme) ??
                    blueprintTitle(contentTheme) ?? {
                      background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }),
                }}
              >
                {panelContent.title}
              </h2>
            </div>
          </div>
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
              borderRadius: corner(theme, "50%"),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "background 0.2s ease",
              ...dialogClose(contentTheme),
              ...hubClose(contentTheme),
              ...vitalsClose(contentTheme),
              ...blueprintClose(contentTheme),
            }}
            onClick={(e) => {
              e.stopPropagation();
              closeModal();
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.background = `${primaryColor}40`)
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.background = closeRest)
            }
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ lineHeight: "1.7", fontSize: "16px" }}>
          {panelType === "overview" && (
            <OverviewContent data={panelContent} theme={contentTheme} />
          )}
          {panelType === "cards" && (
            <CardsContent data={panelContent} theme={contentTheme} />
          )}
          {panelType === "projects" && (
            <ProjectsContent data={panelContent} theme={contentTheme} />
          )}
          {panelType === "custom" && <panelContent.Body theme={contentTheme} />}
        </div>

        {more && (
          <div aria-hidden="true" className="dialog-more" style={more}>
            {"\u25BC"}
          </div>
        )}

        {block && (
          <div aria-hidden="true" style={block.row}>
            {[...theme.titleBlock, ["Sheet", sheet]].map(([label, value]) => (
              <div key={label} style={block.box}>
                <span style={block.label}>{label}</span>
                {value}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The link button under a panel's text or on a card.
 *
 * @param {boolean} props.lift - rise a little with a glow under the pointer
 * @param {Object} props.style - spacing and text size for where it is used
 */
function LinkButton({ href, theme, lift = false, style, children }) {
  const [hovered, setHovered] = useState(false);
  const blocky = bevelButton(theme, { hovered });
  const boxed = dialogButton(theme, { active: !hovered, hovered });
  const solid = hubCta(theme, { hovered });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "inline-block",
        borderRadius: corner(theme, "8px"),
        background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})`,
        color: "#1A1820",
        fontWeight: "600",
        fontFamily: theme.headingFont,
        textDecoration: "none",
        ...(lift && {
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          transform: hovered ? "translateY(-2px)" : "translateY(0)",
          boxShadow: hovered ? `0 4px 12px ${theme.primaryColor}40` : "none",
        }),
        ...style,
        // A blocky button keeps the theme's colours as its face and takes
        // only the outline and edges; it does not lift.
        ...(blocky && {
          border: blocky.border,
          boxShadow: blocky.boxShadow,
          transform: "none",
          filter: hovered ? "brightness(1.12)" : "none",
        }),
        // A dialog button is a menu item: filled in, and pale under the
        // pointer.
        ...boxed,
        // A hub button is one solid colour, and keeps the site's own size.
        ...solid,
      }}
    >
      {children}
    </a>
  );
}

// Content section components
function OverviewContent({ data, theme }) {
  const points = data.points || data.objectives;
  const pointsTitle = data.pointsTitle || "Learning Objectives";

  return (
    <>
      {data.overview && (
        <p
          style={{
            color: bodyColor(theme),
            marginBottom: "20px",
            whiteSpace: "pre-line",
          }}
        >
          {data.overview}
        </p>
      )}
      {points && (
        <>
          <h3
            style={{
              color: theme.primaryColor,
              marginBottom: "12px",
              fontFamily: theme.headingFont,
            }}
          >
            {pointsTitle}
          </h3>
          <ul style={{ color: bodyColor(theme), paddingLeft: "20px", margin: 0 }}>
            {points.map((obj, idx) => (
              <li key={idx} style={{ marginBottom: "8px" }}>
                {obj}
              </li>
            ))}
          </ul>
        </>
      )}
      {data.link && (
        <LinkButton
          href={data.link}
          theme={theme}
          style={{ marginTop: "20px", padding: "10px 20px", fontSize: "14px" }}
        >
          {data.linkLabel || "Learn more"}
        </LinkButton>
      )}
    </>
  );
}

function CardsContent({ data, theme }) {
  const items = data.items || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {items.length === 0 && (
        <p style={{ color: "#888", fontStyle: "italic" }}>Nothing here yet.</p>
      )}
      {items.map((assignment) => (
        <div
          key={assignment.id}
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            padding: "16px",
            borderRadius: corner(theme, "12px"),
            border: `1px solid ${theme.primaryColor}20`,
            ...bevelSlot(theme),
            ...glowSlot(theme),
            ...inkSlot(theme),
            ...prismSlot(theme),
            ...dossierSlot(theme),
            ...dialogSlot(theme),
            ...hubSlot(theme),
            ...vitalsSlot(theme),
            ...blueprintSlot(theme),
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <h4
              style={{
                margin: 0,
                color: theme.accentColor,
                fontFamily: theme.headingFont,
              }}
            >
              {assignment.title}
            </h4>
            {assignment.status && (
            <span
              style={{
                padding: "4px 12px",
                borderRadius: corner(theme, "20px"),
                fontSize: "12px",
                fontWeight: "500",
                fontFamily: theme.headingFont,
                background:
                  assignment.status === "completed"
                    ? "rgba(74, 222, 128, 0.2)"
                    : assignment.status === "in-progress"
                      ? "rgba(251, 191, 36, 0.2)"
                      : "rgba(156, 163, 175, 0.2)",
                color:
                  assignment.status === "completed"
                    ? "#4ade80"
                    : assignment.status === "in-progress"
                      ? "#fbbf24"
                      : "#9ca3af",
              }}
            >
              {assignment.status}
            </span>
            )}
          </div>
          <p style={{ color: bodyColor(theme), margin: 0, fontSize: "14px", whiteSpace: "pre-line" }}>
            {assignment.description}
          </p>
          {assignment.link && (
            <LinkButton
              href={assignment.link}
              theme={theme}
              style={{ marginTop: "12px", padding: "8px 16px", fontSize: "13px" }}
            >
              {assignment.linkLabel || "View Project"}
            </LinkButton>
          )}
        </div>
      ))}
    </div>
  );
}

function ProjectSection({ heading, body, theme }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <h5
        style={{
          margin: "0 0 4px 0",
          color: theme.primaryColor,
          fontSize: "13px",
          fontWeight: "600",
          fontFamily: theme.headingFont,
          textTransform: "uppercase",
          letterSpacing: "0.5px",
        }}
      >
        {heading}
      </h5>
      <p
        style={{
          color: bodyColor(theme),
          margin: 0,
          fontSize: "14px",
          whiteSpace: "pre-line",
        }}
      >
        {body}
      </p>
    </div>
  );
}

function ProjectsContent({ data, theme }) {
  const items = data.items || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {items.length === 0 && (
        <p style={{ color: "#888", fontStyle: "italic" }}>No projects yet.</p>
      )}
      {items.map((project) => (
        <div
          key={project.id}
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            padding: "20px",
            borderRadius: corner(theme, "12px"),
            border: `1px solid ${theme.primaryColor}20`,
            ...bevelSlot(theme),
            ...glowSlot(theme),
            ...inkSlot(theme),
            ...prismSlot(theme),
            ...dossierSlot(theme),
            ...dialogSlot(theme),
            ...hubSlot(theme),
            ...vitalsSlot(theme),
            ...blueprintSlot(theme),
          }}
        >
          <h4
            style={{
              margin: "0 0 8px 0",
              color: theme.accentColor,
              fontFamily: theme.headingFont,
            }}
          >
            {project.title}
          </h4>
          {project.introduction || project.motivation || project.design ? (
            <div style={{ marginBottom: "12px" }}>
              {project.introduction && (
                <ProjectSection heading="Introduction" body={project.introduction} theme={theme} />
              )}
              {project.motivation && (
                <ProjectSection heading="Motivation" body={project.motivation} theme={theme} />
              )}
              {project.design && (
                <ProjectSection heading="Design" body={project.design} theme={theme} />
              )}
            </div>
          ) : (
            <p
              style={{
                color: bodyColor(theme),
                marginBottom: "12px",
                fontSize: "14px",
                whiteSpace: "pre-line",
              }}
            >
              {project.description}
            </p>
          )}
          {project.technologies && project.technologies.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: project.link ? "16px" : "0" }}>
              {project.technologies.map((tech, idx) => (
                <span
                  key={idx}
                  style={{
                    background: `${theme.primaryColor}20`,
                    padding: "4px 12px",
                    borderRadius: corner(theme, "16px"),
                    fontSize: "12px",
                    fontFamily: theme.headingFont,
                    color: theme.primaryColor,
                    border: `1px solid ${theme.primaryColor}30`,
                    ...hubTag(theme),
                    ...vitalsTag(theme),
                    ...blueprintTag(theme),
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          {project.link && (
            <LinkButton
              href={project.link}
              theme={theme}
              lift
              style={{ padding: "10px 20px", fontSize: "14px" }}
            >
              {project.linkLabel || "View Live Demo"}
            </LinkButton>
          )}
        </div>
      ))}
    </div>
  );
}
