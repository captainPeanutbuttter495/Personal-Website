// src/galaxy/PlanetSphere.jsx
import { Billboard, Text } from "@react-three/drei";
import { useState } from "react";

import {
  BILLBOARD_LOCK_X,
  BILLBOARD_LOCK_Y,
  BILLBOARD_LOCK_Z,
  LABEL_MAX_WIDTH,
  LABEL_OUTLINE_OPACITY,
  LABEL_OUTLINE_WIDTH,
} from "./tuning";
import PlanetBody from "./PlanetBody";

/**
 * One planet of the galaxy: its body, its name above it, and the hint shown
 * under the pointer. The body itself is PlanetBody.jsx.
 */
export default function PlanetSphere({
  planet,
  position,
  radius,
  particleCount,
  labelHeight,
  labelFontSize,
  onSelect,
  onOpen,
}) {
  const { label, color } = planet;
  const [hovered, setHovered] = useState(false);

  const handlers = {
    onClick: (e) => {
      e.stopPropagation();
      onSelect?.(planet);
    },
    onDoubleClick: (e) => {
      e.stopPropagation();
      onOpen?.(planet);
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "default";
    },
  };

  return (
    <group position={position}>
      <Billboard
        follow
        lockX={BILLBOARD_LOCK_X}
        lockY={BILLBOARD_LOCK_Y}
        lockZ={BILLBOARD_LOCK_Z}
        position={[0, labelHeight, 0]}
      >
        <Text
          fontSize={labelFontSize}
          color={color}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.05}
          maxWidth={LABEL_MAX_WIDTH}
          outlineWidth={LABEL_OUTLINE_WIDTH}
          outlineOpacity={LABEL_OUTLINE_OPACITY}
          outlineColor="black"
          renderOrder={10} // drawn after the pulsar jet so the name stays readable
        >
          {label}
        </Text>
      </Billboard>

      {hovered && (
        <Billboard follow position={[0, labelHeight + labelFontSize + 1.5, 0]}>
          <Text
            fontSize={labelFontSize * 0.7}
            color="#ffcc00"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.02}
            outlineColor="black"
          >
            double-click to open
          </Text>
        </Billboard>
      )}

      <PlanetBody
        planet={planet}
        radius={radius}
        particleCount={particleCount}
        handlers={handlers}
      />
    </group>
  );
}
