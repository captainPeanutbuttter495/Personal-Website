// src/planets/coaching-dashboard/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import Starfield from "../../shared/Starfield";
import LightningBackground from "./LightningBackground";
import {
  COACHING_DASHBOARD_CONTENT,
  COACHING_DASHBOARD_THEME,
} from "./content";
import { SECTIONS } from "./sections";

export default function CoachingDashboardPage() {
  return (
    <PlanetPage
      content={COACHING_DASHBOARD_CONTENT}
      theme={COACHING_DASHBOARD_THEME}
      navItems={SECTIONS}
      background="#050810"
    >
      <Starfield count={1500} />
      <LightningBackground color={COACHING_DASHBOARD_THEME.primaryColor} />
    </PlanetPage>
  );
}
