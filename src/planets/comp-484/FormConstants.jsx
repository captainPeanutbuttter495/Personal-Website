// src/planets/comp-484/FormConstants.jsx
// The geometry that comes up behind the spiral as the trip deepens: a
// tunnel, a spiral, a lattice or a cobweb, whichever the last tab showed.
// Not there at all while the trip is shallow.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { FORM_FRAGMENT, FORM_VERTEX } from "./formShader";
import { ramp } from "./trip";
import {
  GEOMETRY_ARMS,
  GEOMETRY_BRIGHTNESS,
  GEOMETRY_LATTICE_SCALE,
  GEOMETRY_RANGE,
  GEOMETRY_RINGS,
  GEOMETRY_SPEED,
} from "./tuning";

// One triangle that covers the screen.
function buildScreen() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
      3,
    ),
  );
  return geometry;
}

/** @param {Object} props.trip - the trip's state */
export default function FormConstants({ trip }) {
  const ref = useRef();
  const geometry = useMemo(() => buildScreen(), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uAmount: { value: 0 },
          uAspect: { value: 1 },
          uArms: { value: GEOMETRY_ARMS },
          uRings: { value: GEOMETRY_RINGS },
          uLattice: { value: GEOMETRY_LATTICE_SCALE },
          uPalette: { value: 0 },
          uCentre: { value: new THREE.Vector2(0.5, 0.5) },
          uMix: { value: new THREE.Vector4(1, 0, 0, 0) },
        },
        vertexShader: FORM_VERTEX,
        fragmentShader: FORM_FRAGMENT,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ size }, delta) => {
    const amount = ramp(trip.level, GEOMETRY_RANGE) * GEOMETRY_BRIGHTNESS;
    if (ref.current) ref.current.visible = amount > 0.001;
    if (amount <= 0.001) return;

    const uniforms = material.uniforms;
    uniforms.uAmount.value = amount;
    uniforms.uTime.value = trip.clock * GEOMETRY_SPEED;
    uniforms.uAspect.value = size.width / size.height;
    uniforms.uCentre.value.set(trip.centre.x, trip.centre.y);
    uniforms.uMix.value.fromArray(trip.mix);

    // The colours slide to the new tab's, the short way round the spectrum.
    const now = uniforms.uPalette.value;
    const gap = ((trip.palette - now + 1.5) % 1) - 0.5;
    uniforms.uPalette.value = now + gap * Math.min(1, delta * 1.5);
  });

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={-10}
    />
  );
}
