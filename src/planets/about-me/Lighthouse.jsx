// src/planets/about-me/Lighthouse.jsx
// The lighthouse: the About Me panel. Its beam is the pulsar jet that rises
// through this planet in the galaxy, seen from the ground, and is the same
// colour. It turns slowly, and a click swings it round, a different way each
// time.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { PULSAR_COLOR, PULSAR_CORE_COLOR } from "../../galaxy/tuning";
import { openModal } from "../../shared/modalStore";
import Hint from "./Hint";
import { islandHeightAt } from "./islandShape";
import {
  LIGHTHOUSE_BAND_COLOR,
  LIGHTHOUSE_BEAM_LENGTH,
  LIGHTHOUSE_BEAM_STRENGTH,
  LIGHTHOUSE_BEAM_WIDTH,
  LIGHTHOUSE_LAMP_GLOW,
  LIGHTHOUSE_LIGHT,
  LIGHTHOUSE_ROOF_COLOR,
  LIGHTHOUSE_SPOT,
  LIGHTHOUSE_SWING_MAX,
  LIGHTHOUSE_SWING_MIN,
  LIGHTHOUSE_SWING_TIME,
  LIGHTHOUSE_TURN_SPEED,
  LIGHTHOUSE_WALL_COLOR,
  ROCK_COLOR,
} from "./tuning";
import { useThing } from "./useThing";

const [X, Z] = LIGHTHOUSE_SPOT;

// Heights above the foot of the tower.
const BASE_HEIGHT = 3;
const TOWER_HEIGHT = 34;
const TOWER_FOOT = 5.2; // the tower's radius at its foot
const TOWER_HEAD = 3.2; // and at its head
const GALLERY = BASE_HEIGHT + TOWER_HEIGHT; // the walkway round the lamp
const LAMP = GALLERY + 3.1; // the middle of the lamp
const TOP = GALLERY + 9.6;

/** The tower's radius at a height above its foot. */
function towerRadiusAt(height) {
  const up = (height - BASE_HEIGHT) / TOWER_HEIGHT;
  return TOWER_FOOT + (TOWER_HEAD - TOWER_FOOT) * up;
}

/** A painted band round the tower, between two heights. */
function Band({ from, to, material }) {
  return (
    <mesh material={material} position={[0, (from + to) / 2, 0]}>
      <cylinderGeometry
        args={[towerRadiusAt(to) + 0.06, towerRadiusAt(from) + 0.06, to - from, 14]}
      />
    </mesh>
  );
}

/**
 * One arm of the beam: a cone of light opening away from the lamp along +x,
 * brightest at the lamp and fading out along its length.
 */
