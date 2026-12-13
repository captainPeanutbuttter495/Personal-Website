// src/planets/hsi-website/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import Starfield from "../../shared/Starfield";
import NetworkScene from "./NetworkScene";
import {
  HSI_WEBSITE_CONTENT,
  HSI_WEBSITE_THEME,
} from "./content";
import { SECTIONS } from "./sections";

export default function HSIWebsitePage() {
  return (
    <PlanetPage
      content={HSI_WEBSITE_CONTENT}
      theme={HSI_WEBSITE_THEME}
      navItems={SECTIONS}
      background="#030807"
    >
      <Starfield count={1500} />
      <NetworkScene color={HSI_WEBSITE_THEME.primaryColor} />
    </PlanetPage>
  );
}
