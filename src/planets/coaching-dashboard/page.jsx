// src/planets/coaching-dashboard/page.jsx
import { useEffect, useMemo, useState } from "react";

import PlanetPage from "../../shared/PlanetPage";
import CourtScene from "./CourtScene";
import LabOverlay from "./LabOverlay";
import {
  COACHING_DASHBOARD_CONTENT,
  COACHING_DASHBOARD_THEME,
} from "./content";
import { createLab } from "./labState";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION, COLORS, TAG_TIME } from "./tuning";
import "./lab.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1200,
  position: CAMERA_POSITION,
};

export default function CoachingDashboardPage() {
  // The scene's state: read and changed every frame by the scene, and looked
  // at a few times a second by what is laid over it.
  const lab = useMemo(() => createLab(), []);

  // The station the pointer is on, and the one last clicked, which stays
  // named for a while (there is no pointer to rest on a touch screen).
  const [hovered, setHovered] = useState(null);
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    if (!picked) return undefined;
    const timer = setTimeout(() => setPicked(null), TAG_TIME * 1000);
    return () => clearTimeout(timer);
  }, [picked]);

  // What the scene reports as it happens: a note from the core, another day
  // of data arriving, the scoreboard moving on to another vital.
  const [note, setNote] = useState(null);
  const [days, setDays] = useState(lab.days);
  const [vital, setVital] = useState(lab.vital);
  useEffect(() => {
    let written = 0;
    // Each note is numbered, so one worded like the last still types afresh.
    lab.onNote = (next) => setNote({ ...next, id: ++written });
    lab.onDays = setDays;
    lab.onVital = setVital;
    return () => {
      lab.onNote = null;
      lab.onDays = null;
      lab.onVital = null;
    };
  }, [lab]);

  return (
    <PlanetPage
      content={COACHING_DASHBOARD_CONTENT}
      theme={COACHING_DASHBOARD_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      background={COLORS.ground}
      overlay={
        <LabOverlay
          lab={lab}
          named={hovered ?? picked?.id ?? null}
          note={note}
          days={days}
          vital={vital}
        />
      }
    >
      <CourtScene
        lab={lab}
        onHover={setHovered}
        // A fresh object each time, so clicking the same station again
        // starts its time over.
        onPick={(id) => setPicked({ id })}
      />
    </PlanetPage>
  );
}
