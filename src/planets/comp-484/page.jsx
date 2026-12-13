// src/planets/comp-484/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import ParticleSpiral from "./ParticleSpiral";
import { COMP484_CONTENT, COMP484_THEME, COMP484_NAV_ITEMS } from "./content";

export default function COMP484Page() {
  return (
    <PlanetPage
      content={COMP484_CONTENT}
      theme={COMP484_THEME}
      navItems={COMP484_NAV_ITEMS}
      canvas={false} // ParticleSpiral owns its WebGPU canvas
    >
      <ParticleSpiral />
    </PlanetPage>
  );
}
