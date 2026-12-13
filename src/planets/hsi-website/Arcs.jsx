// src/planets/hsi-website/Arcs.jsx
// The links of the network: an arc of light from CSUN to every campus, in
// the colour of the campus's kind, with pulses running along them. Each arc
// is a ribbon that turns to face the camera, bent in its shader, so an arc
// can bow afresh without being rebuilt.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { CAMPUSES } from "./campuses";
import { pointOnArc } from "./networkState";
import { SIGNAL_GLSL, shared } from "./shared";
import {
  ARC_FLOW_SPEED,
  ARC_OPACITY,
  ARC_WIDTH,
  KIND_COLORS,
  PULSE_HEAD_SIZE,
  PULSE_TAIL,
} from "./tuning";

const SEGMENTS = 56; // pieces a ribbon is made of
const PULSE_SLOTS = 4; // pulses one arc can show at once
const HEAD_SLOTS = 96; // bright heads drawn at once, over all the arcs

/** A strip of triangles that knows only how far along and which edge. */
function buildRibbon() {
  const along = [];
  const side = [];
  const index = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    along.push(i / SEGMENTS, i / SEGMENTS);
    side.push(-1, 1);
    if (i < SEGMENTS) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  // The shader works out where each corner is; three still wants positions.
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(new Float32Array((SEGMENTS + 1) * 6), 3),
  );
  geometry.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1));
  geometry.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  geometry.setIndex(index);
  return geometry;
}

function buildArcMaterial(arc, [dark, light]) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uFrom: { value: arc.from },
      uControl: { value: arc.control },
      uTo: { value: arc.to },
      uWidth: { value: ARC_WIDTH },
      uOpacity: { value: ARC_OPACITY },
      uFlow: { value: ARC_FLOW_SPEED },
      uTail: { value: PULSE_TAIL },
      uColorDark: { value: new THREE.Color(dark) },
      uColorLight: { value: new THREE.Color(light) },
      // Each pulse: how far along, how strong, which way (1 out, -1 home), its colour.
      uPulses: {
        value: Array.from({ length: PULSE_SLOTS }, () => new THREE.Vector4()),
      },
    },
    vertexShader: /* glsl */ `
      attribute float aAlong, aSide;
      uniform vec3 uFrom, uControl, uTo;
      uniform float uWidth;
      varying float vAlong, vSide;

      void main() {
        float t = aAlong;
        float back = 1.0 - t;
        vec3 spot = back * back * uFrom + 2.0 * back * t * uControl + t * t * uTo;
        vec3 heading = normalize(2.0 * back * (uControl - uFrom) + 2.0 * t * (uTo - uControl));
        // Sideways, as the camera sees it, so the ribbon is never edge-on.
        vec3 across = normalize(cross(heading, normalize(cameraPosition - spot)));
        spot += across * aSide * uWidth * 0.5;

        vAlong = t;
        vSide = aSide;
        gl_Position = projectionMatrix * viewMatrix * vec4(spot, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorDark, uColorLight;
      uniform float uTime, uGlow, uOpacity, uFlow, uTail;
      uniform vec4 uPulses[${PULSE_SLOTS}];
      varying float vAlong, vSide;

      ${SIGNAL_GLSL}

      void main() {
        float soft = 1.0 - smoothstep(0.3, 1.0, abs(vSide)); // soft edges
        vec3 base = mix(uColorDark, uColorLight, uBlend);
        // A faint shimmer runs out from the hub, so the link reads as live.
        float flow = 0.72 + 0.28 * sin((vAlong * 7.0 - uTime * uFlow) * 6.283);

        vec3 lit = vec3(0.0);
        float amount = 0.0;
        for (int i = 0; i < ${PULSE_SLOTS}; i++) {
          vec4 pulse = uPulses[i];
          if (pulse.y <= 0.0) continue;
          float behind = (pulse.x - vAlong) * pulse.z; // over 0 behind its head
          float share = behind >= 0.0
            ? exp(-3.0 * behind / uTail)
            : exp(behind / 0.012);
          share *= pulse.y;
          lit += signalColor(pulse.w) * share;
          amount += share;
        }

        float lift = clamp(amount, 0.0, 1.0);
        vec3 color = mix(base, lit / max(amount, 0.0001) * uGlow, lift);
        float alpha = mix(uOpacity * flow, 1.0, lift);
        gl_FragColor = vec4(color, alpha * soft);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function buildHeads() {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.Float32BufferAttribute(new Float32Array(HEAD_SLOTS * 3), 3);
  // A head's colour and how strong it is: 0 for a slot not in use.
  const look = new THREE.Float32BufferAttribute(new Float32Array(HEAD_SLOTS * 2), 2);
  position.setUsage(THREE.DynamicDrawUsage);
  look.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("aLook", look);

  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, uSize: { value: PULSE_HEAD_SIZE } },
    vertexShader: /* glsl */ `
      attribute vec2 aLook;
      uniform float uPixels, uSize, uGlow;
      varying vec3 vColor;
      varying float vPower;

      ${SIGNAL_GLSL}

      void main() {
        vColor = signalColor(aLook.x) * uGlow;
        vPower = aLook.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * aLook.y * uPixels / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vPower;

      void main() {
        if (vPower <= 0.0) discard;
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.18, 0.5, edge);
        gl_FragColor = vec4(vColor, disc);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  return { geometry, material };
}

