// src/planets/comp-467/page.jsx
import PlanetPage from "../../shared/PlanetPage";
import FaceSphere from "./FaceSphere";
import MonjoriBackground from "./MonjoriBackground";
import { COMP467_CONTENT, COMP467_THEME } from "./content";
import { SECTIONS } from "./sections";

export default function COMP467Page() {
  return (
    <PlanetPage
      content={COMP467_CONTENT}
      theme={COMP467_THEME}
      navItems={SECTIONS}
      background="#0a0a0f"
    >
      <MonjoriBackground />
      <ambientLight intensity={0.5} />
      <pointLight color="#ffffff" intensity={1.2} position={[5, 3, 8]} />
      <pointLight color="#F472B6" intensity={0.4} position={[-5, 0, 5]} />
      <FaceSphere
        position={[0, 0, 0]}
        radius={8}
        rotationSpeed={1.75}
        scale={[1, 1, 1]}
      />
    </PlanetPage>
  );
}
