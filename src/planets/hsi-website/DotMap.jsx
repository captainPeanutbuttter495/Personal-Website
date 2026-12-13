// src/planets/hsi-website/DotMap.jsx
// The map: the lower 48 states as a field of dots lying on the ground. A
// ripple or a launch lights the dots it passes in its own colour. A click
// anywhere on the ground starts a ripple.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { SIGNAL_GLSL, shared } from "./shared";
import {
  CLICK_SLOP,
  DOT_COLOR_DARK,
  DOT_COLOR_LIGHT,
  DOT_LIT_GROWTH,
  DOT_OPACITY_DARK,
  DOT_OPACITY_LIGHT,
  DOT_SHIMMER,
  DOT_SIZE,
  DOT_SPACING,
  DOT_SPACING_LOW,
  LAUNCH_TRAIL,
  RIPPLE_SLOTS,
  RIPPLE_WIDTH,
} from "./tuning";
import { MAP_BOUNDS, insideUS } from "./usShape";
import { HUB } from "./campuses";

function buildDots(spacing) {
  const positions = [];
  const seeds = [];
  const rowGap = spacing * Math.sqrt(3) / 2; // rows nest, like a honeycomb

  let row = 0;
  for (let z = MAP_BOUNDS.minZ; z <= MAP_BOUNDS.maxZ; z += rowGap, row++) {
    const shift = row % 2 ? spacing / 2 : 0;
    for (let x = MAP_BOUNDS.minX + shift; x <= MAP_BOUNDS.maxX; x += spacing) {
      if (!insideUS(x, z)) continue;
      positions.push(x, 0, z);
      seeds.push(Math.random());
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
  return geometry;
}

function buildMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uSize: { value: DOT_SIZE },
      uGrowth: { value: DOT_LIT_GROWTH },
      uShimmer: { value: DOT_SHIMMER },
      uBand: { value: RIPPLE_WIDTH },
      uTrail: { value: LAUNCH_TRAIL },
      uBaseDark: { value: new THREE.Color(DOT_COLOR_DARK) },
      uBaseLight: { value: new THREE.Color(DOT_COLOR_LIGHT) },
      uAlphaDark: { value: DOT_OPACITY_DARK },
      uAlphaLight: { value: DOT_OPACITY_LIGHT },
      // Each ripple: where it is (x, z), how wide it has got, how strong it is.
      uRipples: {
        value: Array.from({ length: RIPPLE_SLOTS }, () => new THREE.Vector4()),
      },
      // Each ripple's colour, and whether it is a still patch (1) or a ring (0).
      uRippleLook: {
        value: Array.from({ length: RIPPLE_SLOTS }, () => new THREE.Vector2()),
      },
      // The launch: its kind (0 none, 1 a ring, 2 a sweep), how far its front
      // has got, how strong it is, its colour.
      uLaunch: { value: new THREE.Vector4() },
      uLaunchFrom: { value: new THREE.Vector2(HUB.x, HUB.z) },
      uLaunchWay: { value: new THREE.Vector2(1, 0) },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime, uGlow, uPixels;
      uniform float uSize, uGrowth, uShimmer, uBand, uTrail;
      uniform vec3 uBaseDark, uBaseLight;
      uniform float uAlphaDark, uAlphaLight;
      uniform vec4 uRipples[${RIPPLE_SLOTS}];
      uniform vec2 uRippleLook[${RIPPLE_SLOTS}];
      uniform vec4 uLaunch;
      uniform vec2 uLaunchFrom, uLaunchWay;
      varying vec3 vColor;
      varying float vAlpha;

      ${SIGNAL_GLSL}

      void main() {
        vec2 spot = position.xz;
        vec3 lit = vec3(0.0); // the colours falling on this dot, added up
        float amount = 0.0; // and how much of them there is

        for (int i = 0; i < ${RIPPLE_SLOTS}; i++) {
          vec4 ripple = uRipples[i];
          if (ripple.w <= 0.0) continue;
          float away = distance(spot, ripple.xy);
          float off = away - ripple.z; // under 0 inside the ring
          // A bright band at the ring, and a faint wake inside it.
          float ring = exp(-(off * off) / (uBand * uBand));
          float wake = off < 0.0 ? 0.2 * exp(off / (uBand * 3.0)) : 0.0;
          // A still one is simply lit all over, softer toward its edge.
          float pool = 1.0 - smoothstep(ripple.z * 0.45, ripple.z, away);
          float share = ripple.w * mix(max(ring, wake), pool, uRippleLook[i].y);
          lit += signalColor(uRippleLook[i].x) * share;
          amount += share;
        }

        if (uLaunch.x > 0.5) {
          float where = uLaunch.x < 1.5
            ? distance(spot, uLaunchFrom)
            : dot(spot, uLaunchWay);
          float off = where - uLaunch.y; // under 0 once the front has passed
          float share = off > 0.0
            ? exp(-(off * off) / (uBand * uBand * 0.5))
            : exp(off / (uTrail * 0.4));
          share *= uLaunch.z;
          lit += signalColor(uLaunch.w) * share;
          amount += share;
        }

        float lift = clamp(amount, 0.0, 1.0);
        vec3 litColor = lit / max(amount, 0.0001);

        // Unlit, a dot breathes a little, each in its own time.
        float breath = 1.0 + uShimmer * sin(uTime * 0.7 + aSeed * 6.283 + spot.x * 0.06);
        vec3 base = mix(uBaseDark, uBaseLight, uBlend);
        float baseAlpha = mix(uAlphaDark, uAlphaLight, uBlend) * breath;

        vColor = mix(base, litColor * uGlow, lift);
        vAlpha = mix(baseAlpha, 1.0, lift);

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (1.0 + uGrowth * lift) * uPixels / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.36, 0.5, edge);
        if (disc <= 0.0) discard;
        gl_FragColor = vec4(vColor, vAlpha * disc);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/**
 * @param {Object} props.network - the map's state (networkState.js)
 * @param {boolean} props.low - fewer dots, for a small or struggling screen
 */
export default function DotMap({ network, low }) {
  const geometry = useMemo(
    () => buildDots(low ? DOT_SPACING_LOW : DOT_SPACING),
    [low],
  );
  const material = useMemo(() => buildMaterial(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const { uRipples, uRippleLook, uLaunch, uLaunchWay } = material.uniforms;
    const { time, ripples, launch } = network;

    for (let i = 0; i < RIPPLE_SLOTS; i++) {
      const ripple = ripples[i];
      if (!ripple) {
        uRipples.value[i].set(0, 0, 0, 0);
        continue;
      }
      const gone = ((time - ripple.at) * ripple.speed) / ripple.reach; // 0 to 1
      const strength = (1 - gone) ** 1.5;
      if (network.still) {
        // It does not spread: the whole patch is there at once, and fades.
        uRipples.value[i].set(ripple.x, ripple.z, ripple.reach * 0.55, strength);
        uRippleLook.value[i].set(ripple.tint, 1);
      } else {
        uRipples.value[i].set(ripple.x, ripple.z, gone * ripple.reach, strength);
        uRippleLook.value[i].set(ripple.tint, 0);
      }
    }

    if (launch && !network.still) {
      const front = network.launchFront();
      // It fades out over the last stretch, once it is past the far edge.
      const left = THREE.MathUtils.clamp((launch.end - front) / LAUNCH_TRAIL, 0, 1);
      uLaunch.value.set(launch.kind === "ring" ? 1 : 2, front, left, launch.tint);
      uLaunchWay.value.set(launch.dirX || 1, launch.dirZ);
    } else {
      uLaunch.value.set(0, 0, 0, 0);
    }
  });

  return (
    <>
      <points geometry={geometry} material={material} frustumCulled={false} />

      {/* The dots are too fine to click, so this unseen floor takes the
          pointer for them, and for the ground round the country too. */}
      <mesh
        visible={false}
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          network.ripple(e.point.x, e.point.z);
        }}
      >
        <planeGeometry args={[900, 900]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
