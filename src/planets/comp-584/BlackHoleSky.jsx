// src/planets/comp-584/BlackHoleSky.jsx
// The End's sky: stars, a band of stars and purple haze, with a black hole
// hanging in it. Every pixel follows its line of sight backward through the
// bent space round the hole, which is what wraps the far side of the disk
// over the top and under the bottom of it and smears the stars behind into a
// ring. Modelled on the End sky of the IterationT shader pack.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  BAND_BRIGHTNESS,
  BAND_COLOR,
  BAND_NORMAL,
  BAND_WIDTH,
  DISK_BRIGHTNESS,
  DISK_DOPPLER,
  DISK_FLOW_PERIOD,
  DISK_HOT_COLOR,
  DISK_INNER,
  DISK_MID_COLOR,
  DISK_NORMAL,
  DISK_OPACITY,
  DISK_OUTER,
  DISK_RIM_COLOR,
  DISK_SPIN,
  DISK_X,
  DISK_Z,
  HOLE_DIRECTION,
  HOLE_DISTANCE,
  HOLE_WORLD_SCALE,
  NEBULA_BRIGHTNESS,
  NEBULA_COLOR_A,
  NEBULA_COLOR_B,
  SKY_BASE_COLOR,
  SKY_FAR_DISTANCE,
  SKY_STEPS,
  STAR_BRIGHTNESS,
  STAR_SPARSITY,
} from "./tuning";

// The sky is a ball round the camera. Its size only has to be past the island
// and inside the camera's far plane.
const SKY_RADIUS = 400;

