// src/planets/coaching-dashboard/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import Starfield from "../../shared/Starfield";
import LightningBackground from "./LightningBackground";
import {
  COACHING_DASHBOARD_CONTENT,
  COACHING_DASHBOARD_THEME,
  COACHING_DASHBOARD_NAV_ITEMS,
} from "./content";

export default function CoachingDashboardPage() {
  return (
    <PlanetPage
      content={COACHING_DASHBOARD_CONTENT}
      theme={COACHING_DASHBOARD_THEME}
      navItems={COACHING_DASHBOARD_NAV_ITEMS}
      background="#050810"
    >
      <Starfield count={1500} />
      <LightningBackground color={COACHING_DASHBOARD_THEME.primaryColor} />
    </PlanetPage>
  );
}
