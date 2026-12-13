// src/planets/smart-textile/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import SakuraScene from "./SakuraScene";
import { SMART_TEXTILE_CONTENT, SMART_TEXTILE_THEME } from "./content";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION } from "./tuning";
import "./sakura.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1000,
  position: CAMERA_POSITION,
};

// The pond draws the whole garden a second time for its mirror, so this page
// draws fewer pixels on sharp screens than most do.
const PIXEL_RATIO = [1, 1.5];

export default function SmartTextilePage() {
  return (
    <PlanetPage
      content={SMART_TEXTILE_CONTENT}
      theme={SMART_TEXTILE_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      dpr={PIXEL_RATIO}
    >
      <SakuraScene />
    </PlanetPage>
  );
}
