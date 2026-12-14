// src/planets/coaching-dashboard/DataPath.jsx
// The links of the data path: a ribbon of light from each station to the
// next, starting at the athlete's shirt, with readings running along them as
// pulses. A planned link is dashed and carries nothing. Each ribbon turns to
// face the camera and is bent in its shader, so the one from the athlete can
// follow the athlete about.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { SIGNAL_COLORS, shared } from "./shared";
import { LINKS } from "./stations";
import {
  LINK_LIFT,
  LINK_OPACITY,
  LINK_WIDTH,
  PACKET_SIZE,
  PACKET_TAIL,
  PLANNED_DASHES,
  SIGNALS,
  STATION_COLORS,
  STATION_SPOTS,
} from "./tuning";

const SEGMENTS = 48; // pieces a ribbon is made of
const PULSE_SLOTS = 4; // pulses one link can show at once
const HEAD_SLOTS = 24; // bright heads drawn at once, over all the links
const SHIRT_HEIGHT = 1.38; // where on the athlete the first link starts

/** Where a station is, written into `target`. "wearables" is the athlete. */
function stationSpot(id, lab, target) {
  if (id === "wearables") {
    const { athlete } = lab;
    return target.set(athlete.x + 0.1, athlete.y + SHIRT_HEIGHT, athlete.z);
  }
  return target.fromArray(STATION_SPOTS[id]);
}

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

function buildLinkMaterial(link) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uFrom: { value: new THREE.Vector3() },
      uControl: { value: new THREE.Vector3() }, // the point the link bends toward
      uTo: { value: new THREE.Vector3() },
      uWidth: { value: LINK_WIDTH },
      uOpacity: { value: link.planned ? LINK_OPACITY * 0.6 : LINK_OPACITY },
      uDashes: { value: link.planned ? PLANNED_DASHES : 0 },
      uTail: { value: PACKET_TAIL },
      uColorFrom: { value: new THREE.Color(STATION_COLORS[link.from]) },
      uColorTo: { value: new THREE.Color(STATION_COLORS[link.to]) },
      uSignals: { value: SIGNAL_COLORS },
      // Each pulse: how far along, how strong, which way (1 on, -1 back), its colour.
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
        vec3 across = cross(heading, normalize(cameraPosition - spot));
        // Seen dead end-on there is no sideways; any will do.
        across = dot(across, across) > 0.000001 ? normalize(across) : vec3(0.0, 1.0, 0.0);
        spot += across * aSide * uWidth * 0.5;

        vAlong = t;
        vSide = aSide;
        gl_Position = projectionMatrix * viewMatrix * vec4(spot, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorFrom, uColorTo;
      uniform vec3 uSignals[${SIGNALS.length}];
      uniform float uTime, uOpacity, uDashes, uTail;
      uniform vec4 uPulses[${PULSE_SLOTS}];
      varying float vAlong, vSide;

      void main() {
        float soft = 1.0 - smoothstep(0.3, 1.0, abs(vSide)); // soft edges
        vec3 base = mix(uColorFrom, uColorTo, vAlong);
        // A faint shimmer runs along it, so the link reads as live. A
        // planned one is dashed and still.
        float flow = uDashes > 0.0
          ? step(0.5, fract(vAlong * uDashes))
          : 0.7 + 0.3 * sin((vAlong * 6.0 - uTime * 0.4) * 6.283);

        vec3 lit = vec3(0.0);
        float amount = 0.0;
        for (int i = 0; i < ${PULSE_SLOTS}; i++) {
          vec4 pulse = uPulses[i];
          if (pulse.y <= 0.0) continue;
          float behind = (pulse.x - vAlong) * pulse.z; // over 0 behind its head
          float share = behind >= 0.0 ? exp(-3.0 * behind / uTail) : exp(behind / 0.012);
          share *= pulse.y;
          lit += uSignals[int(pulse.w + 0.5)] * share;
          amount += share;
        }

        float lift = clamp(amount, 0.0, 1.0);
        vec3 color = mix(base * uOpacity * flow, lit / max(amount, 0.0001) * 1.4, lift);
        gl_FragColor = vec4(color * soft, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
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
    uniforms: {
      ...shared,
      uSize: { value: PACKET_SIZE },
      uSignals: { value: SIGNAL_COLORS },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aLook;
      uniform float uPixels, uSize;
      uniform vec3 uSignals[${SIGNALS.length}];
      varying vec3 vColor;
      varying float vPower;

      void main() {
        vColor = uSignals[int(aLook.x + 0.5)];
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
        float disc = 1.0 - smoothstep(0.12, 0.5, edge);
        gl_FragColor = vec4(vColor * disc * 1.5, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

const spot = new THREE.Vector3(); // scratch

/** @param {Object} props.lab - the scene's state */
export default function DataPath({ lab }) {
  const ribbon = useMemo(() => buildRibbon(), []);
  const materials = useMemo(() => LINKS.map(buildLinkMaterial), []);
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
    // Each link runs from its station to the next, rising between them.
    // The first follows the athlete, so all are worked out afresh.
    LINKS.forEach((link, i) => {
      const { uFrom, uControl, uTo } = materials[i].uniforms;
      stationSpot(link.from, lab, uFrom.value);
      stationSpot(link.to, lab, uTo.value);
      const length = uFrom.value.distanceTo(uTo.value);
      uControl.value.lerpVectors(uFrom.value, uTo.value, 0.5);
      // Twice the height the link should reach: a curve of this kind passes
      // half way up to the point it bends toward.
      uControl.value.y += length * LINK_LIFT * 2;
      lab.linkLength[i] = length;

      for (const slot of materials[i].uniforms.uPulses.value) slot.set(0, 0, 0, 0);
    });

    const used = LINKS.map(() => 0);
    const position = heads.geometry.attributes.position;
    const look = heads.geometry.attributes.aLook;
    let head = 0;

    for (const packet of lab.packets) {
      if (packet.wait > 0) continue; // not set off yet
      const { uFrom, uControl, uTo, uPulses } = materials[packet.link].uniforms;
      // It fades in as it leaves and out as it arrives.
      const strength = Math.min(1, packet.t * 12, (1 - packet.t) * 12);

      const slot = used[packet.link]++;
      if (slot < PULSE_SLOTS) {
        uPulses.value[slot].set(packet.t, Math.max(strength, 0.25), packet.toward, packet.tint);
      }

      if (head < HEAD_SLOTS) {
        const t = packet.t;
        const back = 1 - t;
        spot
          .copy(uFrom.value)
          .multiplyScalar(back * back)
          .addScaledVector(uControl.value, 2 * back * t)
          .addScaledVector(uTo.value, t * t);
        position.setXYZ(head, spot.x, spot.y, spot.z);
        look.setXY(head, packet.tint, 0.4 + 0.6 * strength);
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
          key={`${LINKS[i].from}-${LINKS[i].to}`}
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
