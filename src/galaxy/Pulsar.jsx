// src/galaxy/Pulsar.jsx
// The pulsar's two jets. Both leave the core of the spiral galaxy below:
// one rises through the centre planet and fades out above it, the other
// goes straight down and fades out beneath the galaxy.
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import {
  PULSAR_BOTTOM,
  PULSAR_BRIGHTNESS,
  PULSAR_COLOR,
  PULSAR_CORE_COLOR,
  PULSAR_CORE_RADIUS,
  PULSAR_DOWN_END,
  PULSAR_PARTICLES,
  PULSAR_PULSE_SPEED,
  PULSAR_SPREAD,
  PULSAR_TOP,
} from "./tuning";

// Shared by both shaders: bright bands that travel along the jet, away from
// the galaxy core. `t` runs 0 (the base, at the core) to 1 (the tip).
const PULSE_GLSL = `
  float pulse(float t, float time, float speed) {
    float wave = sin(t * 18.0 - time * speed);
    return 0.25 + 0.75 * smoothstep(0.2, 1.0, wave);
  }
  // Fade in at the base, fade out towards the tip.
  float envelope(float t) {
    return smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.55, 1.0, t));
  }
`;

/** One jet, from `base` to `tip` (heights). The tip may be below the base. */
function Jet({ base, tip, tex }) {
  const middle = (base + tip) / 2;
  const height = Math.abs(tip - base);

  /* ---------- particles streaming along the jet ---------- */
  const particles = useMemo(() => {
    const count = PULSAR_PARTICLES;
    const position = new Float32Array(count * 3); // unused, three needs it
    const seed = new Float32Array(count * 4); // phase, angle, radius, speed
    const size = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      seed[i * 4] = Math.random();
      seed[i * 4 + 1] = Math.random();
      // squared: most particles hug the axis, a few drift wide
      seed[i * 4 + 2] = Math.random() ** 2;
      seed[i * 4 + 3] = 0.6 + Math.random() * 0.8;
      size[i] = 1.0 + Math.random() * 2.2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    // positions are computed in the shader, so the default bounds are wrong
    geometry.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, middle, 0),
      height,
    );

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: tex },
        uColor: { value: new THREE.Color(PULSAR_COLOR) },
        uBase: { value: base },
        uTip: { value: tip },
        uSpread: { value: PULSAR_SPREAD },
        uSpeed: { value: PULSAR_PULSE_SPEED },
        uBrightness: { value: PULSAR_BRIGHTNESS },
      },
      vertexShader: `
        attribute vec4 aSeed;
        attribute float aSize;
        uniform float uTime, uBase, uTip, uSpread, uSpeed;
        varying float vAlpha;
        ${PULSE_GLSL}
        void main() {
          // each particle loops from the base to the tip
          float t = fract(aSeed.x + uTime * 0.07 * aSeed.w);
          float y = mix(uBase, uTip, t);

          // a helix that opens up as it leaves the core
          float radius = aSeed.z * uSpread * mix(0.35, 1.0, t);
          float angle = aSeed.y * 6.2832 + t * 9.0 + uTime * 0.6;
          vec3 p = vec3(cos(angle) * radius, y, sin(angle) * radius);

          vAlpha = envelope(t) * pulse(t, uTime, uSpeed);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (220.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform vec3 uColor;
        uniform float uBrightness;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uTexture, gl_PointCoord);
          gl_FragColor = vec4(uColor * tex.rgb * uBrightness, tex.a * vAlpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return { geometry, material };
  }, [tex, base, middle, height, tip]);

  /* ---------- the solid beam down the middle ---------- */
  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(PULSAR_CORE_COLOR) },
          uSpeed: { value: PULSAR_PULSE_SPEED },
          uBrightness: { value: PULSAR_BRIGHTNESS },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uTime, uSpeed, uBrightness;
          varying vec2 vUv;
          varying vec3 vNormal;
          ${PULSE_GLSL}
          void main() {
            // brightest where the tube faces the camera, soft at its edges
            float facing = pow(abs(normalize(vNormal).z), 2.0);
            float a = facing * envelope(vUv.y) * pulse(vUv.y, uTime, uSpeed);
            gl_FragColor = vec4(uColor * uBrightness, a);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useFrame(({ clock }) => {
    particles.material.uniforms.uTime.value = clock.elapsedTime;
    coreMaterial.uniforms.uTime.value = clock.elapsedTime;
  });

  // No pointer handlers on purpose: clicks pass through to the planet.
  return (
    <>
      <points geometry={particles.geometry} material={particles.material} />
      {/* The tube's own bands run from its bottom to its top, so a jet that
          points down is turned over to keep them running base to tip. */}
      <mesh
        position={[0, middle, 0]}
        rotation={[tip < base ? Math.PI : 0, 0, 0]}
        material={coreMaterial}
      >
        <cylinderGeometry
          args={[PULSAR_CORE_RADIUS, PULSAR_CORE_RADIUS, height, 24, 1, true]}
        />
      </mesh>
    </>
  );
}

export default function Pulsar() {
  const tex = useMemo(() => createStarTexture(), []);

  return (
    <>
      <Jet base={PULSAR_BOTTOM} tip={PULSAR_TOP} tex={tex} />
      <Jet base={PULSAR_BOTTOM} tip={PULSAR_DOWN_END} tex={tex} />
    </>
  );
}
