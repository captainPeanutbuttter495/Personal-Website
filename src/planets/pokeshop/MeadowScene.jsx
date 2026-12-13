// src/planets/pokeshop/MeadowScene.jsx
// PokeShop's scene: a 16-bit meadow at dusk, given depth. Flat pixel sprites
// stand in a land of stepped tiles: creatures hide in the tall grass, three
// great beasts walk the ridge at the back, small birds flock and roost, three
// great birds circle high up, and a long ribbon of a creature crosses the
// sky. A click on the grass makes whatever hides there jump out and bolt, a
// click on the ground throws a berry the creatures come to eat, and a click
// on the bell sends a ring of light over the meadow that everything answers.
//
// Every creature is this site's own (see roster.js).
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

import { prefersReducedMotion } from "../../shared/warp";
import Berries from "./Berries";
import Birds from "./Birds";
import CardShop from "./CardShop";
import Fireflies from "./Fireflies";
import GrassCreatures from "./GrassCreatures";
import GreatBirds from "./GreatBirds";
import NightSky from "./NightSky";
import Pond from "./Pond";
import RidgeBeasts from "./RidgeBeasts";
import ShrineBell from "./ShrineBell";
import SkyRibbon from "./SkyRibbon";
import TallGrass from "./TallGrass";
import Terrain from "./Terrain";
import Trees from "./Trees";
import { createMeadow } from "./meadowState";
import { RUSTLE_SLOTS, shared } from "./spriteMaterial";
import { throwBerry } from "./throwBerry";
import {
  BELL_SPOT,
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  NARROW_WIDTH,
  RING_SPEED,
  RING_TIME,
  SLEEPING_TAB_FPS,
  VIGNETTE_DARKNESS,
} from "./tuning";

const MAX_AZIMUTH = THREE.MathUtils.degToRad(CAMERA_MAX_AZIMUTH);
const SHAKE_TIME = 1.1; // seconds a click's shake of the grass lasts

// Scratch list for picking the strongest rustles.
const rustles = [];

export default function MeadowScene() {
  const still = useMemo(() => prefersReducedMotion(), []);
  const narrow = useThree((state) => state.size.width < NARROW_WIDTH);
  const setDpr = useThree((state) => state.setDpr);

  // Set when the frame rate sags: the scene then draws fewer pixels, less
  // grass and fewer fireflies.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  const meadow = useMemo(() => createMeadow(), []);
  const camera = useThree((state) => state.camera);

  // In development the meadow can be looked into from the browser console:
  // `meadow.state.berries`, `meadow.state.ring`.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.meadow = { state: meadow, camera };
    return () => delete window.meadow;
  }, [meadow, camera]);

  useFrame((_, delta) => {
    if (!still) meadow.time += Math.min(delta, 0.1);
    const { time } = meadow;
    shared.uTime.value = time;

    // Where the grass shakes: under whatever moved through it this frame,
    // and where it was clicked a moment ago. The strongest few are drawn.
    rustles.length = 0;
    for (const rustle of meadow.moving) rustles.push(rustle);
    meadow.moving.length = 0;
    meadow.shakes = meadow.shakes.filter((shake) => time - shake.at < SHAKE_TIME);
    for (const shake of meadow.shakes) {
      rustles.push({
        x: shake.x,
        z: shake.z,
        strength: shake.strength * (1 - (time - shake.at) / SHAKE_TIME),
      });
    }
    rustles.sort((a, b) => b.strength - a.strength);
    for (let i = 0; i < RUSTLE_SLOTS; i++) {
      const rustle = rustles[i];
      shared.uRustles.value[i].set(
        rustle ? rustle.x : 0,
        rustle ? rustle.z : 0,
        rustle ? rustle.strength : 0,
      );
    }

    // The bell's ring of light: it widens at a steady speed and fades.
    const age = time - meadow.ring.at;
    shared.uRing.value.set(
      BELL_SPOT[0],
      BELL_SPOT[1],
      age * RING_SPEED,
      age < RING_TIME ? (1 - age / RING_TIME) ** 1.5 : 0,
    );
  });

  function rustleGrass(click) {
    if (!still) meadow.clicks.push(click);
  }

  function throwOne({ x, z }) {
    if (!still) throwBerry(meadow, x, z);
  }

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera stays in front of the meadow, above the ground and
          inside the walls of trees. */}
      <OrbitControls
        target={CAMERA_TARGET}
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minDistance={CAMERA_MIN_DISTANCE}
        maxDistance={CAMERA_MAX_DISTANCE}
        minPolarAngle={THREE.MathUtils.degToRad(CAMERA_MIN_POLAR)}
        maxPolarAngle={THREE.MathUtils.degToRad(CAMERA_MAX_POLAR)}
        minAzimuthAngle={-MAX_AZIMUTH}
        maxAzimuthAngle={MAX_AZIMUTH}
      />

      <NightSky still={still} />
      <Terrain onThrow={throwOne} />
      <Pond />
      <Trees />
      <TallGrass low={low} onRustle={rustleGrass} />
      <CardShop />
      <ShrineBell meadow={meadow} still={still} />

      <GrassCreatures meadow={meadow} still={still} />
      <Berries meadow={meadow} />
      <RidgeBeasts meadow={meadow} still={still} />
      <Birds meadow={meadow} still={still} />
      <GreatBirds meadow={meadow} still={still} />
      <SkyRibbon meadow={meadow} still={still} />
      <Fireflies meadow={meadow} low={low} />

      {/* The composer turns the renderer's own tone mapping off, so it is
          done here instead, after the bloom: the bloom then sees how bright
          things really are and picks out only the lit pixels. No
          multisampling: it would soften the edges of the pixels. */}
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={BLOOM_INTENSITY}
          luminanceThreshold={BLOOM_THRESHOLD}
          luminanceSmoothing={BLOOM_SMOOTHING}
          mipmapBlur
        />
        <Vignette darkness={VIGNETTE_DARKNESS} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}
