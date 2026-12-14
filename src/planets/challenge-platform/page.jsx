// src/planets/challenge-platform/page.jsx
import { useEffect, useMemo, useState } from "react";

import PlanetPage from "../../shared/PlanetPage";
import ShipyardScene from "./ShipyardScene";
import YardOverlay from "./YardOverlay";
import {
  CHALLENGE_PLATFORM_CONTENT,
  CHALLENGE_PLATFORM_THEME,
} from "./content";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION, COLORS, TAG_TIME } from "./tuning";
import { createYard } from "./yardState";
import "./yard.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1200,
  position: CAMERA_POSITION,
};

const ENTRY_SHOWN_FOR = 7000; // milliseconds a finished entry's steps stay lit

export default function ChallengePlatformPage() {
  // The scene's state: read and changed every frame by the scene, and told
  // to what is laid over it as things happen.
  const yard = useMemo(() => createYard(), []);

  // The part the pointer is on, and the one last clicked, which stays named
  // for a while (there is no pointer to rest on a touch screen).
  const [hovered, setHovered] = useState(null);
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    if (!picked) return undefined;
    const timer = setTimeout(() => setPicked(null), TAG_TIME * 1000);
    return () => clearTimeout(timer);
  }, [picked]);

  // What the scene reports as it happens: a plate going on the database
  // bay, the blueprint going up, a team's entry reaching its next step.
  const [plates, setPlates] = useState(yard.platesOn);
  const [drawing, setDrawing] = useState(yard.drawing);
  const [entry, setEntry] = useState(null);
  useEffect(() => {
    yard.onPlates = setPlates;
    yard.onDrawing = setDrawing;
    yard.onEntry = setEntry;
    return () => {
      yard.onPlates = null;
      yard.onDrawing = null;
      yard.onEntry = null;
    };
  }, [yard]);

  // Once an entry is home its steps stay lit for a while, then go out.
  useEffect(() => {
    if (!entry?.done) return undefined;
    const timer = setTimeout(() => setEntry(null), ENTRY_SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [entry]);

  return (
    <PlanetPage
      content={CHALLENGE_PLATFORM_CONTENT}
      theme={CHALLENGE_PLATFORM_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      background={COLORS.ground}
      overlay={
        <YardOverlay
          named={hovered ?? picked?.id ?? null}
          plates={plates}
          drawing={drawing}
          entry={entry}
        />
      }
    >
      <ShipyardScene
        yard={yard}
        onHover={setHovered}
        // A fresh object each time, so clicking the same part again starts
        // its time over.
        onPick={(id) => setPicked({ id })}
      />
    </PlanetPage>
  );
}