const spot = new THREE.Vector3(); // scratch

/** @param {Object} props.network - the map's state */
export default function Arcs({ network }) {
  const ribbon = useMemo(() => buildRibbon(), []);
  const materials = useMemo(
    () =>
      network.arcs.map((arc, i) =>
        buildArcMaterial(arc, KIND_COLORS[CAMPUSES[i].kind]),
      ),
    [network],
  );
  const heads = useMemo(() => buildHeads(), []);

  useEffect(() => () => ribbon.dispose(), [ribbon]);
  useEffect(
    () => () => materials.forEach((material) => material.dispose()),
    [materials],
  );
  useEffect(
    () => () => {
      heads.geometry.dispose();
      heads.material.dispose();
    },
    [heads],
  );

  useFrame(() => {
    // Each arc's bend is the very vector the state keeps, so it needs no
    // copying here. Its pulses do.
    const used = materials.map(() => 0);
    for (const material of materials) {
      for (const slot of material.uniforms.uPulses.value) slot.set(0, 0, 0, 0);
    }

    const position = heads.geometry.attributes.position;
    const look = heads.geometry.attributes.aLook;
    let head = 0;

    for (const pulse of network.pulses) {
      // It fades in as it leaves and out as it arrives.
      const strength = Math.min(1, pulse.t * 12, (1 - pulse.t) * 12);

      const slot = used[pulse.arc]++;
      if (slot < PULSE_SLOTS) {
        materials[pulse.arc].uniforms.uPulses.value[slot].set(
          pulse.t,
          Math.max(strength, 0.25),
          pulse.toward,
          pulse.tint,
        );
      }

      if (head < HEAD_SLOTS) {
        pointOnArc(network.arcs[pulse.arc], pulse.t, spot);
        position.setXYZ(head, spot.x, spot.y, spot.z);
        look.setXY(head, pulse.tint, 0.4 + 0.6 * strength);
        head++;
      }
    }
    for (let i = head; i < HEAD_SLOTS; i++) look.setXY(i, 0, 0);

    position.needsUpdate = true;
    look.needsUpdate = true;
  });

  return (
    <>
      {materials.map((material, i) => (
        <mesh
          key={CAMPUSES[i].name}
          geometry={ribbon}
          material={material}
          frustumCulled={false}
          raycast={() => null}
        />
      ))}
      <points
        geometry={heads.geometry}
        material={heads.material}
        frustumCulled={false}
        raycast={() => null}
      />
    </>
  );
}
