// src/planets/hsi-website/Backdrop.jsx
// What is behind the map: the ground it lies on (onyx, or parchment once the
// switch is thrown), a soft wash of two brand colours under the country,
// and, on the dark ground only, stars far off for when the camera is low.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { shared } from "./shared";
import {
  GROUND_DARK,
  GROUND_LIGHT,
  STAR_COUNT,
  STAR_COUNT_LOW,
  WASH_DARK,
  WASH_LIGHT,
  WASH_OPACITY_DARK,
  WASH_OPACITY_LIGHT,
  WASH_RADIUS,
} from "./tuning";

const groundDark = new THREE.Color(GROUND_DARK);
const groundLight = new THREE.Color(GROUND_LIGHT);

function buildWash() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBlend: shared.uBlend,
      uLeftDark: { value: new THREE.Color(WASH_DARK[0]) },
      uRightDark: { value: new THREE.Color(WASH_DARK[1]) },
      uLeftLight: { value: new THREE.Color(WASH_LIGHT[0]) },
      uRightLight: { value: new THREE.Color(WASH_LIGHT[1]) },
      uOpacityDark: { value: WASH_OPACITY_DARK },
      uOpacityLight: { value: WASH_OPACITY_LIGHT },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBlend, uOpacityDark, uOpacityLight;
      uniform vec3 uLeftDark, uRightDark, uLeftLight, uRightLight;
      varying vec2 vUv;

      void main() {
        // One colour to the west and the other to the east, fading to
        // nothing at the rim.
        float east = smoothstep(0.15, 0.85, vUv.x);
        vec3 left = mix(uLeftDark, uLeftLight, uBlend);
        vec3 right = mix(uRightDark, uRightLight, uBlend);
        float rim = 1.0 - smoothstep(0.0, 0.5, length(vUv - 0.5));
        float alpha = mix(uOpacityDark, uOpacityLight, uBlend) * rim * rim;
        gl_FragColor = vec4(mix(left, right, east), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

function buildStars(count) {
  const positions = new Float32Array(count * 3);
  const looks = new Float32Array(count * 2); // size, and where in its twinkle
  for (let i = 0; i < count; i++) {
    const radius = 700 + Math.random() * 500;
    const around = Math.random() * Math.PI * 2;
    const tilt = Math.acos(Math.random() * 2 - 1);
    positions[i * 3] = radius * Math.sin(tilt) * Math.cos(around);
    positions[i * 3 + 1] = radius * Math.cos(tilt);
    positions[i * 3 + 2] = radius * Math.sin(tilt) * Math.sin(around);
    looks[i * 2] = 1.2 + Math.random() * 2.2;
    looks[i * 2 + 1] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aLook", new THREE.BufferAttribute(looks, 2));

  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uBlend: shared.uBlend },
    vertexShader: /* glsl */ `
      attribute vec2 aLook;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vTwinkle = 0.7 + 0.3 * sin(uTime * 0.9 + aLook.y * 6.283);
        gl_PointSize = aLook.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBlend;
      varying float vTwinkle;
      void main() {
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.1, 0.5, edge);
        // The stars go out as the ground turns light.
        gl_FragColor = vec4(vec3(0.78, 0.85, 0.95) * vTwinkle, disc * (1.0 - uBlend));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return { geometry, material };
}

/** @param {boolean} props.low - fewer stars, for a small or struggling screen */
export default function Backdrop({ low }) {
  const scene = useThree((state) => state.scene);
  const ground = useMemo(() => new THREE.Color(GROUND_DARK), []);
  const wash = useMemo(() => buildWash(), []);
  const stars = useMemo(() => buildStars(low ? STAR_COUNT_LOW : STAR_COUNT), [low]);

  useEffect(() => {
    scene.background = ground;
    return () => {
      scene.background = null;
    };
  }, [scene, ground]);

  useEffect(() => () => wash.dispose(), [wash]);
  useEffect(
    () => () => {
      stars.geometry.dispose();
      stars.material.dispose();
    },
    [stars],
  );

  useFrame(() => {
    ground.lerpColors(groundDark, groundLight, shared.uBlend.value);
  });

  return (
    <>
      <points
        geometry={stars.geometry}
        material={stars.material}
        frustumCulled={false}
        raycast={() => null}
      />
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={-0.4}
        material={wash}
        raycast={() => null}
      >
        <circleGeometry args={[WASH_RADIUS, 64]} />
      </mesh>
    </>
  );
}
