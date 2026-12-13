// src/planets/pokeshop/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import MeadowOverlay from "./MeadowOverlay";
import MeadowScene from "./MeadowScene";
import { POKESHOP_CONTENT, POKESHOP_THEME } from "./content";
import { SECTIONS } from "./sections";
import { CAMERA_FOV, CAMERA_POSITION } from "./tuning";
import "./meadow.css";

const CAMERA = {
  fov: CAMERA_FOV,
  near: 0.1,
  far: 1000,
  position: CAMERA_POSITION,
};

export default function PokeShopPage() {
  return (
    <PlanetPage
      content={POKESHOP_CONTENT}
      theme={POKESHOP_THEME}
      navItems={SECTIONS}
      camera={CAMERA}
      background="#05061A"
      overlay={<MeadowOverlay />}
    >
      <MeadowScene />
    </PlanetPage>
  );
}
