// src/galaxy/Moons.jsx
// The moons of one planet: a small glowing ball for each section of its page,
// in a lighter tint of the planet's colour. Their names show while the planet
// is focused, and clicking one then opens the page at that section.
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  LABEL_OUTLINE_OPACITY,
  LABEL_OUTLINE_WIDTH,
  MOON_BRIGHTNESS,
  MOON_HIT_SCALE,
  MOON_HOVER_BOOST,
  MOON_LABEL_FONT_SIZE,
  MOON_ORBIT_MAX,
  MOON_ORBIT_MIN,
  MOON_ORBIT_SPEED,
  MOON_ORBIT_TILT,
  MOON_PARTICLES,
  MOON_PARTICLE_SIZE,
  MOON_RADIUS,
  MOON_SPIN_SPEED,
  MOON_TINT,
} from "./tuning";

const WHITE = new THREE.Color("#ffffff");

/**
 * 0 to 1, always the same for the same text. The orbits are made from it, so
 * a planet's moons sit the same way on every visit.
 */
function seeded(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Stir the bits once more, so similar texts give unrelated numbers.
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** The ball of points every moon is drawn from. */
function buildMoonGeometry() {
  const positions = new Float32Array(MOON_PARTICLES * 3);
  const sizes = new Float32Array(MOON_PARTICLES);
  const phases = new Float32Array(MOON_PARTICLES);

  for (let i = 0; i < MOON_PARTICLES; i++) {
    // Evenly spread over the sphere.
    const y = 1 - (i / (MOON_PARTICLES - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = i * 2.39996323;

    positions[i * 3] = Math.cos(t) * r * MOON_RADIUS;
    positions[i * 3 + 1] = y * MOON_RADIUS;
    positions[i * 3 + 2] = Math.sin(t) * r * MOON_RADIUS;

    sizes[i] = MOON_PARTICLE_SIZE * (0.75 + Math.random() * 0.5);
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  return geometry;
}

function buildMoonMaterial(tex, color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: tex },
      uColor: { value: color },
      uBoost: { value: 1 },
    },
    vertexShader: `
      attribute float aSize, aPhase;
      uniform float uTime;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float twinkle = sin(uTime * 1.1 + aPhase * 6.283) * 0.3 + 1.0;
        gl_PointSize = aSize * twinkle * (220.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTexture;
      uniform vec3 uColor;
      uniform float uBoost;
      void main() {
        vec4 t = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(uColor * uBoost * t.rgb, t.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** Each section's orbit: how far out, how fast, where it starts, how it leans. */
function buildOrbits(planet) {
  const { sections } = planet;

  return sections.map((section, i) => {
    const key = `${planet.label}/${section.id}`;
    const spread = sections.length > 1 ? i / (sections.length - 1) : 0.5;
    const radius = MOON_ORBIT_MIN + spread * (MOON_ORBIT_MAX - MOON_ORBIT_MIN);
    const start = seeded(`${key}/start`) * Math.PI * 2;

    return {
      section,
      radius,
      start,
      // Where the moon is before the first frame (and stays, with motion off).
      home: [Math.cos(start) * radius, 0, Math.sin(start) * radius],
      // Farther moons go round more slowly, as real ones do.
      speed: MOON_ORBIT_SPEED * Math.pow(MOON_ORBIT_MIN / radius, 1.5),
      tilt: [
        (seeded(`${key}/tiltX`) * 2 - 1) * MOON_ORBIT_TILT,
        0,
        (seeded(`${key}/tiltZ`) * 2 - 1) * MOON_ORBIT_TILT,
      ],
    };
  });
}

export default function Moons({ planet, position, focused, onSelect, onOpen }) {
  const isFocused = focused === planet;
  const still = useMemo(() => prefersReducedMotion(), []);
  const tex = useMemo(() => createStarTexture(), []);
  const geometry = useMemo(() => buildMoonGeometry(), []);
  const orbits = useMemo(() => buildOrbits(planet), [planet]);

  const moonColor = useMemo(
    () =>
      new THREE.Color(planet.color)
        .lerp(WHITE, MOON_TINT)
        .multiplyScalar(MOON_BRIGHTNESS),
    [planet.color],
  );
  const labelColor = useMemo(
    () => `#${new THREE.Color(planet.color).lerp(WHITE, MOON_TINT).getHexString()}`,
    [planet.color],
  );
  const materials = useMemo(
    () => orbits.map(() => buildMoonMaterial(tex, moonColor)),
    [orbits, tex, moonColor],
  );

  // The section id of the moon under the pointer, or null.
  const [hovered, setHovered] = useState(null);
  const moonRefs = useRef([]);
  const ballRefs = useRef([]);
  // The moons' own clock: it stops while one is under the pointer, so the
  // moon holds still to be clicked.
  const orbitTime = useRef(0);

  useEffect(() => {
    materials.forEach((material, i) => {
      material.uniforms.uBoost.value =
        orbits[i].section.id === hovered ? MOON_HOVER_BOOST : 1;
    });
  }, [materials, orbits, hovered]);

  // If the moons go away mid-hover, do not leave the pointer cursor behind.
  useEffect(() => {
    return () => {
      document.body.style.cursor = "default";
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    materials.forEach((material) => {
      material.uniforms.uTime.value = time;
    });

    if (still) return;
    if (hovered === null) orbitTime.current += delta;

    orbits.forEach((orbit, i) => {
      const angle = orbit.start + orbitTime.current * orbit.speed;
      moonRefs.current[i]?.position.set(
        Math.cos(angle) * orbit.radius,
        0,
        Math.sin(angle) * orbit.radius,
      );
      if (ballRefs.current[i]) {
        ballRefs.current[i].rotation.y = time * MOON_SPIN_SPEED;
      }
    });
  });

  return (
    <group position={position}>
      {orbits.map((orbit, i) => {
        const { section } = orbit;
        const showLabel = isFocused || hovered === section.id;

        return (
          <group key={section.id} rotation={orbit.tilt}>
            <group
              ref={(node) => {
                moonRefs.current[i] = node;
              }}
              position={orbit.home}
            >
              <points
                ref={(node) => {
                  ballRefs.current[i] = node;
                }}
                geometry={geometry}
                material={materials[i]}
              />

              {/* The points are too fine to click, so this unseen ball takes
                  the pointer for them. */}
              <mesh
                visible={false}
                onPointerDown={(e) => {
                  // Keeps the press from reaching the backdrop, which would
                  // release the planet before the click lands.
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isFocused) onOpen?.(planet, section.id);
                  else onSelect?.(planet);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHovered(section.id);
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  setHovered((id) => (id === section.id ? null : id));
                  document.body.style.cursor = "default";
                }}
              >
                <sphereGeometry args={[MOON_RADIUS * MOON_HIT_SCALE, 12, 8]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>

              {showLabel && (
                <Billboard follow position={[0, MOON_RADIUS + 1.3, 0]}>
                  <Text
                    fontSize={MOON_LABEL_FONT_SIZE}
                    color={labelColor}
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0.05}
                    outlineWidth={LABEL_OUTLINE_WIDTH}
                    outlineOpacity={LABEL_OUTLINE_OPACITY}
                    outlineColor="black"
                    renderOrder={10} // over the pulsar jet, like the planet names
                  >
                    {section.label}
                  </Text>
                </Billboard>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
