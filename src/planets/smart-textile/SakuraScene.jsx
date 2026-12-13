// src/planets/smart-textile/SakuraScene.jsx
// The Smart-Textile App's scene: a moonlit sakura garden. An old cherry tree
// stands on an island in a still pond, with a torii gate in the water beside
// it and a great moon behind. Its crown beats like a heart, a nod to the
// vital signs the app reads. A click on the tree sends a gust through it and
// across the pond, a click on a lantern lights it or sets it afloat, and the
// koi come to a click on the water.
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

import { createPetalTexture } from "../../shared/petalTexture";
import { prefersReducedMotion } from "../../shared/warp";
import Island from "./Island";
import Koi from "./Koi";
import Lanterns from "./Lanterns";
import NightSky from "./NightSky";
import Petals from "./Petals";
import Pond from "./Pond";
import SakuraTree from "./SakuraTree";
import ToriiGate from "./ToriiGate";
import { shoreRadius } from "./islandShape";
import { UNMIRRORED } from "./layers";
import { MOON_DIRECTION } from "./skyDirection";
import { buildTreeLayout } from "./treeLayout";
import {
  AMBIENT_COLOR,
  AMBIENT_INTENSITY,
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  BREEZE,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  FILL_LIGHT_COLOR,
  FILL_LIGHT_INTENSITY,
  FILL_LIGHT_POSITION,
  GUST_COOLDOWN,
  GUST_LENGTH,
  GUST_MIN_TURN,
  GUST_RISE,
  GUST_SPEED,
  KOI_FEED_REACH,
  MOONLIGHT_COLOR,
  MOONLIGHT_INTENSITY,
  NARROW_WIDTH,
  SLEEPING_TAB_FPS,
  VIGNETTE_DARKNESS,
} from "./tuning";

const MAX_AZIMUTH = THREE.MathUtils.degToRad(CAMERA_MAX_AZIMUTH);
// The moon's light falls on the garden from where the moon is.
const MOONLIGHT_POSITION = MOON_DIRECTION.clone().multiplyScalar(100).toArray();

export default function SakuraScene() {
  const still = useMemo(() => prefersReducedMotion(), []);
  const narrow = useThree((state) => state.size.width < NARROW_WIDTH);
  const setDpr = useThree((state) => state.setDpr);
  const camera = useThree((state) => state.camera);
  const clock = useThree((state) => state.clock);

  // Set when the frame rate sags: the scene then draws fewer pixels, fewer
  // petals and a smaller mirror.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);
  const low = narrow || struggling;

  // The camera sees what the pond's mirror is kept from seeing.
  useEffect(() => {
    camera.layers.enable(UNMIRRORED);
  }, [camera]);

  const layout = useMemo(() => buildTreeLayout(), []);
  const petal = useMemo(() => createPetalTexture(), []);
  useEffect(() => () => petal.dispose(), [petal]);

  // The wind, shared by the tree, the petals and the paper lanterns. It is
  // changed every frame and read every frame, so it is kept out of React's
  // state.
  const wind = useMemo(
    () => ({
      clock: 0, // seconds the garden has been moving
      spin: 0, // the petals' own clock: it runs fast in a gust, so they whirl
      gust: 0, // how strong the gust is right now, 0 to 1
      gusts: 0, // how many there have been
      gustAt: -Infinity, // when the last one began, on `clock`
      angle: Math.random() * Math.PI * 2, // which way the last one blew
      heading: new THREE.Vector2(1, 0), // the same, as a direction along x and z
      carried: new THREE.Vector2(), // how far the wind has carried things, x and z
      blown: new THREE.Vector2(), // the same, counting the gusts only
    }),
    [],
  );

  // What the pond tells the koi: where the pointer is, and the last click.
  const water = useMemo(
    () => ({
      pointer: { on: false, x: 0, z: 0 },
      feed: { x: 0, z: 0, at: -Infinity },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (still) return;
    const dt = Math.min(delta, 0.1);
    wind.clock += dt;

    // A gust rises fast and dies away slowly.
    const age = wind.clock - wind.gustAt;
    wind.gust =
      age < GUST_RISE
        ? age / GUST_RISE
        : Math.exp(-(age - GUST_RISE) / (GUST_LENGTH / 3));

    const speed = GUST_SPEED * wind.gust;
    wind.carried.x += (BREEZE[0] + wind.heading.x * speed) * dt;
    wind.carried.y += (BREEZE[1] + wind.heading.y * speed) * dt;
    wind.blown.x += wind.heading.x * speed * dt;
    wind.blown.y += wind.heading.y * speed * dt;
    wind.spin += dt * (1 + 2.5 * wind.gust);
  });

  function blow() {
    if (wind.clock - wind.gustAt < GUST_COOLDOWN) return;

    // A new direction every time: anywhere round the compass, except close
    // to the way the last gust blew.
    const least = THREE.MathUtils.degToRad(GUST_MIN_TURN);
    wind.angle += least + Math.random() * (Math.PI * 2 - 2 * least);
    wind.heading.set(Math.cos(wind.angle), Math.sin(wind.angle));

    wind.gustAt = wind.clock;
    wind.gusts += 1;
  }

  function trackPointer(point) {
    water.pointer.on = point !== null;
    if (point) {
      water.pointer.x = point.x;
      water.pointer.z = point.z;
    }
  }

  function feedKoi(point) {
    // Not under the island, which the click passes straight through, and
    // not far out where no fish goes.
    const fromIsland = Math.hypot(point.x, point.z);
    const shore = shoreRadius(Math.atan2(point.z, point.x));
    if (fromIsland < shore + 1 || fromIsland > KOI_FEED_REACH) return;
    water.feed.x = point.x;
    water.feed.z = point.z;
    water.feed.at = clock.elapsedTime;
  }

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera stays in front of the garden and above the water. */}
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

      <ambientLight color={AMBIENT_COLOR} intensity={AMBIENT_INTENSITY} />
      <directionalLight
        color={MOONLIGHT_COLOR}
        intensity={MOONLIGHT_INTENSITY}
        position={MOONLIGHT_POSITION}
      />
      <directionalLight
        color={FILL_LIGHT_COLOR}
        intensity={FILL_LIGHT_INTENSITY}
        position={FILL_LIGHT_POSITION}
      />

      <NightSky still={still} />
      <Pond
        low={low}
        still={still}
        onPointer={trackPointer}
        onClick={feedKoi}
      />
      <Island />
      <SakuraTree
        layout={layout}
        petal={petal}
        wind={wind}
        low={low}
        still={still}
        onGust={blow}
      />
      <Petals petal={petal} twigs={layout.twigs} wind={wind} low={low} />
      <ToriiGate />
      <Lanterns wind={wind} still={still} />
      <Koi water={water} still={still} />

      {/* The composer turns the renderer's own tone mapping off, so it is
          done here instead, after the bloom: the bloom then sees how bright
          things really are and picks out only the moon, the lanterns and
          the brightest petals. */}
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
