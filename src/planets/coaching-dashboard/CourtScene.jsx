// src/planets/coaching-dashboard/CourtScene.jsx
// The Coaching Dashboard page's scene: a volleyball court at night that is
// also a scan room. An athlete made of points, in the smart shirt, waits on
// one half; a trace of the vital in view runs round the court; a scoreboard
// hangs over the net; and the path the data takes, from the shirt to a
// coach's note, hovers along the far side as lit stations.
//
// A click on the ball starts a rally, which works the heart. A click on the
// athlete scans it and sends a day's reading down the data path. A click on
// the scoreboard changes the vital in view. A click on the core asks Claude
// for a note. Every reading here is simulated.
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

import { prefersReducedMotion } from "../../shared/warp";
import Athlete from "./Athlete";
import Backdrop from "./Backdrop";
import Ball from "./Ball";
import ClaudeCore from "./ClaudeCore";
import Court from "./Court";
import DataPath from "./DataPath";
import Net from "./Net";
import ScanPlane from "./ScanPlane";
import Scoreboard from "./Scoreboard";
import Station from "./Station";
import TraceRibbon from "./TraceRibbon";
import { shared } from "./shared";
import { STATIONS } from "./stations";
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
  NARROW_WIDTH,
  SLEEPING_TAB_FPS,
  VIGNETTE_DARKNESS,
} from "./tuning";

const { degToRad } = THREE.MathUtils;
const MAX_AZIMUTH = degToRad(CAMERA_MAX_AZIMUTH);
const TARGET = new THREE.Vector3(...CAMERA_TARGET);

// The stations that have a shape of their own: the wearables are the
// athlete, and the core is drawn apart.
const HOVERING = STATIONS.map((station, index) => ({ station, index })).filter(
  ({ station }) => station.id !== "wearables" && station.id !== "claude",
);

const bufferSize = new THREE.Vector2(); // scratch

/**
 * @param {Object} props.lab - the scene's state
 * @param {Function} props.onHover - called with the id of the station the pointer is on, or null
 * @param {Function} props.onPick - called with a station's id when it is clicked
 */
export default function CourtScene({ lab, onHover, onPick }) {
  const still = useMemo(() => prefersReducedMotion(), []);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const setDpr = useThree((state) => state.setDpr);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const controls = useThree((state) => state.controls);
  const narrow = width < NARROW_WIDTH;

  // Set when the frame rate sags: the scene then draws fewer pixels, points
  // and seats.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  useEffect(() => {
    lab.still = still;
  }, [lab, still]);

  // In development the scene can be looked into from the browser console:
  // `lab.state.bpm`, `lab.state.serve()`, `lab.state.askClaude()`.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.lab = { state: lab, camera, shared, gl, scene };
    return () => delete window.lab;
  }, [lab, camera, gl, scene]);

  // On a tall, narrow screen the camera backs off until the whole court
  // fits across it. `fit` is how many times further: 1 on a wide screen.
  const fit = Math.max(1, CAMERA_FIT_ASPECT / (width / height));
  const lastFit = useRef(1);
  useEffect(() => {
    camera.position.sub(TARGET).multiplyScalar(fit / lastFit.current).add(TARGET);
    lastFit.current = fit;
    controls?.update();
  }, [camera, controls, fit]);

  useFrame((_, delta) => {
    lab.advance(Math.min(delta, 0.1));

    shared.uTime.value = still ? 0 : lab.time;
    shared.uBeat.value = lab.beat;
    shared.uPixels.value =
      gl.getDrawingBufferSize(bufferSize).y / (2 * Math.tan(degToRad(camera.fov) / 2));
  });

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera stays on its own side of the court, above the floor. */}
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
      <Court lab={lab} />
      <Net />
      <TraceRibbon lab={lab} />

      <Athlete lab={lab} low={low} onHover={onHover} onPick={onPick} />
      <ScanPlane lab={lab} />
      <Ball lab={lab} />
      <Scoreboard lab={lab} />

      <DataPath lab={lab} />
      {HOVERING.map(({ station, index }) => (
        <Station
          key={station.id}
          station={station}
          index={index}
          lab={lab}
          onHover={onHover}
          onPick={onPick}
        />
      ))}
      <ClaudeCore lab={lab} onHover={onHover} onPick={onPick} />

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