const vertexShader = /* glsl */ `
  varying vec3 vDir;

  void main() {
    // The ball follows the camera without turning, so a point on it is also
    // the direction it is seen in.
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  #define MAX_STEPS 160

  uniform vec3 uCamPos; // camera, measured from the hole, in hole radii
  uniform vec3 uDiskN;
  uniform vec3 uDiskX;
  uniform vec3 uDiskZ;
  uniform float uTime;
  uniform int uSteps;
  uniform float uFarDistance;

  uniform float uDiskInner;
  uniform float uDiskOuter;
  uniform float uDiskBrightness;
  uniform float uDiskOpacity;
  uniform float uDiskSpin;
  uniform float uDiskFlowPeriod;
  uniform float uDiskDoppler;
  uniform vec3 uDiskHot;
  uniform vec3 uDiskMid;
  uniform vec3 uDiskRim;

  uniform vec3 uSkyBase;
  uniform float uStarBrightness;
  uniform float uStarSparsity;
  uniform vec3 uBandN;
  uniform float uBandWidth;
  uniform float uBandBrightness;
  uniform vec3 uBandColor;
  uniform float uNebulaBrightness;
  uniform vec3 uNebulaA;
  uniform vec3 uNebulaB;

  varying vec3 vDir;

  // ---- random numbers and noise ----

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x),
        mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
        mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float clouds(vec3 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 3; i++) {
      sum += amp * noise(p);
      p = p * 2.03 + 17.1;
      amp *= 0.5;
    }
    return sum / 0.875;
  }

  // ---- the sky far behind the hole ----

  // One layer of stars. The sky is cut into cells and each cell may hold one
  // star, so a star is a fixed spot in the sky whatever bends the view.
  vec3 starLayer(vec3 dir, float cells, float sparsity, float size) {
    vec3 p = dir * cells;
    vec3 id = floor(p);
    vec3 traits = hash33(id + 71.7);
    if (traits.x < sparsity) return vec3(0.0);

    vec3 offset = (hash33(id) - 0.5) * 0.6;
    float dist = length(fract(p) - 0.5 - offset);
    float radius = size * (0.6 + 0.8 * traits.y);
    float glow = exp(-dist * dist / (radius * radius));

    vec3 tint = mix(vec3(0.72, 0.8, 1.0), vec3(1.0, 0.85, 0.7), traits.z);
    tint = mix(tint, vec3(0.85, 0.7, 1.0), step(0.8, traits.x));
    return tint * glow * (0.35 + 1.9 * traits.y * traits.y);
  }

  vec3 sky(vec3 dir) {
    vec3 col = uSkyBase;

    // Purple haze.
    float haze = smoothstep(0.42, 0.8, clouds(dir * 2.2 + 5.0));
    float hazeMix = clouds(dir * 4.7 - 3.0);
    col += mix(uNebulaA, uNebulaB, hazeMix) * haze * uNebulaBrightness;

    // The band of stars: a milky glow with many more stars inside it.
    float off = dot(dir, uBandN) / uBandWidth;
    float band = exp(-off * off);
    col += uBandColor * band * (0.3 + 0.7 * clouds(dir * 7.0 + 11.0)) * uBandBrightness;

    vec3 stars = starLayer(dir, 60.0, uStarSparsity, 0.1);
    stars += starLayer(dir, 135.0, uStarSparsity, 0.11) * 0.6;
    stars += starLayer(dir, 210.0, 0.0, 0.13) * band * 0.9;
    col += stars * uStarBrightness;

    return col;
  }

  // ---- the disk ----

  // Streaks that run round the disk: quick to change across it, slow along it.
  float streaks(float r, float angle, float seed) {
    vec2 around = vec2(cos(angle), sin(angle));
    float n = noise(vec3(r * 3.2 + seed, around * 2.2));
    n += 0.5 * noise(vec3(r * 7.5 - seed, around * 5.0 + 9.0));
    n += 0.25 * noise(vec3(r * 15.0 + seed, around * 11.0 - 4.0));
    return n / 1.75;
  }

  // Colour (already multiplied by opacity) and opacity of the disk where a
  // ray travelling along "travel" crosses it at "hit".
  vec4 disk(vec3 hit, vec3 travel) {
    float x = dot(hit, uDiskX);
    float z = dot(hit, uDiskZ);
    float r = length(vec2(x, z));
    float across = (r - uDiskInner) / (uDiskOuter - uDiskInner);
    if (across <= 0.0 || across >= 1.0) return vec4(0.0);

    float angle = atan(z, x);
    // Inner parts go round faster, as anything in orbit does.
    float speed = uDiskSpin * pow(uDiskInner / r, 1.5);

    // Left alone, that would wind the streaks ever tighter. So two copies
    // of the pattern take turns: each winds for a while, fades out, and
    // starts again unwound while the other one is showing.
    float turn = uTime / uDiskFlowPeriod;
    float phaseA = fract(turn);
    float phaseB = fract(turn + 0.5);
    float showA = 1.0 - abs(2.0 * phaseA - 1.0);
    float n =
      showA * streaks(r, angle - speed * (phaseA - 0.5) * uDiskFlowPeriod, 0.0) +
      (1.0 - showA) * streaks(r, angle - speed * (phaseB - 0.5) * uDiskFlowPeriod, 37.0);

    float density =
      smoothstep(0.0, 0.04, across) *
      smoothstep(1.0, 0.5, across) *
      mix(0.3, 1.0, smoothstep(0.25, 0.7, n));
    float alpha = clamp(density * uDiskOpacity, 0.0, 1.0);

    vec3 colour = mix(uDiskHot, uDiskMid, smoothstep(0.0, 0.3, across));
    colour = mix(colour, uDiskRim, smoothstep(0.3, 0.95, across));

    float heat = uDiskInner / r;
    float brightness = uDiskBrightness * (0.15 + heat * heat) * (0.5 + n);

    // The side turning toward the viewer is brighter.
    vec3 motion = normalize(cross(hit, uDiskN));
    float toward = dot(motion, -normalize(travel));
    float boost = 1.0 + uDiskDoppler * sqrt(heat) * toward;
    brightness *= boost * boost * boost;

    return vec4(colour * brightness * alpha, alpha);
  }

  void main() {
    vec3 ro = uCamPos;
    vec3 rd = normalize(vDir);

    float camDist = length(ro);
    float along = -dot(ro, rd); // how far along the ray its closest point to the hole is
    vec3 swing = cross(ro, rd);
    float h2 = dot(swing, swing);
    float miss = sqrt(h2); // how far from the hole the ray would pass if it ran straight

    vec3 col;

    if (along < 0.0 || miss > uFarDistance) {
      // Looking away from the hole, or passing it at a distance: the bend is
      // small and has a simple formula, so there is nothing to step through.
      vec3 toHole = -(ro + along * rd) / max(miss, 1e-4);
      float bend = (1.0 + along / camDist) / max(miss, 1e-4);
      col = sky(normalize(rd + bend * toHole));
    } else {
      vec3 p = ro;
      vec3 v = rd;
      float side = dot(p, uDiskN);
      float escape = uFarDistance * 1.6;
      float stride = 9.0 / float(uSteps);

      vec3 light = vec3(0.0);
      float clear = 1.0; // how much of what lies behind still shows through
      bool swallowed = false;

      for (int i = 0; i < MAX_STEPS; i++) {
        if (i >= uSteps) break;

        float r2 = dot(p, p);
        if (r2 < 1.0) {
          swallowed = true;
          break;
        }
        if (r2 > escape * escape && dot(p, v) > 0.0) break;

        float r = sqrt(r2);
        float dt = max(0.04, stride * r);

        // The pull that bends light round a black hole.
        v += (-1.5 * h2 * p / (r2 * r2 * r)) * dt;
        vec3 next = p + v * dt;

        float nextSide = dot(next, uDiskN);
        if (side * nextSide < 0.0) {
          vec3 hit = mix(p, next, side / (side - nextSide));
          vec4 glow = disk(hit, v);
          light += clear * glow.rgb;
          clear *= 1.0 - glow.a;
        }

        p = next;
        side = nextSide;
      }

      // Out of steps while still circling close in: it was not getting away.
      if (!swallowed && dot(p, p) < 9.0) swallowed = true;

      col = light;
      if (!swallowed && clear > 0.003) {
        // The little bend still to come on the way out to the far sky.
        float r = length(p);
        vec3 dir = normalize(v);
        vec3 sideways = p - dir * dot(p, dir);
        float rest =
          (1.0 - sqrt(max(0.0, 1.0 - min(1.0, h2 / (r * r))))) / max(miss, 0.5);
        dir = normalize(dir - rest * sideways / max(length(sideways), 1e-4));
        col += clear * sky(dir);
      }
    }

    gl_FragColor = vec4(col, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * @param {number} props.steps - steps per ray near the hole; fewer is cheaper
 * @param {boolean} props.still - hold the disk still (reduced motion)
 */
export default function BlackHoleSky({ steps = SKY_STEPS, still = false }) {
  const meshRef = useRef();

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uCamPos: { value: new THREE.Vector3() },
          uDiskN: { value: DISK_NORMAL },
          uDiskX: { value: DISK_X },
          uDiskZ: { value: DISK_Z },
          uTime: { value: 0 },
          uSteps: { value: SKY_STEPS },
          uFarDistance: { value: SKY_FAR_DISTANCE },

          uDiskInner: { value: DISK_INNER },
          uDiskOuter: { value: DISK_OUTER },
          uDiskBrightness: { value: DISK_BRIGHTNESS },
          uDiskOpacity: { value: DISK_OPACITY },
          uDiskSpin: { value: DISK_SPIN },
          uDiskFlowPeriod: { value: DISK_FLOW_PERIOD },
          uDiskDoppler: { value: DISK_DOPPLER },
          uDiskHot: { value: new THREE.Color(DISK_HOT_COLOR) },
          uDiskMid: { value: new THREE.Color(DISK_MID_COLOR) },
          uDiskRim: { value: new THREE.Color(DISK_RIM_COLOR) },

          uSkyBase: { value: new THREE.Color(SKY_BASE_COLOR) },
          uStarBrightness: { value: STAR_BRIGHTNESS },
          uStarSparsity: { value: STAR_SPARSITY },
          uBandN: { value: BAND_NORMAL },
          uBandWidth: { value: BAND_WIDTH },
          uBandBrightness: { value: BAND_BRIGHTNESS },
          uBandColor: { value: new THREE.Color(BAND_COLOR) },
          uNebulaBrightness: { value: NEBULA_BRIGHTNESS },
          uNebulaA: { value: new THREE.Color(NEBULA_COLOR_A) },
          uNebulaB: { value: new THREE.Color(NEBULA_COLOR_B) },
        },
        vertexShader,
        fragmentShader,
        side: THREE.BackSide,
        // It never hides anything, and whatever is in front hides it.
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    material.uniforms.uSteps.value = Math.min(steps, 160);
  }, [material, steps]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera, clock }) => {
    const { uniforms } = material;
    if (!still) uniforms.uTime.value = clock.elapsedTime;

    // Where the camera is as the hole sees it.
    uniforms.uCamPos.value
      .copy(camera.position)
      .divideScalar(HOLE_WORLD_SCALE)
      .addScaledVector(HOLE_DIRECTION, -HOLE_DISTANCE);

    meshRef.current?.position.copy(camera.position);
  });

  return (
    // Drawn after the island (renderOrder), so the pixels the island covers
    // skip the costly sky shader.
    <mesh
      ref={meshRef}
      material={material}
      frustumCulled={false}
      renderOrder={1000}
    >
      <sphereGeometry args={[SKY_RADIUS, 48, 24]} />
    </mesh>
  );
}
