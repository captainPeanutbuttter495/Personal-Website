// src/planets/about-me/page.jsx
import { useMemo, useState } from "react";

import { openPlanet } from "../../galaxy/openPlanet";
import PlanetPage from "../../shared/PlanetPage";
import { navigateTo } from "../../shared/navigate";
import { prefersReducedMotion, setArrivalColor } from "../../shared/warp";
import HomeWorldOverlay from "./HomeWorldOverlay";
import HomeWorldScene from "./HomeWorldScene";
import { ABOUT_ME_THEME } from "./content";
import {
  AboutPanel,
  ExperiencePanel,
  InterestsPanel,
  ResumePanel,
} from "./panels";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION } from "./tuning";
import "./home-world.css";

// The panels draw themselves (panels.jsx), from what content.js says.
const CONTENT = {
  about: { type: "custom", title: "About Me", Body: AboutPanel },
  experience: { type: "custom", title: "Work Experience", Body: ExperiencePanel },
  resume: { type: "custom", title: "Resume", Body: ResumePanel },
  interests: { type: "custom", title: "Interests", Body: InterestsPanel },
};

// The sky is very far off, so the camera sees a long way.
const CAMERA = {
  fov: CAMERA_FOV,
  near: 2,
  far: 20000,
  position: CAMERA_POSITION,
};

// The sea draws the whole scene a second time for its mirror, so this page
// draws fewer pixels on sharp screens than most do.
const PIXEL_RATIO = [1, 1.5];

export default function AboutMePage() {
  const still = useMemo(() => prefersReducedMotion(), []);
  // The planet being flown to, once one in the sky has been clicked.
  const [departing, setDeparting] = useState(null);

  function depart(planet) {
    if (departing) return;

    // A planet with a site of its own opens in a new tab. With motion kept
    // down there is no flight: the page just opens.
    if (!planet.route || still) {
      openPlanet(planet);
      return;
    }

    // Fetch the page while the camera flies.
    planet.load?.().catch(() => {});
    setDeparting(planet);
  }

  function arrive() {
    // The planet's page appears out of the flash this page ends on.
    setArrivalColor(departing.color);
    navigateTo(departing.route);
  }

  return (
    <PlanetPage
      content={CONTENT}
      theme={ABOUT_ME_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      dpr={PIXEL_RATIO}
      overlay={
        <HomeWorldOverlay still={still} departing={departing} onDeparted={arrive} />
      }
    >
      <HomeWorldScene departing={departing} onDepart={depart} />
    </PlanetPage>
  );
}
