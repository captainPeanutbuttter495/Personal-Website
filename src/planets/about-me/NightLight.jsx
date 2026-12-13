// src/planets/about-me/NightLight.jsx
// The light of the night: cool light from the moon, and a soft blue light
// from the whole sky. The fire, the lighthouse and the rocket add their own.
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

import { MOON_DIRECTION } from "./skyDirection";
import {
  AMBIENT,
  EXPOSURE,
  GROUND_LIGHT,
  MOONLIGHT_COLOR,
  MOONLIGHT_INTENSITY,
  SKY_LIGHT,
} from "./tuning";

// The moon's light falls on the island from where the moon is.
const MOONLIGHT_POSITION = MOON_DIRECTION.clone().multiplyScalar(100).toArray();

export default function NightLight() {
  const gl = useThree((state) => state.gl);

  // How bright the whole picture is. Put back on the way out, so the next
  // page does not get this one's.
  useEffect(() => {
    gl.toneMappingExposure = EXPOSURE;
    return () => {
      gl.toneMappingExposure = 1;
    };
  }, [gl]);

  return (
    <>
      <hemisphereLight args={[SKY_LIGHT, GROUND_LIGHT, AMBIENT]} />
      <directionalLight
        color={MOONLIGHT_COLOR}
        intensity={MOONLIGHT_INTENSITY}
        position={MOONLIGHT_POSITION}
      />
    </>
  );
}
