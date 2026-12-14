// src/planets/challenge-platform/EntryLight.jsx
// A team's entry on its way through the station: a point of light with a
// tail behind it, in the team's colour. When the entry is submitted a
// second, smaller light leaves for the cargo dock by itself: the files,
// which do not go through the API.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { SIGNAL_COLORS, shared } from "./shared";
import { ENTRY_SIZE, ENTRY_TIME, ENTRY_TRAIL, ENTRY_TRAIL_LENGTH, UPLOAD_TIME } from "./tuning";

const UPLOAD_TRAIL = 10;
const SLOTS = ENTRY_TRAIL + UPLOAD_TRAIL;

function buildLight() {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(SLOTS * 3), 3);
  const power = new THREE.BufferAttribute(new Float32Array(SLOTS), 1); // 0 for a slot not in use
  position.setUsage(THREE.DynamicDrawUsage);
  power.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("aPower", power);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uSize: { value: ENTRY_SIZE },
      uColor: { value: new THREE.Color() },
    },
    vertexShader: /* glsl */ `
      attribute float aPower;
      uniform float uPixels, uSize;
      varying float vPower;

      void main() {
        vPower = aPower;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (0.3 + 0.7 * aPower) * uPixels / max(-mv.z, 0.1);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vPower;

      void main() {
        if (vPower <= 0.0) discard;
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.08, 0.5, edge);
        gl_FragColor = vec4(uColor * disc * vPower * 1.7, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false, // seen through the hub and the sockets it passes inside
  });

  return { geometry, material };
}

const spot = new THREE.Vector3(); // scratch

/** @param {Object} props.yard - the scene's state */
export default function EntryLight({ yard }) {
  const light = useMemo(() => buildLight(), []);

  useEffect(
    () => () => {
      light.geometry.dispose();
      light.material.dispose();
    },
    [light],
  );

  useFrame(() => {
    const position = light.geometry.attributes.position;
    const power = light.geometry.attributes.aPower;
    const { entry } = yard;

    if (!entry) {
      if (power.getX(0) !== 0) {
        power.array.fill(0);
        power.needsUpdate = true;
      }
      return;
    }

    light.material.uniforms.uColor.value.copy(SIGNAL_COLORS[entry.tint]);
    const strength = yard.entryPower();

    // The head, and behind it where it was a moment ago, and before that.
    const gap = (ENTRY_TRAIL_LENGTH * ENTRY_TIME) / ENTRY_TRAIL;
    for (let k = 0; k < ENTRY_TRAIL; k++) {
      yard.entryPlace(spot, k * gap);
      position.setXYZ(k, spot.x, spot.y, spot.z);
      const fade = 1 - k / ENTRY_TRAIL;
      power.setX(k, strength * (k === 0 ? 1 : 0.55 * fade * fade));
    }

    const uploadGap = (UPLOAD_TIME * 0.22) / UPLOAD_TRAIL;
    for (let k = 0; k < UPLOAD_TRAIL; k++) {
      const slot = ENTRY_TRAIL + k;
      const there = yard.uploadPlace(spot, k * uploadGap);
      if (!there) {
        power.setX(slot, 0);
        continue;
      }
      position.setXYZ(slot, spot.x, spot.y, spot.z);
      const fade = 1 - k / UPLOAD_TRAIL;
      power.setX(slot, k === 0 ? 0.7 : 0.4 * fade * fade);
    }

    position.needsUpdate = true;
    power.needsUpdate = true;
  });

  return (
    <points
      geometry={light.geometry}
      material={light.material}
      frustumCulled={false}
      renderOrder={5}
      raycast={() => null}
    />
  );
}
