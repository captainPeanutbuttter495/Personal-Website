// src/planets/coaching-dashboard/ScanPlane.jsx
// The frame of light that sweeps the athlete during a scan: an outline with
// a faint fill of fine lines, in the scan's colour. Which way it faces and
// travels is the scan's kind (SCANS in labState.js).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { SCANS } from "./labState";
import { SIGNAL_COLORS } from "./shared";
import { SCAN_FRAME, SCAN_TIME } from "./tuning";

const BODY_HEIGHT = 2.4; // of a frame that stands upright
const BODY_MIDDLE = 1.1; // how high its middle is

function buildMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color() },
      uPower: { value: 0 },
      uSize: { value: new THREE.Vector2(1, 1) },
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
      uniform float uPower;
      uniform vec2 uSize;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * uSize;
        vec2 fromEdge = min(p, uSize - p);
        float near = min(fromEdge.x, fromEdge.y);
        float outline = 1.0 - smoothstep(0.012, 0.03, near);
        // Corner brackets, a little heavier than the outline.
        float corner = step(max(fromEdge.x, fromEdge.y), 0.22) * (1.0 - smoothstep(0.03, 0.05, near));
        float lines = 0.5 + 0.5 * sin((p.x + p.y) * 60.0);
        float fill = 0.05 + 0.05 * lines;
        gl_FragColor = vec4(uColor * (outline * 0.9 + corner * 0.8 + fill) * uPower, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** @param {Object} props.lab - the scene's state */
export default function ScanPlane({ lab }) {
  const mesh = useRef();
  const material = useMemo(() => buildMaterial(), []);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const { scan, athlete, time } = lab;
    mesh.current.visible = Boolean(scan);
    if (!scan) return;

    const { axis } = SCANS[scan.kind];
    const place = lab.scanPlace();
    const gone = (time - scan.at) / SCAN_TIME;

    // A level frame for a sweep up or down; an upright one, facing along
    // the court or across it, for the others.
    const upright = axis !== 1;
    const width = SCAN_FRAME;
    const height = upright ? BODY_HEIGHT : SCAN_FRAME;
    mesh.current.scale.set(width, height, 1);
    mesh.current.rotation.set(axis === 1 ? -Math.PI / 2 : 0, axis === 0 ? Math.PI / 2 : 0, 0);
    mesh.current.position.set(
      athlete.x + (axis === 0 ? place : 0.1),
      athlete.y + (axis === 1 ? place : BODY_MIDDLE),
      athlete.z + (axis === 2 ? place : 0),
    );

    material.uniforms.uSize.value.set(width, height);
    material.uniforms.uColor.value.copy(SIGNAL_COLORS[scan.tint]);
    material.uniforms.uPower.value = Math.min(1, gone * 5, (1 - gone) * 5);
  });

  return (
    <mesh ref={mesh} visible={false} material={material} raycast={() => null}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
