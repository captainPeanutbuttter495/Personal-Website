// src/planets/hsi-website/page.jsx
import { useCallback, useEffect, useState } from "react";

import PlanetPage from "../../shared/PlanetPage";
import NetworkOverlay from "./NetworkOverlay";
import NetworkScene from "./NetworkScene";
import {
  HSI_WEBSITE_CONTENT,
  HSI_WEBSITE_THEME_DARK,
  HSI_WEBSITE_THEME_LIGHT,
} from "./content";
import { SECTIONS } from "./sections";
import {
  CAMERA_FOV,
  CAMERA_POSITION,
  GROUND_DARK,
  GROUND_LIGHT,
  TAG_TIME,
} from "./tuning";
import "./hub.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.5,
  far: 3000,
  position: CAMERA_POSITION,
};

export default function HSIWebsitePage() {
  // The switch over the map: the page opens dark, as the scene is built to
  // be seen, and turns light and back as the site itself does.
  const [light, setLight] = useState(false);

  // The campus the pointer is on, and the one last clicked, which stays
  // named for a while (there is no pointer to rest on a touch screen).
  const [hovered, setHovered] = useState(null);
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    if (!picked) return undefined;
    const timer = setTimeout(() => setPicked(null), TAG_TIME * 1000);
    return () => clearTimeout(timer);
  }, [picked]);

  // How many launches there have been, and how many campuses the last one
  // has reached so far: the numbers over the map count up with it.
  const [launch, setLaunch] = useState({ run: 0, reached: 0 });
  const onLaunch = useCallback(() => {
    setLaunch((last) => ({ run: last.run + 1, reached: last.reached }));
    setPicked({ place: "hub" });
  }, []);
  const onReach = useCallback((reached) => {
    setLaunch((last) => ({ ...last, reached }));
  }, []);
  const onPick = useCallback((campus) => setPicked({ place: campus }), []);

  return (
    <PlanetPage
      content={HSI_WEBSITE_CONTENT}
      theme={light ? HSI_WEBSITE_THEME_LIGHT : HSI_WEBSITE_THEME_DARK}
      navItems={SECTIONS}
      camera={CAMERA}
      background={light ? GROUND_LIGHT : GROUND_DARK}
      overlay={
        <NetworkOverlay
          light={light}
          onSwitch={() => setLight((on) => !on)}
          named={hovered ?? picked?.place ?? null}
          launch={launch}
        />
      }
    >
      <NetworkScene
        light={light}
        onHover={setHovered}
        onPick={onPick}
        onLaunch={onLaunch}
        onReach={onReach}
      />
    </PlanetPage>
  );
}
