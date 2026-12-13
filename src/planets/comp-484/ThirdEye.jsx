// src/planets/comp-484/ThirdEye.jsx
// The eye above the spiral. Shut while the page is sober, it opens as the
// trip comes up and its pupil widens. Its iris is a little kaleidoscope with
// as many mirrors as the big one. A click makes it blink, and the mirrors
// come back in a different number, turning the other way.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Hint from "./Hint";
import { ramp } from "./trip";
import {
  CLICK_SLOP,
  EYE_BOB,
  EYE_BRIGHTNESS,
  EYE_HINT,
  EYE_OPEN_RANGE,
  EYE_POSITION,
  EYE_PUPIL,
  EYE_SHUT,
  EYE_WIDTH,
} from "./tuning";

const HINT_PLACE = [0, -EYE_WIDTH / 4 - 0.5, 0];

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Drawn on a plane twice as wide as it is high. p runs -2 to 2 across and
// -1 to 1 up.
const FRAGMENT = /* glsl */ `
  uniform float uOpen, uPupil, uFolds, uTime, uTurn, uHue, uHover, uBright;
  varying vec2 vUv;

  const float TURN = 6.28318531;
  const float HALF_WIDTH = 1.75;
  const float IRIS = 0.62;

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(TURN * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(4.0, 2.0);
    float r = length(p);

    // The gap between the lids: widest in the middle, closed at the corners.
    float across = p.x / HALF_WIDTH;
    float gap = uOpen * 0.84 * (1.0 - across * across);
    float d = abs(p.y) - gap; // below 0 between the lids
    float within = 1.0 - smoothstep(-0.02, 0.02, d);
    float lids = exp(-(d * d) / 0.0022) * (1.0 - smoothstep(HALF_WIDTH, HALF_WIDTH + 0.12, abs(p.x)));

    // The iris: every wedge the mirror of the one beside it.
    float wedge = 3.14159265 / uFolds;
    float a = abs(mod(atan(p.y, p.x) + uTurn, 2.0 * wedge) - wedge) / wedge;
    float petals = 0.5 + 0.5 * sin(TURN * a + r * 15.0 - uTime * 1.4);
    vec3 iris = spectrum(uHue + r * 0.9 + a * 0.3) * (0.4 + 0.8 * petals);
    iris += (1.0 - smoothstep(0.0, 0.1, a)) * 0.3; // the mirrors' edges

    vec3 color = vec3(0.05, 0.03, 0.1) + spectrum(uHue + 0.5) * 0.05; // the white of the eye, in the dark
    color = mix(color, iris, 1.0 - smoothstep(IRIS - 0.02, IRIS + 0.02, r));
    color *= smoothstep(uPupil - 0.02, uPupil + 0.02, r); // the pupil
    color += (1.0 - smoothstep(0.0, 0.08, length(p - vec2(0.17, 0.2)))) * 0.7; // a glint

    vec3 rim = (spectrum(uHue + p.x * 0.12) + 0.25) * (1.0 + 0.7 * uHover);
    color = mix(color * within, rim, lids);

    gl_FragColor = vec4(color * uBright, max(within * 0.94, lids));
    #include <colorspace_fragment>
  }
`;

/**
 * @param {Object} props.trip - the trip's state
 * @param {number} props.scale
 * @param {boolean} props.still - no bobbing or turning (reduced motion)
 * @param {Function} props.onTurn - the eye was clicked
 */
export default function ThirdEye({ trip, scale, still, onTurn }) {
  const ref = useRef();
  const [hovered, setHovered] = useState(false);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uOpen: { value: EYE_SHUT },
          uPupil: { value: EYE_PUPIL[0] },
          uFolds: { value: trip.folds },
          uTime: { value: 0 },
          uTurn: { value: 0 },
          uHue: { value: 0 },
          uHover: { value: 0 },
          uBright: { value: EYE_BRIGHTNESS },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
      }),
    [trip],
  );
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => (document.body.style.cursor = "default"), []);

  useFrame(({ clock, camera }) => {
    const eye = ref.current;
    if (!eye) return;

    // Out of the body, the eye is left behind.
    const here = 1 - trip.astral.out;
    eye.visible = here > 0.02;
    eye.scale.setScalar(scale * here);
    eye.quaternion.copy(camera.quaternion); // it always looks back at you

    const open =
      EYE_SHUT + (1 - EYE_SHUT) * ramp(trip.level, EYE_OPEN_RANGE);
    const uniforms = material.uniforms;
    // A blink shuts it all the way, whatever the trip has opened it to.
    uniforms.uOpen.value = open * (0.04 + 0.96 * trip.blink);
    uniforms.uPupil.value = THREE.MathUtils.lerp(
      EYE_PUPIL[0],
      EYE_PUPIL[1],
      trip.level,
    );
    uniforms.uFolds.value = trip.folds;
    uniforms.uHover.value = hovered ? 1 : 0;
    uniforms.uHue.value = trip.hue / (Math.PI * 2) + trip.palette;

    if (still) return;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uTurn.value = trip.mirrorTurn * 2; // with the big mirrors, and faster
    eye.position.y =
      EYE_POSITION[1] + Math.sin(clock.elapsedTime * 0.8) * EYE_BOB;
  });

  return (
    <group ref={ref} position={EYE_POSITION} scale={scale}>
      <mesh
        material={material}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          onTurn();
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
        <planeGeometry args={[EYE_WIDTH, EYE_WIDTH / 2]} />
      </mesh>

      {hovered && <Hint position={HINT_PLACE}>{EYE_HINT}</Hint>}
    </group>
  );
}
