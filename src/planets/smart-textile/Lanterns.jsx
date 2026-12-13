// src/planets/smart-textile/Lanterns.jsx
// The stone lanterns on the island, which a click lights or puts out, and
// the paper lanterns: one waits by the shore, and a click sets it afloat on
// the pond, where a gust of wind pushes it along.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Hint from "./Hint";
import { islandHeightAt } from "./islandShape";
import {
  CLICK_SLOP,
  LANTERN_COLOR,
  LANTERN_GLOW,
  LANTERN_LIGHT,
  LANTERN_LIGHT_REACH,
  PAPER_LANTERN_BOB,
  PAPER_LANTERN_COLOR,
  PAPER_LANTERN_DRIFT,
  PAPER_LANTERN_FAN,
  PAPER_LANTERN_GLOW,
  PAPER_LANTERN_GUST,
  PAPER_LANTERN_LEAN,
  PAPER_LANTERN_LIFE,
  PAPER_LANTERN_LIMIT,
  PAPER_LANTERN_PUSH,
  PAPER_LANTERN_PUSH_TIME,
  PAPER_LANTERN_SPOT,
  STONE_COLOR,
  STONE_LANTERN_SCALE,
  STONE_LANTERN_SPOTS,
} from "./tuning";

const LIT = new THREE.Color(LANTERN_COLOR).multiplyScalar(LANTERN_GLOW);
const UNLIT = new THREE.Color("#17120E");
const PAPER = new THREE.Color(PAPER_LANTERN_COLOR).multiplyScalar(
  PAPER_LANTERN_GLOW,
);

const FIRE_BOX_HEIGHT = 2.45; // where a stone lantern's light sits
const CORNERS = [
  [-0.3, -0.3],
  [-0.3, 0.3],
  [0.3, -0.3],
  [0.3, 0.3],
];

/** Pointer handlers for a thing that is clicked: `set` takes its hover state. */
function clickable(set, onClick) {
  return {
    onClick: (e) => {
      e.stopPropagation();
      if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
      onClick();
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      set(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      set(false);
      document.body.style.cursor = "default";
    },
  };
}

/* ---------------- stone lanterns ---------------- */

function StoneLantern({ spot, stone }) {
  const [lit, setLit] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [x, z] = spot;

  return (
    // Sunk a little, so its foot does not hover on the slope.
    <group
      position={[x, islandHeightAt(x, z) - 0.12, z]}
      scale={STONE_LANTERN_SCALE}
      {...clickable(setHovered, () => setLit((was) => !was))}
    >
      <mesh material={stone} position={[0, 0.175, 0]}>
        <cylinderGeometry args={[0.62, 0.8, 0.35, 6]} />
      </mesh>
      <mesh material={stone} position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.2, 0.26, 1.5, 8]} />
      </mesh>
      <mesh material={stone} position={[0, 1.975, 0]}>
        <cylinderGeometry args={[0.72, 0.5, 0.25, 6]} />
      </mesh>

      {/* The fire box: four posts with the light showing between them. */}
      {CORNERS.map(([cx, cz]) => (
        <mesh key={`${cx} ${cz}`} material={stone} position={[cx, FIRE_BOX_HEIGHT, cz]}>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
        </mesh>
      ))}
      <mesh position={[0, FIRE_BOX_HEIGHT, 0]}>
        <boxGeometry args={[0.52, 0.62, 0.52]} />
        <meshBasicMaterial color={lit ? LIT : UNLIT} />
      </mesh>

      <mesh material={stone} position={[0, 3.075, 0]}>
        <cylinderGeometry args={[0.12, 1.0, 0.55, 6]} />
      </mesh>
      <mesh material={stone} position={[0, 3.45, 0]}>
        <sphereGeometry args={[0.15, 10, 8]} />
      </mesh>

      <pointLight
        position={[0, FIRE_BOX_HEIGHT, 0]}
        color={LANTERN_COLOR}
        intensity={lit ? LANTERN_LIGHT : 0}
        distance={LANTERN_LIGHT_REACH}
        decay={2}
      />

      {hovered && (
        <Hint position={[0, 4.3, 0]}>
          {lit ? "click to put it out" : "click to light it"}
        </Hint>
      )}
    </group>
  );
}

