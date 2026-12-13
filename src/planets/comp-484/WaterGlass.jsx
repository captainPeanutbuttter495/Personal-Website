// src/planets/comp-484/WaterGlass.jsx
// A glass of water floating at the lower right: the way back down. A click
// drinks it, tipping it a different way each time, and it slowly fills
// again.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Hint from "./Hint";
import {
  CLICK_SLOP,
  GLASS_BOB,
  GLASS_COLOR,
  GLASS_DRINK_TIME,
  GLASS_HEIGHT,
  GLASS_HINT,
  GLASS_RADIUS,
  GLASS_REFILL_TIME,
  GLASS_TIP,
  WATER_COLOR,
  WATER_LEVEL,
} from "./tuning";

const FOOT = 0.84; // the glass narrows to this share of its rim at the foot
const WATER_HEIGHT = GLASS_HEIGHT * WATER_LEVEL;
const HINT_PLACE = [0, GLASS_HEIGHT / 2 + 0.8, 0];

// Glass shows at its edges, where it is seen side-on, and hardly at all
// face-on.
const GLASS_VERTEX = /* glsl */ `
  varying vec3 vNormal, vToEye;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vToEye = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const GLASS_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uGlow;
  varying vec3 vNormal, vToEye;
  void main() {
    float edge = 1.0 - abs(dot(normalize(vNormal), normalize(vToEye)));
    gl_FragColor = vec4(uColor * (0.08 + 0.9 * edge * edge) * uGlow, 1.0);
  }
`;

/**
 * @param {Object} props.trip - the trip's state
 * @param {Array} props.position - where the glass floats
 * @param {number} props.scale
 * @param {boolean} props.still - no bobbing or tipping (reduced motion)
 * @param {Function} props.onDrink - the glass was clicked
 */
export default function WaterGlass({ trip, position, scale, still, onDrink }) {
  const ref = useRef();
  const water = useRef();
  const [hovered, setHovered] = useState(false);

  // The last drink: when, and which way the glass tipped.
  const drink = useRef({ at: -Infinity, side: 1, lean: 0 });
  const now = useRef(0);

  const glass = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(GLASS_COLOR) },
          uGlow: { value: 1 },
        },
        vertexShader: GLASS_VERTEX,
        fragmentShader: GLASS_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => glass.dispose(), [glass]);
  useEffect(() => () => (document.body.style.cursor = "default"), []);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    now.current = clock.elapsedTime;
    glass.uniforms.uGlow.value = hovered ? 1.7 : 1;

    // Out of the body, the glass is left behind.
    const here = 1 - trip.astral.out;
    group.visible = here > 0.02;
    group.scale.setScalar(scale * here);
    if (still) return;

    const t = clock.elapsedTime;
    group.position.y = position[1] + Math.sin(t * 1.1 + 2) * GLASS_BOB;

    // Tipped up and drained, set down again, then filling slowly.
    const age = t - drink.current.at;
    let tip = 0;
    let full = 1;
    if (age < GLASS_DRINK_TIME) {
      const part = age / GLASS_DRINK_TIME;
      tip = Math.sin(part * Math.PI);
      full = 1 - Math.min(1, part * 1.6);
    } else if (age < GLASS_DRINK_TIME + GLASS_REFILL_TIME) {
      full = (age - GLASS_DRINK_TIME) / GLASS_REFILL_TIME;
    }
    group.rotation.set(
      drink.current.lean * tip,
      t * 0.25,
      drink.current.side * GLASS_TIP * tip,
    );
    water.current.scale.y = Math.max(0.02, full);
    water.current.position.y =
      -GLASS_HEIGHT / 2 + (WATER_HEIGHT * water.current.scale.y) / 2 + 0.06;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* The glass itself: the wall, and a foot to stand on. */}
      <mesh material={glass}>
        <cylinderGeometry
          args={[GLASS_RADIUS, GLASS_RADIUS * FOOT, GLASS_HEIGHT, 40, 1, true]}
        />
      </mesh>
      <mesh
        material={glass}
        position={[0, -GLASS_HEIGHT / 2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[GLASS_RADIUS * FOOT, 40]} />
      </mesh>

      <mesh ref={water}>
        <cylinderGeometry
          args={[
            GLASS_RADIUS * 0.93,
            GLASS_RADIUS * FOOT * 0.93,
            WATER_HEIGHT,
            40,
          ]}
        />
        <meshBasicMaterial
          color={WATER_COLOR}
          transparent
          opacity={hovered ? 0.6 : 0.42}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* The glass is mostly gaps to a pointer, so this unseen one takes
          the click for it. */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          drink.current = {
            at: now.current,
            side: -drink.current.side, // the other way from last time
            lean: (Math.random() - 0.5) * 0.7,
          };
          onDrink();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <cylinderGeometry
          args={[GLASS_RADIUS * 1.15, GLASS_RADIUS * 1.15, GLASS_HEIGHT * 1.1, 12]}
        />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {hovered && <Hint position={HINT_PLACE}>{GLASS_HINT}</Hint>}
    </group>
  );
}
