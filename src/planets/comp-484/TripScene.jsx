// src/planets/comp-484/TripScene.jsx
// COMP 484's scene: an LSD trip that builds. The page opens on the burst of
// rainbow particles it has always had, and then the trip comes up: colours
// deepen, the picture breathes, trails turn rainbow, mirrors fold it into a
// kaleidoscope and it starts to fall into a tunnel. A tab from the blotter
// sheet takes it deeper, the water brings it down, the eye turns the
// kaleidoscope, the core lets you leave your body, and a click anywhere else
// sends a ripple through it all.
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import {
  BloomEffect,
  ChromaticAberrationEffect,
  HueSaturationEffect,
  VignetteEffect,
} from "postprocessing";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { prefersReducedMotion } from "../../shared/warp";
import AstralBody from "./AstralBody";
import BlotterSheet from "./BlotterSheet";
import { BreathingEffect } from "./BreathingEffect";
import { FeedbackPass } from "./FeedbackPass";
import FormConstants from "./FormConstants";
import { KaleidoscopeEffect } from "./KaleidoscopeEffect";
import Overlay from "./Overlay";
import ParticleSpiral from "./ParticleSpiral";
import { RippleEffect } from "./RippleEffect";
import ThirdEye from "./ThirdEye";
import WaterGlass from "./WaterGlass";
import {
  addRipple,
  advanceTrip,
  createTrip,
  drinkWater,
  ramp,
  takeTab,
  turnKaleidoscope,
} from "./trip";
import {
  AFTERGLOW_BLOOM,
  AFTERGLOW_FADE,
  AFTERGLOW_TRAILS,
  ASTRAL_TUNNEL_PULL,
  BLOOM_INTENSITY,
  BLOOM_RANGE,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  BREATHING_RANGE,
  CAMERA_FOV,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_POSITION,
  CAMERA_TARGET,
  CLICK_SLOP,
  FRINGE_OFFSET,
  FRINGE_RANGE,
  KALEIDOSCOPE_RANGE,
  NARROW_WIDTH,
  PROP_FORWARD,
  PROP_HEIGHT,
  PROP_MARGIN,
  PROP_NARROW_SCALE,
  PROP_SPREAD,
  RAINBOW_TRAILS_RANGE,
  RUSH_BLOOM,
  RUSH_ZOOM,
  SATURATION_BOOST,
  SATURATION_RANGE,
  SLEEPING_TAB_FPS,
  TRAILS_RANGE,
  TRAIL_DECAY_PEAK,
  TRAIL_DECAY_SOBER,
  TRAIL_HUE_SHIFT,
  TUNNEL_RANGE,
  TUNNEL_TURN,
  TUNNEL_ZOOM,
  VIGNETTE_DARKNESS,
} from "./tuning";

const MAX_AZIMUTH = THREE.MathUtils.degToRad(CAMERA_MAX_AZIMUTH);
// Half the height of what the camera sees where the sheet and the glass
// float, as the page opens.
const PROP_VIEW =
  (CAMERA_POSITION[2] - PROP_FORWARD) *
  Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);

export default function TripScene() {
  const still = useMemo(() => prefersReducedMotion(), []);
  const narrow = useThree((state) => state.size.width < NARROW_WIDTH);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const setDpr = useThree((state) => state.setDpr);

  // Set when the frame rate sags: the scene then draws fewer pixels, half
  // the particles, and keeps its trails at half size.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  const trip = useMemo(() => createTrip(), []);
  const controls = useRef(null);

  // While developing, the trip can be steered from the browser's console:
  // `trip.target = 1` goes straight to the peak, `trip.level` reads it.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.trip = trip;
    return () => delete window.trip;
  }, [trip]);

  // Goes up each time the water is drunk, which puts the sheet back.
  const [refills, setRefills] = useState(0);

  useFrame(({ pointer }, delta) => {
    advanceTrip(trip, Math.min(delta, 0.1), pointer, still);
  });

  // The sheet at the lower left and the glass at the lower right, brought in
  // toward the middle on a narrow screen so neither is off the edge.
  const spread = Math.max(
    1.5,
    Math.min(PROP_SPREAD, PROP_VIEW * aspect - PROP_MARGIN),
  );
  const propScale = narrow ? PROP_NARROW_SCALE : 1;

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera stays in front: the things to click are placed for a
          view from there. */}
      <OrbitControls
        ref={controls}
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

      {/* What the trip is done to. */}
      <FormConstants trip={trip} />
      <ParticleSpiral trip={trip} low={low} />

      {/* What it is left off: the things to click. */}
      <Overlay>
        {/* Far behind everything, to catch the clicks that hit nothing
            else. Each one starts a ripple where it landed. */}
        <mesh
          visible={false}
          onClick={(e) => {
            if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
            addRipple(trip, e.pointer.x * 0.5 + 0.5, e.pointer.y * 0.5 + 0.5);
          }}
        >
          <sphereGeometry args={[150, 16, 12]} />
          <meshBasicMaterial side={THREE.BackSide} transparent opacity={0} />
        </mesh>

        <ThirdEye
          trip={trip}
          scale={propScale}
          still={still}
          onTurn={() => turnKaleidoscope(trip)}
        />
        <BlotterSheet
          trip={trip}
          position={[-spread, PROP_HEIGHT, PROP_FORWARD]}
          scale={propScale}
          refills={refills}
          still={still}
          onTake={(flavour) => takeTab(trip, flavour)}
        />
        <WaterGlass
          trip={trip}
          position={[spread, PROP_HEIGHT, PROP_FORWARD]}
          scale={propScale}
          still={still}
          onDrink={() => {
            drinkWater(trip);
            setRefills((count) => count + 1);
          }}
        />
        <AstralBody trip={trip} controls={controls} still={still} />
      </Overlay>

      <Effects trip={trip} still={still} struggling={struggling} />
    </>
  );
}