/* ---------------- paper lanterns ---------------- */

const FADE_TIME = 2; // seconds a paper lantern takes to fade away
// Each lantern set afloat is turned this share of the fan round from the one
// before. Stepping by the golden ratio never lands two near each other, so
// no lantern follows another.
const FAN_STEP = 0.618034;

/** Tips a lantern over the way the gust is blowing, as far as it is blowing. */
function leanInGust(group, wind) {
  const lean = wind.gust * PAPER_LANTERN_LEAN;
  group.rotation.set(wind.heading.y * lean, 0, -wind.heading.x * lean);
}
const WAIT_GAP = 1; // seconds before the next one appears at the shore
const WAIT_GROW = 1.2; // seconds it takes to appear

/** The paper's glow: brightest at the candle, dimmer toward top and bottom. */
function createPaperTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  const glow = ctx.createLinearGradient(0, 0, 0, 64);
  glow.addColorStop(0, "rgb(150, 110, 80)");
  glow.addColorStop(0.6, "rgb(255, 255, 255)");
  glow.addColorStop(1, "rgb(190, 140, 100)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 4, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** One paper lantern: a glowing paper box on a small wooden float. */
function PaperLanternBody({ looks }) {
  return (
    <>
      <mesh material={looks.wood} position={[0, 0.06, 0]}>
        <boxGeometry args={[1.0, 0.08, 1.0]} />
      </mesh>
      <mesh material={looks.paper} position={[0, 0.575, 0]}>
        <boxGeometry args={[0.78, 0.95, 0.78]} />
      </mesh>
      <mesh material={looks.wood} position={[0, 1.07, 0]}>
        <boxGeometry args={[0.84, 0.05, 0.84]} />
      </mesh>
    </>
  );
}

/**
 * The lantern waiting at the shore. Appears a moment after `from`. A gust
 * tips it over but does not carry it off.
 */
function WaitingLantern({ from, looks, wind, still, onRelease }) {
  const ref = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    const now = clock.elapsedTime;
    const grown = THREE.MathUtils.smoothstep(now, from, from + WAIT_GROW);
    group.scale.setScalar(grown);
    group.visible = grown > 0;
    group.position.y = still ? 0 : Math.sin(now * 1.3) * PAPER_LANTERN_BOB;
    leanInGust(group, wind);
  });

  return (
    <group position={[PAPER_LANTERN_SPOT[0], 0, PAPER_LANTERN_SPOT[1]]}>
      <group ref={ref} {...clickable(setHovered, onRelease)}>
        <PaperLanternBody looks={looks} />
      </group>
      {hovered && <Hint position={[0, 2, 0]}>click to set it afloat</Hint>}
    </group>
  );
}

/**
 * A lantern afloat: pushed off from the shore, then drifting, then gone.
 * Every gust since it was set afloat has pushed it farther along.
 */
function DriftingLantern({ lantern, looks, wind, still, onGone }) {
  const ref = useRef();
  const bodyRef = useRef();
  const gone = useRef(false);

  useFrame(({ clock }) => {
    const group = ref.current;
    const body = bodyRef.current;
    if (!group || !body) return;
    const now = clock.elapsedTime;
    const age = now - lantern.born;

    // The push dies away; the slow drift goes on. Held still, the lantern
    // is simply where the push would have left it.
    const pushed = still
      ? lantern.push
      : lantern.push * (1 - Math.exp(-age / (PAPER_LANTERN_PUSH_TIME / 3)));
    const travelled = pushed + (still ? 0 : PAPER_LANTERN_DRIFT * age);

    const blownX = (wind.blown.x - lantern.blownFrom[0]) * PAPER_LANTERN_GUST;
    const blownZ = (wind.blown.y - lantern.blownFrom[1]) * PAPER_LANTERN_GUST;

    group.position.set(
      PAPER_LANTERN_SPOT[0] + lantern.heading[0] * travelled + blownX,
      still ? 0 : Math.sin(now * 1.3 + lantern.id) * PAPER_LANTERN_BOB,
      PAPER_LANTERN_SPOT[1] + lantern.heading[1] * travelled + blownZ,
    );
    leanInGust(group, wind);
    // It turns slowly on the water, inside the lean.
    if (!still) body.rotation.y = lantern.id + age * 0.05;

    // It fades once it has been afloat long enough, or sooner if it was the
    // oldest when one too many was set afloat.
    const leavingAt = Math.min(
      lantern.leavingAt ?? Infinity,
      lantern.born + PAPER_LANTERN_LIFE,
    );
    const left = 1 - THREE.MathUtils.clamp((now - leavingAt) / FADE_TIME, 0, 1);
    group.scale.setScalar(left);

    if (left === 0 && !gone.current) {
      gone.current = true;
      onGone(lantern.id);
    }
  });

  return (
    <group ref={ref}>
      <group ref={bodyRef}>
        <PaperLanternBody looks={looks} />
      </group>
    </group>
  );
}

