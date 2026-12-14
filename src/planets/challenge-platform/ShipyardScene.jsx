// src/planets/challenge-platform/ShipyardScene.jsx
// The Challenge Platform page's scene: a space station being built in orbit
// over an amber world. What is built of the real platform is solid and lit,
// what is being built is a frame, and what is only planned is drawn in
// lines (parts.js says which is which). Eight finished ships are moored
// along the back of the dock: the other planets of the galaxy.
//
// A click on the database bay sends a drone to weld a plate on. A click on
// the drafting office turns the station into its drawing, and back. A click
// on a docking port sends a team's entry through the station. A click on
// anything else scans it.
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Starfield from "../../shared/Starfield";
import { prefersReducedMotion } from "../../shared/warp";
import Blueprint from "./Blueprint";
import DatabaseBay from "./DatabaseBay";
import Drones from "./Drones";
import EntryLight from "./EntryLight";
import Fleet from "./Fleet";
import ScanRing from "./ScanRing";
import Sparks from "./Sparks";
import Station from "./Station";
import World from "./World";
import { createKit } from "./kit";
import { shared } from "./shared";
import {
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_FIT_ASPECT,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  COLORS,
  FILL_STRENGTH,
  LAMP_BLINK_EVERY,
  LAMP_BRIGHTNESS,
  NARROW_WIDTH,
  SLEEPING_TAB_FPS,
  STAR_COUNT,
  STAR_COUNT_LOW,
  SUN_COLOR,
  SUN_DIRECTION,
  SUN_STRENGTH,
  VIGNETTE_DARKNESS,
  WORK_LIGHT_COLOR,
  WORK_LIGHT_DIRECTION,
  WORK_LIGHT_STRENGTH,
  WORLD_DAY,
  WORLD_GLOW_STRENGTH,
} from "./tuning";

const { degToRad } = THREE.MathUtils;
const MAX_AZIMUTH = degToRad(CAMERA_MAX_AZIMUTH);
const TARGET = new THREE.Vector3(...CAMERA_TARGET);
const SUN_SPOT = new THREE.Vector3(...SUN_DIRECTION).normalize().multiplyScalar(120).toArray();
const WORK_LIGHT_SPOT = new THREE.Vector3(...WORK_LIGHT_DIRECTION)
  .normalize()
  .multiplyScalar(120)
  .toArray();
const BLINK_LASTS = 0.22; // seconds a running light is on for

const bufferSize = new THREE.Vector2(); // scratch

/** What a click on the thing with this id does. */
function act(yard, id) {
  if (id === "office") {
    yard.toggleDrawing();
  } else if (id === "bay" && yard.canWeld) {
    // With every drone out, or no plate left to fit, the bay only lights.
    if (!yard.weld()) yard.flare("bay", 0.6);
  } else if (id.startsWith("port-")) {
    if (!yard.followEntry()) yard.flare(id, 0.6);
  } else {
    yard.scanPart(id);
  }
}

/**
 * @param {Object} props.yard - the scene's state
 * @param {Function} props.onHover - called with the id of the part the pointer is on, or null
 * @param {Function} props.onPick - called with a part's id when it is clicked
 */
export default function ShipyardScene({ yard, onHover, onPick }) {
  const still = useMemo(() => prefersReducedMotion(), []);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const setDpr = useThree((state) => state.setDpr);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const controls = useThree((state) => state.controls);
  const narrow = width < NARROW_WIDTH;

  const kit = useMemo(() => createKit(), []);
  useEffect(() => () => kit.dispose(), [kit]);
  const amber = useMemo(() => new THREE.Color(COLORS.amber), []);

  // The wipe cuts each material with a plane of its own, which the renderer
  // only allows when asked.
  useEffect(() => {
    gl.localClippingEnabled = true;
    return () => {
      gl.localClippingEnabled = false;
    };
  }, [gl]);

  // Set when the frame rate sags: the scene then draws fewer pixels and stars.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  useEffect(() => {
    yard.still = still;
  }, [yard, still]);

  // In development the scene can be looked into from the browser console:
  // `yard.state.platesOn`, `yard.state.weld()`, `yard.state.toggleDrawing()`.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.yard = { state: yard, camera, shared, gl, scene, kit };
    return () => delete window.yard;
  }, [yard, camera, gl, scene, kit]);

  // On a tall, narrow screen the camera backs off until the whole station
  // fits across it. `fit` is how many times further: 1 on a wide screen.
  const fit = Math.max(1, CAMERA_FIT_ASPECT / (width / height));
  const lastFit = useRef(1);
  useEffect(() => {
    camera.position.sub(TARGET).multiplyScalar(fit / lastFit.current).add(TARGET);
    lastFit.current = fit;
    controls?.update();
  }, [camera, controls, fit]);

  useFrame((_, delta) => {
    yard.advance(Math.min(delta, 0.1));
    kit.setWipe(yard.wipe.normal, yard.wipe.place);

    // The running lights flash together, briefly.
    const on = still || yard.time % LAMP_BLINK_EVERY < BLINK_LASTS;
    kit.blinker.color.copy(amber).multiplyScalar(LAMP_BRIGHTNESS * (on ? 1.3 : 0.1));

    shared.uTime.value = still ? 0 : yard.time;
    shared.uPixels.value =
      gl.getDrawingBufferSize(bufferSize).y / (2 * Math.tan(degToRad(camera.fov) / 2));
  });

  const pick = (id) => {
    act(yard, id);
    onPick?.(id);
  };
  const part = { kit, yard, onHover, onPick: pick };

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera stays on its own side of the station. */}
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

      {/* The sun, from behind; the yard's work lights, from the front; the
          light the world throws up from below; and a little light from
          nowhere, so nothing is quite black. */}
      <directionalLight position={SUN_SPOT} color={SUN_COLOR} intensity={SUN_STRENGTH} />
      <directionalLight
        position={WORK_LIGHT_SPOT}
        color={WORK_LIGHT_COLOR}
        intensity={WORK_LIGHT_STRENGTH}
      />
      <hemisphereLight args={["#1B2A44", WORLD_DAY, WORLD_GLOW_STRENGTH]} />
      <ambientLight intensity={FILL_STRENGTH} />

      <Starfield count={low ? STAR_COUNT_LOW : STAR_COUNT} />
      <World yard={yard} />

      <Station {...part} />
      <DatabaseBay {...part} />
      <Fleet {...part} />
      <Drones kit={kit} yard={yard} />
      <Sparks yard={yard} />

      <Blueprint kit={kit} yard={yard} />
      <ScanRing yard={yard} />
      <EntryLight yard={yard} />

      {/* The composer turns the renderer's own tone mapping off, so it is
          done here instead, after the bloom: the bloom then sees how bright
          things really are and picks out only the lit ones. */}
      <EffectComposer multisampling={struggling ? 0 : 4}>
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
