// src/planets/smart-textile/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import BlossomScene from "./BlossomScene";
import {
  SMART_TEXTILE_CONTENT,
  SMART_TEXTILE_THEME,
  SMART_TEXTILE_NAV_ITEMS,
} from "./content";

export default function SmartTextilePage() {
  return (
    <PlanetPage
      content={SMART_TEXTILE_CONTENT}
      theme={SMART_TEXTILE_THEME}
      navItems={SMART_TEXTILE_NAV_ITEMS}
      background="#1A1820"
    >
      <BlossomScene />
    </PlanetPage>
  );
}
