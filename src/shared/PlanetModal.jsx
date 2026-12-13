// src/shared/PlanetModal.jsx
import { closeModal } from "./modalStore";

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
 *   optionally a type: "overview" | "cards" | "projects"
 * @param {Object} props.theme - Theme colors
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
  const contentTheme = { primaryColor, accentColor };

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
        backgroundColor: "rgba(26, 24, 32, 0.9)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        zIndex: 99999,
      }}
      onClick={closeModal}
    >
      <div
        style={{
          background: `linear-gradient(135deg, ${backgroundColor} 0%, ${secondaryBackground} 100%)`,
          borderRadius: "20px",
          padding: "40px",
          maxWidth: "700px",
          width: "90%",
          maxHeight: "80vh",
          overflow: "auto",
          boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 60px ${primaryColor}20`,
          border: `1px solid ${primaryColor}30`,
          color: "#ffffff",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            borderBottom: `1px solid ${primaryColor}40`,
            paddingBottom: "16px",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "28px",
              fontWeight: "600",
              background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {panelContent.title}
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
              transition: "background 0.2s ease",
            }}
            onClick={(e) => {
              e.stopPropagation();
              closeModal();
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.background = `${primaryColor}40`)
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)")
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
        </div>
      </div>
    </div>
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
            color: "#d0d8e0",
            marginBottom: "20px",
            whiteSpace: "pre-line",
          }}
        >
          {data.overview}
        </p>
      )}
      {points && (
        <>
          <h3 style={{ color: theme.primaryColor, marginBottom: "12px" }}>
            {pointsTitle}
          </h3>
          <ul style={{ color: "#d0d8e0", paddingLeft: "20px", margin: 0 }}>
            {points.map((obj, idx) => (
              <li key={idx} style={{ marginBottom: "8px" }}>
                {obj}
              </li>
            ))}
          </ul>
        </>
      )}
      {data.link && (
        <a
          href={data.link}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            marginTop: "20px",
            padding: "10px 20px",
            borderRadius: "8px",
            background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})`,
            color: "#1A1820",
            fontWeight: "600",
            fontSize: "14px",
            textDecoration: "none",
          }}
        >
          {data.linkLabel || "Learn more"}
        </a>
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
            borderRadius: "12px",
            border: `1px solid ${theme.primaryColor}20`,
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
            <h4 style={{ margin: 0, color: theme.accentColor }}>
              {assignment.title}
            </h4>
            {assignment.status && (
            <span
              style={{
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: "500",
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
          <p style={{ color: "#d0d8e0", margin: 0, fontSize: "14px", whiteSpace: "pre-line" }}>
            {assignment.description}
          </p>
          {assignment.link && (
            <a
              href={assignment.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: "12px",
                padding: "8px 16px",
                borderRadius: "8px",
                background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})`,
                color: "#1A1820",
                fontWeight: "600",
                fontSize: "13px",
                textDecoration: "none",
              }}
            >
              {assignment.linkLabel || "View Project"}
            </a>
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
          textTransform: "uppercase",
          letterSpacing: "0.5px",
        }}
      >
        {heading}
      </h5>
      <p
        style={{
          color: "#d0d8e0",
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
            borderRadius: "12px",
            border: `1px solid ${theme.primaryColor}20`,
          }}
        >
          <h4 style={{ margin: "0 0 8px 0", color: theme.accentColor }}>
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
                color: "#d0d8e0",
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
                    borderRadius: "16px",
                    fontSize: "12px",
                    color: theme.primaryColor,
                    border: `1px solid ${theme.primaryColor}30`,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                padding: "10px 20px",
                borderRadius: "8px",
                background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})`,
                color: "#1A1820",
                fontWeight: "600",
                fontSize: "14px",
                textDecoration: "none",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = `0 4px 12px ${theme.primaryColor}40`;
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {project.linkLabel || "View Live Demo"}
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
