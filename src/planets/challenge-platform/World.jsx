// src/planets/challenge-platform/World.jsx
// The amber world the yard is in orbit over. The sun is behind it, so most
// of what is seen is its night side, with the day coming over its far edge
// and a thin line of air along the limb. It turns very slowly. It is kept
// dim on purpose.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { NO_POINTER } from "./shared";
import {
  SUN_DIRECTION,
  WORLD_AIR,
  WORLD_AIR_STRENGTH,
  WORLD_BAND,
  WORLD_BRIGHTNESS,
  WORLD_DAY,
  WORLD_DUSK,
  WORLD_NIGHT,
  WORLD_RADIUS,
  WORLD_SPOT,
  WORLD_TURN_SPEED,
} from "./tuning";

const AIR_REACH = 1.022; // how far out the air goes, as a multiple of the radius

const VERTEX = /* glsl */ `
  varying vec3 vPlace, vNormal, vToCamera;

  void main() {
    vPlace = normalize(position);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vToCamera = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

function buildSurface(sun) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSun: { value: sun },
      uDay: { value: new THREE.Color(WORLD_DAY) },
      uNight: { value: new THREE.Color(WORLD_NIGHT) },
      uBand: { value: new THREE.Color(WORLD_BAND) },
      uAir: { value: new THREE.Color(WORLD_AIR) },
      uBright: { value: WORLD_BRIGHTNESS },
      uDusk: { value: Math.max(WORLD_DUSK, 0.01) },
      uAirStrength: { value: WORLD_AIR_STRENGTH },
    },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uDay, uNight, uBand, uAir;
      uniform float uBright, uAirStrength, uDusk;
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        vec3 normal = normalize(vNormal);
        float lit = smoothstep(-uDusk, uDusk, dot(normal, uSun));

        // Bands of cloud round it, a little uneven.
        float wobble = 0.03 * sin(vPlace.x * 7.0 + vPlace.z * 5.0)
          + 0.014 * sin(vPlace.z * 13.0 - vPlace.x * 4.0);
        float wide = 0.5 + 0.5 * sin((vPlace.y + wobble) * 24.0);
        float fine = 0.5 + 0.5 * sin((vPlace.y + wobble * 2.0) * 61.0);
        vec3 surface = mix(uBand, uDay, mix(wide, fine, 0.3));

        vec3 color = mix(uNight, surface * uBright, lit);

        // The air, seen edge-on along the limb. Clamped: a hair under 0
        // would make the power below not a number.
        float facing = clamp(dot(normal, normalize(vToCamera)), 0.0, 1.0);
        float rim = pow(1.0 - facing, 3.2);
        color += uAir * rim * uAirStrength * (0.2 + 0.8 * lit);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/** The glow just off the limb: brightest against the edge, gone at its own. */
function buildAir(sun) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSun: { value: sun },
      uAir: { value: new THREE.Color(WORLD_AIR) },
      uStrength: { value: WORLD_AIR_STRENGTH },
      // How steeply the far side of the shell faces away where it meets the
      // world's edge, which is where the glow is at its full strength.
      uEdge: { value: Math.sqrt(1 - (1 / AIR_REACH) ** 2) },
    },
    vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uAir;
      uniform float uStrength, uEdge;
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        vec3 normal = normalize(vNormal);
        // The inside of the shell's far half is what is seen.
        float away = max(-dot(normal, normalize(vToCamera)), 0.0);
        float glow = pow(clamp(away / uEdge, 0.0, 1.0), 2.4);
        float lit = smoothstep(-0.3, 0.3, dot(normal, uSun));
        gl_FragColor = vec4(uAir * glow * uStrength * (0.12 + 0.6 * lit), 1.0);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** @param {Object} props.yard - the scene's state */
export default function World({ yard }) {
  const ball = useRef();
  const sun = useMemo(() => new THREE.Vector3(...SUN_DIRECTION).normalize(), []);
  const surface = useMemo(() => buildSurface(sun), [sun]);
  const air = useMemo(() => buildAir(sun), [sun]);

  useEffect(
    () => () => {
      surface.dispose();
      air.dispose();
    },
    [surface, air],
  );

  useFrame(() => {
    if (!yard.still) ball.current.rotation.y = yard.time * WORLD_TURN_SPEED;
  });

  return (
    <group position={WORLD_SPOT} rotation={[0.22, 0, 0.14]}>
      <mesh ref={ball} material={surface} raycast={NO_POINTER}>
        <sphereGeometry args={[WORLD_RADIUS, 96, 64]} />
      </mesh>
      <mesh material={air} raycast={NO_POINTER}>
        <sphereGeometry args={[WORLD_RADIUS * AIR_REACH, 96, 64]} />
      </mesh>
    </group>
  );
}
