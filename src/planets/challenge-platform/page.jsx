// src/planets/challenge-platform/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import Starfield from "../../shared/Starfield";
import SummitScene from "./SummitScene";
import {
  CHALLENGE_PLATFORM_CONTENT,
  CHALLENGE_PLATFORM_THEME,
} from "./content";
import { SECTIONS } from "./sections";

export default function ChallengePlatformPage() {
  return (
    <PlanetPage
      content={CHALLENGE_PLATFORM_CONTENT}
      theme={CHALLENGE_PLATFORM_THEME}
      navItems={SECTIONS}
      background="#080602"
    >
      <Starfield count={1500} />
      <SummitScene color={CHALLENGE_PLATFORM_THEME.primaryColor} />
    </PlanetPage>
  );
}
