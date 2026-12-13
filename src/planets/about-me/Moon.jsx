// src/planets/about-me/Moon.jsx
// The moon, with a soft ring of light round it. It hangs to one side of the
// sky, over the sea, and is mirrored in it.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { createMoonTexture } from "../../shared/moonTexture";
import { MOON_DIRECTION } from "./skyDirection";
import {
  MOON_BRIGHTNESS,
  MOON_COLOR,
  MOON_HALO_COLOR,
  MOON_HALO_SIZE,
  MOON_HALO_STRENGTH,
  MOON_SIZE,
} from "./tuning";

// From the middle of the island: inside the sky, and outside everything on
// the sea.
const MOON_DISTANCE = 4000;
const MOON_RADIUS =
  Math.tan(THREE.MathUtils.degToRad(MOON_SIZE)) * MOON_DISTANCE;
const MOON_POSITION = MOON_DIRECTION.clone().multiplyScalar(MOON_DISTANCE);
// The halo hangs just behind the moon, so the disc covers its middle.
const HALO_POSITION = MOON_DIRECTION.clone().multiplyScalar(MOON_DISTANCE + 10);

const faceOrigin = (object) => object.lookAt(0, 0, 0);

function buildMoon() {
  const texture = createMoonTexture();
  const disc = new THREE.MeshBasicMaterial({
    map: texture,
    color: new THREE.Color(MOON_COLOR).multiplyScalar(MOON_BRIGHTNESS),
    fog: false,
  });

  const halo = new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color(MOON_HALO_COLOR).multiplyScalar(
          MOON_HALO_STRENGTH,
        ),
      },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec2 vUv;

      void main() {
        float fromCentre = length(vUv - 0.5) * 2.0;
        float glow = pow(max(1.0 - fromCentre, 0.0), 2.6);
        gl_FragColor = vec4(uColor * glow, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { texture, disc, halo };
}

export default function Moon() {
  const moon = useMemo(() => buildMoon(), []);

  useEffect(
    () => () => {
      moon.texture.dispose();
      moon.disc.dispose();
      moon.halo.dispose();
    },
    [moon],
  );

  return (
    <>
      <mesh position={MOON_POSITION} material={moon.disc} onUpdate={faceOrigin}>
        <circleGeometry args={[MOON_RADIUS, 64]} />
      </mesh>
      <mesh position={HALO_POSITION} material={moon.halo} onUpdate={faceOrigin}>
        <planeGeometry
          args={[MOON_RADIUS * MOON_HALO_SIZE * 2, MOON_RADIUS * MOON_HALO_SIZE * 2]}
        />
      </mesh>
    </>
  );
}
