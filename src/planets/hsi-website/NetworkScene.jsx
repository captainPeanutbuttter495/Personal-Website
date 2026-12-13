// src/planets/hsi-website/NetworkScene.jsx
// The HSI Equity Innovation Hub page's scene: the Hub's national network as
// a map of lights, in the Hub's own colours. The lower 48 states lie on the
// ground in dots. CSUN, where the Hub is, stands in Northridge as a cherry
// red light, and an arc runs from it to each of the 17 partner campuses.
//
// A click on a campus sends a pulse down its arc and names it. A click on
// CSUN launches a challenge: a wave crosses the country and every campus
// answers. A click on the map starts a ripple of lit dots. And the switch
// over the scene turns the ground from onyx to parchment, as the site's
// own switch does.
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { BloomEffect } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { prefersReducedMotion } from "../../shared/warp";
import Arcs from "./Arcs";
import Backdrop from "./Backdrop";
import CampusLights from "./CampusLights";
import DotMap from "./DotMap";
import Hub from "./Hub";
import { createNetwork } from "./networkState";
import { shared } from "./shared";
import {
  BLOOM_DARK,
  BLOOM_LIGHT,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_FIT_ASPECT,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  GLOW_DARK,
  GLOW_LIGHT,
  NARROW_WIDTH,
  SLEEPING_TAB_FPS,
  VIGNETTE_DARKNESS,
} from "./tuning";

const { degToRad, lerp } = THREE.MathUtils;
const MAX_AZIMUTH = degToRad(CAMERA_MAX_AZIMUTH);
const TARGET = new THREE.Vector3(...CAMERA_TARGET);

const bufferSize = new THREE.Vector2(); // scratch

/**
 * @param {boolean} props.light - true once the switch is on Light
 * @param {Function} props.onHover - called with the campus the pointer is on, or null
 * @param {Function} props.onPick - called with a campus when it is clicked
 * @param {Function} props.onLaunch - called when the hub is clicked
 * @param {Function} props.onReach - called with how many campuses a launch has reached
 */
export default function NetworkScene({ light, onHover, onPick, onLaunch, onReach }) {
  const still = useMemo(() => prefersReducedMotion(), []);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const setDpr = useThree((state) => state.setDpr);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const controls = useThree((state) => state.controls);
  const narrow = width < NARROW_WIDTH;

  // Set when the frame rate sags: the scene then draws fewer pixels, dots
  // and stars.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  const network = useMemo(() => {
    const made = createNetwork();
    made.still = still;
    return made;
  }, [still]);

  useEffect(() => {
    network.onReach = onReach;
    return () => {
      network.onReach = null;
    };
  }, [network, onReach]);

  // In development the map can be looked into from the browser console:
  // `network.state.pulses`, `network.state.launchChallenge()`.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.network = { state: network, camera, shared };
    return () => delete window.network;
  }, [network, camera]);

  // On a tall, narrow screen the camera backs off until the whole country
  // fits across it. `fit` is how many times further: 1 on a wide screen.
  const fit = Math.max(1, CAMERA_FIT_ASPECT / (width / height));
  const lastFit = useRef(1);
  useEffect(() => {
    camera.position.sub(TARGET).multiplyScalar(fit / lastFit.current).add(TARGET);
    lastFit.current = fit;
    controls?.update();
  }, [camera, controls, fit]);

  // The bloom is found through the composer, to fade it as the ground turns
  // light. (It cannot simply be given a ref: the library makes a key of an
  // effect's props, and a ref among them cannot be made into one.)
  const composer = useRef();
  const bloom = useRef(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    network.turn(light, dt);
    network.advance(dt);

    const { blend } = network;
    shared.uTime.value = still ? 0 : network.time;
    shared.uBlend.value = blend;
    shared.uGlow.value = lerp(GLOW_DARK, GLOW_LIGHT, blend);
    shared.uPixels.value =
      gl.getDrawingBufferSize(bufferSize).y / (2 * Math.tan(degToRad(camera.fov) / 2));

    if (!bloom.current) {
      bloom.current =
        composer.current?.passes
          .flatMap((pass) => pass.effects ?? [])
          .find((effect) => effect instanceof BloomEffect) ?? null;
    }
    if (bloom.current) bloom.current.intensity = lerp(BLOOM_DARK, BLOOM_LIGHT, blend);
  });

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera stays above the map and in front of it. */}
      <OrbitControls
        makeDefault
        target={CAMERA_TARGET}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={CAMERA_MIN_DISTANCE}
        maxDistance={CAMERA_MAX_DISTANCE * fit}
        minPolarAngle={degToRad(CAMERA_MIN_POLAR)}
        maxPolarAngle={degToRad(CAMERA_MAX_POLAR)}
        minAzimuthAngle={-MAX_AZIMUTH}
        maxAzimuthAngle={MAX_AZIMUTH}
      />

      <Backdrop low={low} />
      <DotMap network={network} low={low} />
      <Arcs network={network} />
      <CampusLights network={network} onPick={onPick} onHover={onHover} />
      <Hub
        network={network}
        light={light}
        onLaunch={onLaunch}
        onHover={(on) => onHover?.(on ? "hub" : null)}
      />

      {/* No tone mapping after the bloom, unlike the other pages: this
          page is about the Hub's exact colours, and tone mapping would
          shift every one of them. The lights still glow, because they are
          drawn brighter than their colour (GLOW_DARK) and the bloom picks
          that up. */}
      <EffectComposer ref={composer} multisampling={struggling ? 0 : 4}>
        <Bloom
          intensity={BLOOM_DARK}
          luminanceThreshold={BLOOM_THRESHOLD}
          luminanceSmoothing={BLOOM_SMOOTHING}
          mipmapBlur
        />
        <Vignette darkness={VIGNETTE_DARKNESS} />
      </EffectComposer>
    </>
  );
}
