// src/planets/comp-467/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import MatrixScene from "./MatrixScene";
import { COMP467_CONTENT, COMP467_THEME } from "./content";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION } from "./tuning";
import "./matrix.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1000,
  position: CAMERA_POSITION,
};

// The rain is drawn over itself many times, so this page draws fewer pixels
// on sharp screens than most do.
const PIXEL_RATIO = [1, 1.5];

export default function COMP467Page() {
  return (
    <PlanetPage
      content={COMP467_CONTENT}
      theme={COMP467_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      dpr={PIXEL_RATIO}
    >
      <MatrixScene />
    </PlanetPage>
  );
}
