// src/planets/coaching-dashboard/Net.jsx
// The net across the middle of the court: a fine mesh of light with a
// brighter tape along its top, a post at each end, and the two antennas
// that mark the edges of the court.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { COLORS, COURT_WIDTH, NET_DEPTH, NET_TOP } from "./tuning";

const MESH_SIZE = 0.1; // one square of the net
const POST_OUT = 0.6; // how far outside the court each post stands
const ANTENNA_RISE = 0.8; // how far an antenna stands above the net

function buildMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(COLORS.teal) },
      uTape: { value: new THREE.Color(COLORS.ice) },
      uSize: { value: new THREE.Vector2(COURT_WIDTH, NET_DEPTH) },
      uMesh: { value: MESH_SIZE },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uTape;
      uniform vec2 uSize;
      uniform float uMesh;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * uSize;
        vec2 off = abs(fract(p / uMesh - 0.5) - 0.5) * uMesh;
        vec2 soft = fwidth(p);
        vec2 strands = 1.0 - smoothstep(vec2(0.0), max(soft * 1.3, vec2(0.00001)), off);
        // Far off the squares are too small to draw: an even haze instead.
        float crowded = smoothstep(uMesh * 0.15, uMesh * 0.5, max(soft.x, soft.y));
        float mesh = mix(max(strands.x, strands.y), 0.3, crowded);

        float top = step(uSize.y - 0.07, p.y);
        float bottom = step(p.y, 0.035);
        float sides = step(p.x, 0.04) + step(uSize.x - 0.04, p.x);
        float tape = min(1.0, top + bottom * 0.6 + sides * 0.6);

        vec3 color = uColor * mesh * 0.2 + uTape * tape * 0.7;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export default function Net() {
  const material = useMemo(() => buildMaterial(), []);
  const post = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(COLORS.teal).multiplyScalar(0.4) }),
    [],
  );
  const antenna = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(COLORS.heart).multiplyScalar(0.9) }),
    [],
  );
  useEffect(
    () => () => {
      material.dispose();
      post.dispose();
      antenna.dispose();
    },
    [material, post, antenna],
  );

  const postHeight = NET_TOP + 0.12;
  const antennaHeight = NET_DEPTH + ANTENNA_RISE;

  return (
    <group>
      {/* The net lies across the court, facing along it. */}
      <mesh
        position={[0, NET_TOP - NET_DEPTH / 2, 0]}
        rotation-y={Math.PI / 2}
        material={material}
        raycast={() => null}
      >
        <planeGeometry args={[COURT_WIDTH, NET_DEPTH]} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[0, postHeight / 2, side * (COURT_WIDTH / 2 + POST_OUT)]}
            material={post}
            raycast={() => null}
          >
            <cylinderGeometry args={[0.045, 0.045, postHeight, 10]} />
          </mesh>
          <mesh
            position={[
              0,
              NET_TOP - NET_DEPTH + antennaHeight / 2,
              side * (COURT_WIDTH / 2),
            ]}
            material={antenna}
            raycast={() => null}
          >
            <cylinderGeometry args={[0.012, 0.012, antennaHeight, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
