// src/galaxy/WarpStreaks.jsx
// The streaks of a warp jump: a tube of lines around the line of sight that
// rush past the camera and stretch as the jump builds. Hidden when no warp
// is running.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { randomStarColor, STAR_COLORS } from "../shared/starColors";
import { useWarpProgress } from "./useWarpProgress";
import {
  WARP_STREAK_BRIGHTNESS,
  WARP_STREAK_COUNT,
  WARP_STREAK_LENGTH,
  WARP_STREAK_SPEED,
  WARP_TUNNEL_DEPTH,
  WARP_TUNNEL_INNER,
  WARP_TUNNEL_OUTER,
} from "./tuning";

const MAX_SPEED_FACTOR = 1.3;

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function WarpStreaks({ warp }) {
  const ref = useRef();
  const travel = useRef(0);
  const progress = useWarpProgress(warp);

  const { geometry, material } = useMemo(() => {
    // Two vertices per streak: the head (aEnd 0) and the tail (aEnd 1).
    const vertices = WARP_STREAK_COUNT * 2;
    const position = new Float32Array(vertices * 3);
    const color = new Float32Array(vertices * 3);
    const end = new Float32Array(vertices);
    const seed = new Float32Array(vertices);
    const speed = new Float32Array(vertices);

    for (let i = 0; i < WARP_STREAK_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      // sqrt spreads the streaks evenly over the tube's cross-section
      const radius = THREE.MathUtils.lerp(
        WARP_TUNNEL_INNER,
        WARP_TUNNEL_OUTER,
        Math.sqrt(Math.random()),
      );
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      let col = randomStarColor();
      if (col === STAR_COLORS.dark) col = STAR_COLORS.bright;

      const streakSeed = Math.random();
      const streakSpeed = THREE.MathUtils.lerp(
        0.6,
        MAX_SPEED_FACTOR,
        Math.random(),
      );

      for (let v = 0; v < 2; v++) {
        const j = i * 2 + v;
        position[j * 3] = x;
        position[j * 3 + 1] = y;
        position[j * 3 + 2] = 0; // z is worked out in the shader
        color[j * 3] = col.r * WARP_STREAK_BRIGHTNESS;
        color[j * 3 + 1] = col.g * WARP_STREAK_BRIGHTNESS;
        color[j * 3 + 2] = col.b * WARP_STREAK_BRIGHTNESS;
        end[j] = v;
        seed[j] = streakSeed;
        speed[j] = streakSpeed;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(end, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTravel: { value: 0 },
        uStretch: { value: 0 },
        uOpacity: { value: 0 },
        uDepth: { value: WARP_TUNNEL_DEPTH },
        // Heads run on past the camera by the longest tail, so a streak is
        // fully behind the camera before it wraps round to the far end.
        uLoop: {
          value: WARP_TUNNEL_DEPTH + WARP_STREAK_LENGTH * MAX_SPEED_FACTOR,
        },
      },
      vertexShader: `
        attribute float aEnd, aSeed, aSpeed;
        attribute vec3 aColor;
        uniform float uTravel, uStretch, uOpacity, uDepth, uLoop;
        varying vec3 vColor;
        varying float vAlpha;
        void main(){
          // The streaks sit in camera space: -z is straight ahead.
          float along = mod(aSeed * uLoop + uTravel * aSpeed, uLoop);
          float z = -uDepth + along - aEnd * uStretch * aSpeed;
          float farFade = smoothstep(0.0, 0.25, along / uDepth);
          vColor = aColor;
          vAlpha = uOpacity * farFade * (1.0 - aEnd * 0.85);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, z, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main(){
          gl_FragColor = vec4(vColor, vAlpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });

    return { geometry: geo, material: mat };
  }, []);

  useFrame(({ camera, clock }, delta) => {
    const lines = ref.current;
    if (!lines) return;

    if (!warp) {
      lines.visible = false;
      return;
    }

    // "out" builds from nothing to full warp, "in" winds back down.
    const p = progress(clock);
    const strength = warp.phase === "out" ? p : 1 - p;

    travel.current += delta * WARP_STREAK_SPEED * (0.15 + strength);

    const { uniforms } = lines.material;
    uniforms.uTravel.value = travel.current;
    uniforms.uStretch.value = WARP_STREAK_LENGTH * strength * strength;
    uniforms.uOpacity.value = smoothstep(0, 0.25, strength);

    // Ride along with the camera.
    lines.position.copy(camera.position);
    lines.quaternion.copy(camera.quaternion);
    lines.visible = true;
  });

  return (
    <lineSegments
      ref={ref}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      visible={false}
      renderOrder={20}
    />
  );
}
