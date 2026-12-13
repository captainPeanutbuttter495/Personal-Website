// src/galaxy/SphereRing.jsx
import PlanetSphere from "./PlanetSphere";
import {
  LABEL_FONT_SIZE,
  LABEL_HEIGHT,
  SPHERE_PARTICLES,
  SPHERE_RADIUS,
} from "./tuning";

/** Planets spaced evenly on a circle around the centre. */
export default function SphereRing({ planets, radius, angleOffset = 0, onSelect }) {
  return planets.map((planet, i) => {
    const angle = angleOffset + (i / planets.length) * Math.PI * 2;

    return (
      <PlanetSphere
        key={planet.label}
        position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
        label={planet.label}
        color={planet.color}
        radius={SPHERE_RADIUS}
        particleCount={SPHERE_PARTICLES}
        labelHeight={LABEL_HEIGHT}
        labelFontSize={LABEL_FONT_SIZE}
        onSelect={onSelect}
        url={planet.url}
        route={planet.route}
      />
    );
  });
}
