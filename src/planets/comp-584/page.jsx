// src/planets/comp-584/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import SaturnScene from "./SaturnScene";
import { COMP584_CONTENT, COMP584_THEME, COMP584_NAV_ITEMS } from "./content";

const CAMERA = { fov: 60, near: 0.1, far: 1000, position: [0, 1, 5] };

export default function COMP584Page() {
  return (
    <PlanetPage
      content={COMP584_CONTENT}
      theme={COMP584_THEME}
      navItems={COMP584_NAV_ITEMS}
      camera={CAMERA}
    >
      <SaturnScene />
    </PlanetPage>
  );
}