/**
 * Everything laid over the finished picture, and the one place the trip's
 * level is turned into amounts of each effect. Kept apart and memoised
 * because the effects are rebuilt (and their shader compiled again) every
 * time this renders: this way a click on the sheet or the glass does not
 * cause that.
 *
 * No tone mapping: the page never had any, and the colours are meant to be
 * as loud as the screen can make them.
 */
const Effects = memo(function Effects({ trip, still, struggling }) {
  const feedback = useMemo(() => new FeedbackPass(), []);
  const ripples = useMemo(() => new RippleEffect(), []);
  const breathing = useMemo(() => new BreathingEffect(), []);
  const kaleidoscope = useMemo(() => new KaleidoscopeEffect(), []);
  // The library's own effects are built here too, not written as its
  // components: those cannot be given a ref, and each of these is changed
  // every frame.
  const fringe = useMemo(
    () =>
      new ChromaticAberrationEffect({
        offset: new THREE.Vector2(0, 0),
        radialModulation: true,
        modulationOffset: 0.2,
      }),
    [],
  );
  const bloom = useMemo(
    () =>
      new BloomEffect({
        intensity: 0,
        luminanceThreshold: BLOOM_THRESHOLD,
        luminanceSmoothing: BLOOM_SMOOTHING,
        mipmapBlur: true,
      }),
    [],
  );
  const colour = useMemo(() => new HueSaturationEffect(), []);
  const vignette = useMemo(() => new VignetteEffect({ darkness: 0 }), []);

  useEffect(
    () => () => {
      for (const effect of [
        feedback,
        ripples,
        breathing,
        kaleidoscope,
        fringe,
        bloom,
        colour,
        vignette,
      ]) {
        effect.dispose();
      }
    },
    [feedback, ripples, breathing, kaleidoscope, fringe, bloom, colour, vignette],
  );

  // No trails at all when nothing may move.
  useEffect(() => {
    feedback.enabled = !still;
  }, [feedback, still]);
  useEffect(() => {
    feedback.setScale(struggling ? 0.5 : 1);
  }, [feedback, struggling]);

  useFrame(() => {
    const level = trip.level;
    const glow = trip.afterglow;
    const tunnel = ramp(level, TUNNEL_RANGE);

    // Trails, and the tunnel they become.
    feedback.decay = Math.max(
      THREE.MathUtils.lerp(
        TRAIL_DECAY_SOBER,
        TRAIL_DECAY_PEAK,
        ramp(level, TRAILS_RANGE),
      ),
      glow * AFTERGLOW_TRAILS,
    );
    feedback.hue =
      TRAIL_HUE_SHIFT * ramp(level, RAINBOW_TRAILS_RANGE) * trip.tunnelDir;
    feedback.zoom =
      1 +
      TUNNEL_ZOOM * tunnel +
      RUSH_ZOOM * trip.rush +
      ASTRAL_TUNNEL_PULL * trip.astral.surge;
    feedback.turn = TUNNEL_TURN * tunnel * trip.tunnelDir;
    feedback.centre.set(trip.centre.x, trip.centre.y);

    ripples.follow(trip);

    breathing.amount = still ? 0 : ramp(level, BREATHING_RANGE);
    breathing.clock = trip.clock;

    // A click on the eye shows the mirrors for a moment whatever the level,
    // and a blink hides them while their number changes.
    kaleidoscope.amount =
      Math.max(ramp(level, KALEIDOSCOPE_RANGE), trip.glimpse) * trip.blink;
    kaleidoscope.folds = trip.folds;
    kaleidoscope.turn = trip.mirrorTurn;
    kaleidoscope.centre.set(trip.centre.x, trip.centre.y);

    const offset = FRINGE_OFFSET * ramp(level, FRINGE_RANGE);
    fringe.offset.set(offset, offset * 0.5);

    bloom.intensity =
      BLOOM_INTENSITY * ramp(level, BLOOM_RANGE) +
      RUSH_BLOOM * trip.rush +
      AFTERGLOW_BLOOM * glow;

    colour.hue = trip.hue;
    colour.saturation =
      SATURATION_BOOST * ramp(level, SATURATION_RANGE) - AFTERGLOW_FADE * glow;

    vignette.darkness = VIGNETTE_DARKNESS * ramp(level, BLOOM_RANGE);
  });

  // The order matters. The trails are laid first, on the plain picture. Then
  // the picture is bent: ripples where they were clicked, breathing, and the
  // mirrors last so they fold all of it. Then colour.
  return (
    <EffectComposer multisampling={0}>
      <primitive object={feedback} dispose={null} />
      <primitive object={ripples} dispose={null} />
      <primitive object={breathing} dispose={null} />
      <primitive object={kaleidoscope} dispose={null} />
      <primitive object={fringe} dispose={null} />
      <primitive object={bloom} dispose={null} />
      <primitive object={colour} dispose={null} />
      <primitive object={vignette} dispose={null} />
    </EffectComposer>
  );
});
