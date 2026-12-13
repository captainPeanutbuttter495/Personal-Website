// src/planets/about-me/HomeWorldScene.jsx
// The About Me scene: the home world. The shore of the planet everything
// else on the site orbits, at night. The moon hangs over the sea, the other
// planets are out among the stars, and the lighthouse throws the beam the
// galaxy shows as the pulsar. On the island are four things, one for each
// panel: the lighthouse (About Me), the capsule and its rocket (Work
// Experience), the flag and flight case (Resume) and the campfire
// (Interests). A click on one plays with it; a double-click opens its panel.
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
import Campfire from "./Campfire";
import Capsule from "./Capsule";
import FlagAndCase from "./FlagAndCase";
import Island from "./Island";
import Lighthouse from "./Lighthouse";
import Moon from "./Moon";
import NightLight from "./NightLight";
import NightSky from "./NightSky";
import Rocket from "./Rocket";
import Sea from "./Sea";
import SeaGlow from "./SeaGlow";
import SkyPlanets from "./SkyPlanets";
import { UNMIRRORED } from "./layers";
import { addRing, createRings } from "./rings";
import { SKY_PLANETS } from "./skyPlanetList";
import {
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  DEPART_FOV,
  DEPART_TIME,
  GLOW_CLICK_REACH,
  NARROW_WIDTH,
  PLANE_LANDING_RING,
  ROCKET_LIFTOFF_RING,
  SLEEPING_TAB_FPS,
  VIGNETTE_DARKNESS,
} from "./tuning";

const { degToRad } = THREE.MathUtils;
const MAX_AZIMUTH = degToRad(CAMERA_MAX_AZIMUTH);

/**
 * @param {Object|null} props.departing - the planet being flown to, once one
 *   in the sky has been clicked
 * @param {Function} props.onDepart - called with a planet in the sky when it
 *   is clicked
 */
export default function HomeWorldScene({ departing, onDepart }) {
  const still = useMemo(() => prefersReducedMotion(), []);
  const narrow = useThree((state) => state.size.width < NARROW_WIDTH);
  const setDpr = useThree((state) => state.setDpr);
  const camera = useThree((state) => state.camera);
  const clock = useThree((state) => state.clock);
  const controls = useThree((state) => state.controls);

  // Set when the frame rate sags: the scene then draws fewer pixels and a
  // smaller mirror in the sea.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  // The camera sees what the sea's mirror is kept from seeing.
  useEffect(() => {
    camera.layers.enable(UNMIRRORED);
  }, [camera]);

  // The rings of light on the sea. They are changed and read every frame,
  // so they are kept out of React's state.
  const rings = useMemo(() => createRings(), []);

  // The rocket's launch, which the capsule sets off too.
  const launchRef = useRef(null);

  function stirSea(point) {
    if (Math.hypot(point.x, point.z) > GLOW_CLICK_REACH) return;
    addRing(rings, point.x, point.z, clock.elapsedTime);
  }

  function ringAt(size) {
    return (x, z) => addRing(rings, x, z, clock.elapsedTime, size);
  }

  // Flying to a planet: the camera turns to it and closes in.
  const aim = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, delta) => {
    if (!departing) return;
    const entry = SKY_PLANETS.find((one) => one.planet === departing);
    if (!entry) return;
    if (controls) controls.enabled = false;

    const dt = Math.min(delta, 0.1);
    // A camera looks along its -z and anything else along its +z, so this
    // is turned to face straight away from the planet.
    aim.position.copy(camera.position);
    aim.lookAt(
      2 * camera.position.x - entry.position.x,
      2 * camera.position.y - entry.position.y,
      2 * camera.position.z - entry.position.z,
    );
    camera.quaternion.slerp(aim.quaternion, 1 - Math.exp((-5 * dt) / DEPART_TIME));
    camera.fov += (DEPART_FOV - camera.fov) * (1 - Math.exp((-3.5 * dt) / DEPART_TIME));
    camera.updateProjectionMatrix();
  });

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      <NightLight />

      {/* The camera stays in front of the island and above the sea. */}
      <OrbitControls
        makeDefault
        target={CAMERA_TARGET}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={CAMERA_MIN_DISTANCE}
        maxDistance={CAMERA_MAX_DISTANCE}
        minPolarAngle={degToRad(CAMERA_MIN_POLAR)}
        maxPolarAngle={degToRad(CAMERA_MAX_POLAR)}
        minAzimuthAngle={-MAX_AZIMUTH}
        maxAzimuthAngle={MAX_AZIMUTH}
      />

      <NightSky still={still} />
      <Moon />
      <SkyPlanets onDepart={onDepart} />

      <Sea low={low} still={still} onClick={stirSea} />
      <SeaGlow rings={rings} />
      <Island />

      <Lighthouse still={still} />
      <Capsule still={still} onLaunch={() => launchRef.current?.()} />
      <Rocket
        still={still}
        launchRef={launchRef}
        onLiftOff={ringAt(ROCKET_LIFTOFF_RING)}
      />
      <FlagAndCase still={still} onLand={ringAt(PLANE_LANDING_RING)} />
      <Campfire still={still} />

      {/* The composer turns the renderer's own tone mapping off, so it is
          done here instead, after the bloom: the bloom then sees how bright
          things really are and picks out the moon, the fire, the lamp and
          the planets. */}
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
