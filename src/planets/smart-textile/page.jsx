// src/planets/smart-textile/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import BlossomScene from "./BlossomScene";
import {
  SMART_TEXTILE_CONTENT,
  SMART_TEXTILE_THEME,
} from "./content";
import { SECTIONS } from "./sections";

export default function SmartTextilePage() {
  return (
    <PlanetPage
      content={SMART_TEXTILE_CONTENT}
      theme={SMART_TEXTILE_THEME}
      navItems={SECTIONS}
      background="#1A1820"
    >
      <BlossomScene />
    </PlanetPage>
  );
}