function buildBeam() {
  const geometry = new THREE.CylinderGeometry(
    LIGHTHOUSE_BEAM_WIDTH,
    0.9,
    LIGHTHOUSE_BEAM_LENGTH,
    28,
    1,
    true,
  );
  // Its narrow end at the lamp, and lying along +x.
  geometry.translate(0, LIGHTHOUSE_BEAM_LENGTH / 2, 0);
  geometry.rotateZ(-Math.PI / 2);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(PULSAR_COLOR) },
      uStrength: { value: LIGHTHOUSE_BEAM_STRENGTH },
    },
    vertexShader: /* glsl */ `
      varying float vAlong;
      varying vec3 vNormal, vToEye;

      void main() {
        vAlong = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalMatrix * normal;
        vToEye = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uStrength;
      varying float vAlong;
      varying vec3 vNormal, vToEye;

      void main() {
        // Looked at through its middle the beam is thick with light; at its
        // edges there is little of it to look through.
        float through = abs(dot(normalize(vNormal), normalize(vToEye)));
        // The max matters: at the beam's far rim the sum can come out a hair
        // under 0, and a power of a negative number is not a number, which
        // the bloom would spread over the whole picture.
        float fade = pow(max(1.0 - vAlong, 0.0), 1.6);
        gl_FragColor = vec4(uColor * uStrength * fade * mix(0.15, 1.0, through), 1.0);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {boolean} props.still - the beam does not turn (reduced motion)
 */
export default function Lighthouse({ still = false }) {
  const beamRef = useRef();
  const lightRef = useRef();
  const targetRef = useRef();
  // The beam's turning: where it points, and the swing a click gave it.
  const turning = useRef({
    angle: Math.random() * Math.PI * 2,
    swing: 0, // radians per second, on top of the steady turn
    way: Math.random() < 0.5 ? 1 : -1, // which way the next swing goes
  });

  const beam = useMemo(() => buildBeam(), []);
  const looks = useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({
        color: LIGHTHOUSE_WALL_COLOR,
        roughness: 0.8,
        flatShading: true,
      }),
      band: new THREE.MeshStandardMaterial({
        color: LIGHTHOUSE_BAND_COLOR,
        roughness: 0.8,
        flatShading: true,
      }),
      roof: new THREE.MeshStandardMaterial({
        color: LIGHTHOUSE_ROOF_COLOR,
        roughness: 0.7,
        flatShading: true,
      }),
      stone: new THREE.MeshStandardMaterial({
        color: ROCK_COLOR,
        roughness: 0.95,
        flatShading: true,
      }),
      lamp: new THREE.MeshBasicMaterial({
        color: new THREE.Color(PULSAR_CORE_COLOR).multiplyScalar(
          LIGHTHOUSE_LAMP_GLOW,
        ),
      }),
    }),
    [],
  );

  useEffect(
    () => () => {
      beam.geometry.dispose();
      beam.material.dispose();
      for (const look of Object.values(looks)) look.dispose();
    },
    [beam, looks],
  );

  // The light the beam throws shines where the beam points.
  useEffect(() => {
    if (lightRef.current && targetRef.current) {
      lightRef.current.target = targetRef.current;
    }
  }, []);

  function swing() {
    if (still) return;
    const t = turning.current;
    // The other way from the last swing, and its own number of turns. A
    // swing that dies away over LIGHTHOUSE_SWING_TIME covers that many.
    const turns =
      LIGHTHOUSE_SWING_MIN +
      Math.random() * (LIGHTHOUSE_SWING_MAX - LIGHTHOUSE_SWING_MIN);
    t.way = -t.way;
    t.swing = (t.way * turns * Math.PI * 2 * 3) / LIGHTHOUSE_SWING_TIME;
  }

  const [hovered, handlers] = useThing({
    onClick: swing,
    onOpen: () => openModal("about"),
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = turning.current;

    if (!still) {
      t.swing *= Math.exp((-3 * dt) / LIGHTHOUSE_SWING_TIME);
      t.angle += (LIGHTHOUSE_TURN_SPEED + t.swing) * dt;
    }
    if (beamRef.current) beamRef.current.rotation.y = t.angle;
  });

  return (
    // Sunk a little, so its foot does not hover on the slope.
    <group position={[X, islandHeightAt(X, Z) - 0.8, Z]}>
      <group {...handlers}>
        {/* The stone foot, the tower and its two painted bands. */}
        <mesh material={looks.stone} position={[0, BASE_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[6.4, 7.6, BASE_HEIGHT, 10]} />
        </mesh>
        <mesh material={looks.wall} position={[0, BASE_HEIGHT + TOWER_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[TOWER_HEAD, TOWER_FOOT, TOWER_HEIGHT, 14]} />
        </mesh>
        <Band from={BASE_HEIGHT + 8} to={BASE_HEIGHT + 14} material={looks.band} />
        <Band from={BASE_HEIGHT + 22} to={BASE_HEIGHT + 28} material={looks.band} />

        {/* The door, facing the sea in front. */}
        <mesh material={looks.roof} position={[0, BASE_HEIGHT + 2.2, TOWER_FOOT - 0.15]}>
          <boxGeometry args={[2.2, 4.4, 0.5]} />
        </mesh>

        {/* The walkway and its rail. */}
        <mesh material={looks.roof} position={[0, GALLERY + 0.3, 0]}>
          <cylinderGeometry args={[4.9, 4.5, 0.7, 14]} />
        </mesh>
        <mesh material={looks.roof} position={[0, GALLERY + 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.7, 0.12, 6, 28]} />
        </mesh>

        {/* The lamp room and its roof. */}
        <mesh material={looks.lamp} position={[0, LAMP, 0]}>
          <cylinderGeometry args={[2.5, 2.5, 4.6, 12]} />
        </mesh>
        <mesh material={looks.roof} position={[0, GALLERY + 7, 0]}>
          <coneGeometry args={[3.5, 3.2, 12]} />
        </mesh>
        <mesh material={looks.roof} position={[0, TOP - 0.6, 0]}>
          <sphereGeometry args={[0.55, 10, 8]} />
        </mesh>
      </group>

      {/* The beam: two arms, one each way. The pointer passes through it. */}
      <group ref={beamRef} position={[0, LAMP, 0]}>
        <mesh geometry={beam.geometry} material={beam.material} raycast={() => null} />
        <mesh
          geometry={beam.geometry}
          material={beam.material}
          rotation={[0, Math.PI, 0]}
          raycast={() => null}
        />
        <spotLight
          ref={lightRef}
          color={PULSAR_COLOR}
          intensity={LIGHTHOUSE_LIGHT}
          angle={0.3}
          penumbra={0.7}
          distance={260}
          decay={2}
        />
        <object3D ref={targetRef} position={[40, -LAMP * 0.9, 0]} />
      </group>

      {hovered && (
        <Hint position={[0, TOP + 4, 0]}>
          {still
            ? "About Me · double-click to open"
            : "About Me · click to swing the beam, double-click to open"}
        </Hint>
      )}
    </group>
  );
}
