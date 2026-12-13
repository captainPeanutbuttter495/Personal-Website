// src/galaxy/BlackHoleBody.jsx
// A planet drawn as a small black hole instead of a ball of particles: a dark
// core, a tilted disk of particles swirling round it (hot and pale near the
// core, the planet's colour at the rim), and a thin bright ring that always
// faces the viewer, as bent light does round a real one. Used for the planet
// whose page is the End (COMP 584).
import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  BH_PLANET_CORE_RADIUS,
  BH_PLANET_DISK_INNER,
  BH_PLANET_DISK_OUTER,
  BH_PLANET_DISK_PARTICLES,
  BH_PLANET_DISK_THICKNESS,
  BH_PLANET_HALO_PARTICLES,
  BH_PLANET_HOT_COLOR,
  BH_PLANET_SPIN,
  BH_PLANET_TILT,
  PARTICLE_BRIGHTNESS,
  SPHERE_RADIUS,
} from "./tuning";

/** The swirling disk: each particle keeps its distance and goes round. */
function buildDisk(tex, color) {
  const count = BH_PLANET_DISK_PARTICLES;
  const positions = new Float32Array(count * 3);
  const orbits = new Float32Array(count * 3); // distance, starting angle, height
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const hot = new THREE.Color(BH_PLANET_HOT_COLOR);
  const rim = new THREE.Color(color);
  const mixed = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // More particles toward the inner edge, where the disk is brightest.
    const across = Math.pow(Math.random(), 1.6);
    const radius =
      BH_PLANET_DISK_INNER + across * (BH_PLANET_DISK_OUTER - BH_PLANET_DISK_INNER);
    const angle = Math.random() * Math.PI * 2;
    // Thin near the core, flaring a little toward the rim.
    const height =
      (Math.random() + Math.random() - 1) *
      BH_PLANET_DISK_THICKNESS *
      (0.4 + across);

    orbits[i * 3] = radius;
    orbits[i * 3 + 1] = angle;
    orbits[i * 3 + 2] = height;
    // Where it starts; the shader moves it from there.
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    mixed
      .copy(hot)
      .lerp(rim, Math.min(1, across * 1.6))
      .multiplyScalar(PARTICLE_BRIGHTNESS * (1.15 - 0.45 * across));
    colors[i * 3] = mixed.r;
    colors[i * 3 + 1] = mixed.g;
    colors[i * 3 + 2] = mixed.b;

    sizes[i] = 1.6 + Math.random() * 1.8;
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aOrbit", new THREE.BufferAttribute(orbits, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: tex },
      uSpin: { value: BH_PLANET_SPIN },
      uInner: { value: BH_PLANET_DISK_INNER },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aOrbit, aColor;
      attribute float aSize, aPhase;
      uniform float uTime, uSpin, uInner;
      varying vec3 vColor;

      void main() {
        // Inner particles go round faster, as anything in orbit does.
        float angle = aOrbit.y + uTime * uSpin * pow(uInner / aOrbit.x, 1.5);
        vec3 p = vec3(cos(angle) * aOrbit.x, aOrbit.z, sin(angle) * aOrbit.x);

        vColor = aColor;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        float twinkle = sin(uTime * 1.1 + aPhase * 6.283) * 0.3 + 1.0;
        gl_PointSize = aSize * twinkle * (220.0 * grown / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      varying vec3 vColor;

      void main() {
        vec4 t = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(vColor * t.rgb, t.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/** The thin ring of light hugging the core. */
function buildHalo(tex) {
  const count = BH_PLANET_HALO_PARTICLES;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = BH_PLANET_CORE_RADIUS * (1.08 + Math.random() * 0.14);
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = 0;
    sizes[i] = 1.2 + Math.random() * 1.2;
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: tex },
      uColor: {
        value: new THREE.Color(BH_PLANET_HOT_COLOR).multiplyScalar(
          PARTICLE_BRIGHTNESS,
        ),
      },
    },
    vertexShader: /* glsl */ `
      attribute float aSize, aPhase;
      uniform float uTime;

      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        float twinkle = sin(uTime * 1.6 + aPhase * 6.283) * 0.25 + 1.0;
        gl_PointSize = aSize * twinkle * (220.0 * grown / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      uniform vec3 uColor;

      void main() {
        vec4 t = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(uColor * t.rgb, t.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {string} props.color - the planet's colour, used for the disk's rim
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function BlackHoleBody({ color, handlers }) {
  const still = useMemo(() => prefersReducedMotion(), []);
  const tex = useMemo(() => createStarTexture(), []);
  const disk = useMemo(() => buildDisk(tex, color), [tex, color]);
  const halo = useMemo(() => buildHalo(tex), [tex]);

  useEffect(
    () => () => {
      disk.geometry.dispose();
      disk.material.dispose();
    },
    [disk],
  );
  useEffect(
    () => () => {
      halo.geometry.dispose();
      halo.material.dispose();
    },
    [halo],
  );

  useFrame(({ clock }) => {
    if (still) return;
    disk.material.uniforms.uTime.value = clock.elapsedTime;
    halo.material.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <>
      {/* The hole itself. A solid ball, so it stays dark and hides the part
          of the disk behind it. */}
      <mesh>
        <sphereGeometry args={[BH_PLANET_CORE_RADIUS, 32, 16]} />
        <meshBasicMaterial color="black" />
      </mesh>

      <Billboard follow>
        <points
          geometry={halo.geometry}
          material={halo.material}
          frustumCulled={false}
        />
      </Billboard>

      <group rotation={BH_PLANET_TILT}>
        <points
          geometry={disk.geometry}
          material={disk.material}
          frustumCulled={false}
        />
      </group>

      {/* The particles are too fine to click, so this unseen ball, the size
          of an ordinary planet, takes the pointer for them. */}
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[SPHERE_RADIUS, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