function PaperLanterns({ wind, still }) {
  const clock = useThree((state) => state.clock);
  const [afloat, setAfloat] = useState([]);
  const [waitingFrom, setWaitingFrom] = useState(0);
  const nextId = useRef(1);
  // Where in the fan the first lantern goes: different on every visit.
  const fanStart = useRef(Math.random());

  const looks = useMemo(() => {
    const glow = createPaperTexture();
    return {
      glow,
      paper: new THREE.MeshBasicMaterial({ map: glow, color: PAPER }),
      wood: new THREE.MeshStandardMaterial({ color: "#1E1512", roughness: 0.9 }),
    };
  }, []);

  useEffect(
    () => () => {
      for (const look of Object.values(looks)) look.dispose();
    },
    [looks],
  );

  function release() {
    const now = clock.elapsedTime;
    const id = nextId.current++;
    // Out from the shore, each one a good way round the fan from the last.
    const out = Math.atan2(PAPER_LANTERN_SPOT[1], PAPER_LANTERN_SPOT[0]);
    const across = (fanStart.current + id * FAN_STEP) % 1;
    const way = out + (across - 0.5) * THREE.MathUtils.degToRad(PAPER_LANTERN_FAN);
    const lantern = {
      id,
      born: now,
      heading: [Math.cos(way), Math.sin(way)],
      // Some are pushed off harder than others, so they do not end in a row.
      push: PAPER_LANTERN_PUSH * (0.75 + Math.random() * 0.5),
      // Where the gusts had got to: only the ones after this move it.
      blownFrom: [wind.blown.x, wind.blown.y],
      leavingAt: null,
    };

    setAfloat((list) => {
      const all = [...list, lantern];
      const staying = all.filter((one) => one.leavingAt === null);
      if (staying.length <= PAPER_LANTERN_LIMIT) return all;
      const oldest = staying[0];
      return all.map((one) =>
        one === oldest ? { ...one, leavingAt: now } : one,
      );
    });
    setWaitingFrom(now + WAIT_GAP);
    // The lantern under the pointer is replaced, so it never hears the
    // pointer leave.
    document.body.style.cursor = "default";
  }

  function remove(id) {
    setAfloat((list) => list.filter((one) => one.id !== id));
  }

  return (
    <>
      {/* Keyed by its time, so each new one starts with nothing under the
          pointer. */}
      <WaitingLantern
        key={waitingFrom}
        from={waitingFrom}
        looks={looks}
        wind={wind}
        still={still}
        onRelease={release}
      />
      {afloat.map((lantern) => (
        <DriftingLantern
          key={lantern.id}
          lantern={lantern}
          looks={looks}
          wind={wind}
          still={still}
          onGone={remove}
        />
      ))}
    </>
  );
}

/* ---------------- all of them ---------------- */

/**
 * @param {Object} props.wind - the scene's wind: how strong the gust is now
 *   (`gust`) and how far the gusts have blown things (`blown`)
 * @param {boolean} props.still - no bobbing or drifting (reduced motion)
 */
export default function Lanterns({ wind, still = false }) {
  const stone = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: STONE_COLOR,
        roughness: 0.95,
        flatShading: true,
      }),
    [],
  );

  useEffect(() => () => stone.dispose(), [stone]);
  useEffect(() => () => (document.body.style.cursor = "default"), []);

  return (
    <>
      {STONE_LANTERN_SPOTS.map((spot) => (
        <StoneLantern key={spot.join(" ")} spot={spot} stone={stone} />
      ))}
      <PaperLanterns wind={wind} still={still} />
    </>
  );
}
