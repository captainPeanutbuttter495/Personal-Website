// src/planets/smart-textile/SakuraTree.jsx
// The cherry tree: dark wood and a crown of petals. The crown's glow beats
// like a heart, out from the trunk to the tips, and a click on the tree
// sends a gust of wind through it. Where everything goes is worked out in
// treeLayout.js.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import Hint from "./Hint";
import {
  PETAL_FRAGMENT,
  TURN_GLSL,
  createPetalGeometry,
} from "./petalShader";
import {
  BARK_COLOR,
  BLOSSOM_BRIGHTNESS,
  BLOSSOM_COUNT,
  BLOSSOM_COUNT_LOW,
  BLOSSOM_FLUTTER,
  CLICK_SLOP,
  GUST_SHAKE,
  HEARTBEAT_BPM,
  HEARTBEAT_STRENGTH,
  HEARTBEAT_TRAVEL,
  TREE_TRUNK_LENGTH,
  TREE_TRUNK_RADIUS,
} from "./tuning";

const UP = new THREE.Vector3(0, 1, 0);
const WHOLE = new THREE.Vector3(1, 1, 1);

/** Trunk and branches as one mesh: a tapering tube for every piece. */
function buildWood(pieces) {
  const parts = [];
  const along = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const place = new THREE.Matrix4();

  for (const { from, to, radiusFrom, radiusTo } of pieces) {
    along.subVectors(to, from);
    const length = along.length();

    const tube = new THREE.CylinderGeometry(radiusTo, radiusFrom, length, 7, 1, true);
    tube.translate(0, length / 2, 0);
    turn.setFromUnitVectors(UP, along.normalize());
    tube.applyMatrix4(place.compose(from, turn, WHOLE));
    parts.push(tube);

    // A ball at the far end fills the gap where the next piece turns away.
    const knuckle = new THREE.SphereGeometry(radiusTo, 7, 5);
    knuckle.translate(to.x, to.y, to.z);
    parts.push(knuckle);
  }

  const wood = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return wood;
}

function buildCrown(blossoms, petal) {
  const geometry = createPetalGeometry(BLOSSOM_COUNT, {
    aCentre: [blossoms.centres, 3],
    aSeed: [blossoms.seeds, 4],
    aTint: [blossoms.tints, 3],
    aInfo: [blossoms.info, 3],
  });

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uPetal: { value: petal },
      uTime: { value: 0 },
      uBeat: { value: 0.5 }, // time, counted in heartbeats
      uGust: { value: 0 },
      uFlutter: { value: BLOSSOM_FLUTTER },
      uShake: { value: GUST_SHAKE },
      uPulse: { value: HEARTBEAT_STRENGTH },
      uTravel: { value: HEARTBEAT_TRAVEL },
      uBrightness: { value: BLOSSOM_BRIGHTNESS },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aCentre, aTint, aInfo;
      attribute vec4 aSeed;
      uniform float uTime, uBeat, uGust, uFlutter, uShake, uPulse, uTravel, uBrightness;
      varying vec2 vUv;
      varying vec3 vColor;

      ${TURN_GLSL}

      // One heartbeat: a strong beat and a softer one close behind it.
      float beat(float t) {
        float within = fract(t);
        float first = exp(-pow((within - 0.1) / 0.05, 2.0));
        float second = 0.6 * exp(-pow((within - 0.32) / 0.06, 2.0));
        return first + second;
      }

      void main() {
        vUv = uv;
        float reach = aInfo.x; // how far out along the wood, 0 to 1

        // Each petal faces its own way and rocks a little; harder in a gust.
        vec3 axis = normalize(aSeed.xyz - 0.5 + 0.001);
        float rock = sin(uTime * (1.2 + aSeed.w * 1.5) + aSeed.x * 6.283);
        float angle = aSeed.w * 6.283 + rock * (uFlutter + uGust * uShake);

        // A square in the texture's plane, cupped a little like a real petal.
        vec3 petal = vec3(position.xy, position.x * position.x * 0.6) * aInfo.z;

        // The boughs sway, the tips most, and much more in a gust.
        vec3 centre = aCentre;
        float sway = (0.05 + uGust * 0.55) * (0.3 + reach);
        centre.x += sin(uTime * 0.9 + aCentre.y * 0.35 + aCentre.z * 0.2) * sway;
        centre.z += cos(uTime * 0.7 + aCentre.x * 0.3) * sway * 0.6;

        // The beat reaches the tips later than the trunk.
        float glow = 1.0 + uPulse * beat(uBeat - reach * uTravel);
        vColor = aTint * aInfo.y * uBrightness * glow;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(centre + turn(petal, axis, angle), 1.0);
      }
    `,
    fragmentShader: PETAL_FRAGMENT,
    side: THREE.DoubleSide,
  });

  return { geometry, material };
}

/**
 * @param {Object} props.layout - from buildTreeLayout()
 * @param {THREE.Texture} props.petal - the petal texture
 * @param {Object} props.wind - the scene's wind; `gust` (0 to 1) is read here
 * @param {boolean} props.low - fewer petals (small screen, slow machine)
 * @param {boolean} props.still - no swaying or beating (reduced motion)
 * @param {Function} props.onGust - the tree was clicked
 */
export default function SakuraTree({ layout, petal, wind, low, still, onGust }) {
  const wood = useMemo(() => buildWood(layout.pieces), [layout]);
  const crown = useMemo(
    () => buildCrown(layout.blossoms, petal),
    [layout, petal],
  );
  const [hovered, setHovered] = useState(false);

  useEffect(() => () => wood.dispose(), [wood]);
  useEffect(
    () => () => {
      crown.geometry.dispose();
      crown.material.dispose();
    },
    [crown],
  );
  useEffect(() => () => (document.body.style.cursor = "default"), []);

  useEffect(() => {
    crown.geometry.instanceCount = low ? BLOSSOM_COUNT_LOW : BLOSSOM_COUNT;
  }, [crown, low]);

  useFrame(({ clock }) => {
    if (still) return;
    const { uniforms } = crown.material;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uBeat.value = (clock.elapsedTime * HEARTBEAT_BPM) / 60;
    uniforms.uGust.value = wind.gust;
  });

  // Held still, a click would do nothing, so the tree does not ask for one.
  const handlers = still
    ? null
    : {
        onClick: (e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          onGust();
        },
        onPointerOver: (e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          setHovered(false);
          document.body.style.cursor = "default";
        },
      };

  const { centre, size } = layout.crown;
  const foot = layout.pieces[0].from;

  return (
    <>
      <mesh geometry={wood}>
        <meshStandardMaterial color={BARK_COLOR} roughness={1} metalness={0} />
      </mesh>
      <mesh
        geometry={crown.geometry}
        material={crown.material}
        frustumCulled={false}
      />

      {/* The petals are too fine to click, so these unseen shapes take the
          pointer for the crown and the trunk. */}
      <mesh
        visible={false}
        position={centre}
        scale={[size.x * 0.46, size.y * 0.46, size.z * 0.46]}
        {...handlers}
      >
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      <mesh
        visible={false}
        position={[foot.x, foot.y + TREE_TRUNK_LENGTH / 2, foot.z]}
        {...handlers}
      >
        <cylinderGeometry
          args={[TREE_TRUNK_RADIUS * 1.6, TREE_TRUNK_RADIUS * 1.6, TREE_TRUNK_LENGTH, 8]}
        />
      </mesh>

      {hovered && (
        <Hint position={[centre.x, centre.y + size.y / 2 + 1.2, centre.z]}>
          click for a gust of wind
        </Hint>
      )}
    </>
  );
}
