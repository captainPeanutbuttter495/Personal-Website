// src/planets/pokeshop/Hint.jsx
import { Billboard, Text } from "@react-three/drei";
import { Suspense } from "react";

import { HINT_COLOR, HINT_SIZE } from "./tuning";

/**
 * A few words shown over a thing, turned to face the camera. They wait for
 * the font to load; the scene does not wait for them.
 */
export default function Hint({ position, size = HINT_SIZE, color = HINT_COLOR, children }) {
  return (
    <Suspense fallback={null}>
      <Billboard position={position}>
        <Text
          fontSize={size}
          color={color}
          anchorX="center"
          anchorY="middle"
          outlineWidth={size * 0.06}
          outlineColor="black"
          renderOrder={20}
          material-depthTest={false}
          material-toneMapped={false}
        >
          {children}
        </Text>
      </Billboard>
    </Suspense>
  );
}
