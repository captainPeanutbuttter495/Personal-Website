// src/planets/challenge-platform/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import Starfield from "../../shared/Starfield";
import SummitScene from "./SummitScene";
import {
  CHALLENGE_PLATFORM_CONTENT,
  CHALLENGE_PLATFORM_THEME,
  CHALLENGE_PLATFORM_NAV_ITEMS,
} from "./content";

export default function ChallengePlatformPage() {
  return (
    <PlanetPage
      content={CHALLENGE_PLATFORM_CONTENT}
      theme={CHALLENGE_PLATFORM_THEME}
      navItems={CHALLENGE_PLATFORM_NAV_ITEMS}
      background="#080602"
    >
      <Starfield count={1500} />
      <SummitScene color={CHALLENGE_PLATFORM_THEME.primaryColor} />
    </PlanetPage>
  );
}
