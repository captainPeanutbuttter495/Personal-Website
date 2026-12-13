// src/planets/comp-484/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import TripScene from "./TripScene";
import { COMP484_CONTENT, COMP484_THEME } from "./content";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION } from "./tuning";
import "./trip.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1000,
  position: CAMERA_POSITION,
};

// The whole picture is drawn over several times for the trails, the mirrors
// and the glow, so this page draws fewer pixels on sharp screens than most.
const PIXEL_RATIO = [1, 1.5];

export default function COMP484Page() {
  return (
    <PlanetPage
      content={COMP484_CONTENT}
      theme={COMP484_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      dpr={PIXEL_RATIO}
    >
      <TripScene />
    </PlanetPage>
  );
}
