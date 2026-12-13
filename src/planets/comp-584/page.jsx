// src/planets/comp-584/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import EndScene from "./EndScene";
import { COMP584_CONTENT, COMP584_THEME } from "./content";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION } from "./tuning";
import "./minecraft.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1000,
  position: CAMERA_POSITION,
};

// The sky's shader works on every pixel, so this page draws fewer of them on
// sharp screens than the others do.
const PIXEL_RATIO = [1, 1.5];

export default function COMP584Page() {
  return (
    <PlanetPage
      content={COMP584_CONTENT}
      theme={COMP584_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      dpr={PIXEL_RATIO}
    >
      <EndScene />
    </PlanetPage>
  );
}
