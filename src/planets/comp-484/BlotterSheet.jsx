// src/planets/comp-484/BlotterSheet.jsx
// A sheet of blotter tabs floating at the lower left. A click tears a tab
// off and takes it: it flies to the camera and is gone, and the trip goes a
// stage deeper in that tab's pattern. The water puts the sheet back.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import Hint from "./Hint";
import { createBlotterArt } from "./blotterArt";
import {
  BLOTTER_EMPTY_HINT,
  BLOTTER_GAP,
  BLOTTER_HINT,
  BLOTTER_HOVER_LIFT,
  BLOTTER_PAPER_COLOR,
  BLOTTER_ROWS,
  BLOTTER_SIZE,
  BLOTTER_SWAY,
  BLOTTER_TILT,
  CLICK_SLOP,
  FLAVOURS,
  TAB_FLIGHT_TIME,
} from "./tuning";

const TAB = BLOTTER_SIZE / BLOTTER_ROWS;
const FACE = TAB * (1 - BLOTTER_GAP);
const TABS = BLOTTER_ROWS * BLOTTER_ROWS;
const HINT_PLACE = [0, BLOTTER_SIZE / 2 + 0.7, 0];

const toCamera = new THREE.Vector3();

/**
 * One tab. It sits in its place on the sheet until it is taken, then flies
 * to the camera along its own curve.
 *
 * @param {Object|null} props.flight - set once the tab is taken: when, and
 *   which way it swings and spins on its way
 */
function Tab({ home, art, flight, still, onTake, onHover }) {
  const ref = useRef();
  const paper = useRef();
  const face = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock, camera }) => {
    const tab = ref.current;
    if (!tab) return;

    if (!flight) {
      tab.visible = true;
      tab.position.set(home[0], home[1], hovered ? BLOTTER_HOVER_LIFT : 0);
      tab.rotation.set(0, 0, 0);
      tab.scale.setScalar(1);
      paper.current.opacity = 1;
      face.current.opacity = 1;
      return;
    }

    const t = still ? 1 : (clock.elapsedTime - flight.at) / TAB_FLIGHT_TIME;
    if (t >= 1) {
      tab.visible = false;
      return;
    }

    // Where the camera is, as the sheet sees it.
    tab.parent.worldToLocal(toCamera.copy(camera.position));
    const go = t * t * (3 - 2 * t);
    const arc = Math.sin(t * Math.PI);
    tab.position.set(
      THREE.MathUtils.lerp(home[0], toCamera.x, go) + flight.swing[0] * arc,
      THREE.MathUtils.lerp(home[1], toCamera.y, go) + flight.swing[1] * arc,
      THREE.MathUtils.lerp(0, toCamera.z, go * 0.92),
    );
    tab.rotation.set(flight.spin[0] * t, flight.spin[1] * t, flight.spin[2] * t);
    tab.scale.setScalar(1 - 0.6 * go);

    // It melts away over the last third.
    const left = Math.min(1, (1 - t) * 3);
    paper.current.opacity = left;
    face.current.opacity = left;
  });

  return (
    <group
      ref={ref}
      onClick={(e) => {
        // A tab that is gone lets the click through to whatever is behind.
        if (flight) return;
        e.stopPropagation();
        if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
        setHovered(false);
        onHover(false);
        document.body.style.cursor = "default";
        onTake();
      }}
      onPointerOver={(e) => {
        if (flight) return;
        e.stopPropagation();
        setHovered(true);
        onHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        onHover(false);
        document.body.style.cursor = "default";
      }}
    >
      <mesh>
        <planeGeometry args={[FACE, FACE]} />
        <meshBasicMaterial
          ref={paper}
          color={BLOTTER_PAPER_COLOR}
          transparent
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[FACE * 0.86, FACE * 0.86]} />
        <meshBasicMaterial
          ref={face}
          map={art}
          color={hovered ? "#FFFFFF" : "#DDDDDD"}
          transparent
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/**
 * @param {Object} props.trip - the trip's state
 * @param {Array} props.position - where the sheet floats
 * @param {number} props.scale
 * @param {number} props.refills - goes up each time the water is drunk,
 *   which puts every tab back
 * @param {boolean} props.still - no swaying, and a tab is gone at once
 *   (reduced motion)
 * @param {Function} props.onTake - a tab was taken; given its pattern's
 *   place in FLAVOURS
 */
export default function BlotterSheet({
  trip,
  position,
  scale,
  refills,
  still,
  onTake,
}) {
  const ref = useRef();
  const art = useMemo(() => createBlotterArt(), []);
  useEffect(() => () => art.forEach((picture) => picture.dispose()), [art]);
  useEffect(() => () => (document.body.style.cursor = "default"), []);

  // Which tabs are gone, and how each one left.
  const [flights, setFlights] = useState({});
  const [hovering, setHovering] = useState(null); // the tab under the pointer
  const lastSwing = useRef(0);
  const now = useRef(0); // the scene's clock, for the click handlers

  // The water puts the sheet back.
  const [seen, setSeen] = useState(refills);
  if (seen !== refills) {
    setSeen(refills);
    setFlights({});
  }

  const tabs = useMemo(() => {
    const list = [];
    for (let row = 0; row < BLOTTER_ROWS; row++) {
      for (let col = 0; col < BLOTTER_ROWS; col++) {
        list.push({
          id: row * BLOTTER_ROWS + col,
          home: [
            (col - (BLOTTER_ROWS - 1) / 2) * TAB,
            ((BLOTTER_ROWS - 1) / 2 - row) * TAB,
          ],
          // Each row starts one pattern on from the row above.
          flavour: (row + col) % FLAVOURS.length,
        });
      }
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    const sheet = ref.current;
    if (!sheet) return;

    // Out of the body, the sheet is left behind.
    const here = 1 - trip.astral.out;
    sheet.visible = here > 0.02;
    sheet.scale.setScalar(scale * here);

    now.current = clock.elapsedTime;
    if (still) return;
    const t = clock.elapsedTime;
    sheet.rotation.set(
      BLOTTER_TILT[0] + Math.sin(t * 0.7) * BLOTTER_SWAY,
      BLOTTER_TILT[1] + Math.sin(t * 0.5 + 1) * BLOTTER_SWAY,
      BLOTTER_TILT[2],
    );
    sheet.position.y = position[1] + Math.sin(t * 0.9) * 0.15;
  });

  function take(tab) {
    // Each tab swings out a different way from the one before, and tumbles
    // its own way.
    lastSwing.current += Math.PI * (0.5 + Math.random());
    const reach = 1.5 + Math.random() * 1.5;
    const turn = () => (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 5);

    setFlights((gone) => ({
      ...gone,
      [tab.id]: {
        at: now.current,
        swing: [
          Math.cos(lastSwing.current) * reach,
          Math.sin(lastSwing.current) * reach,
        ],
        spin: [turn(), turn(), turn()],
      },
    }));
    onTake(tab.flavour);
  }

  const left = TABS - Object.keys(flights).length;

  return (
    <group ref={ref} position={position} rotation={BLOTTER_TILT} scale={scale}>
      {tabs.map((tab) => (
        <Tab
          key={tab.id}
          home={tab.home}
          art={art[tab.flavour]}
          flight={flights[tab.id] ?? null}
          still={still}
          onTake={() => take(tab)}
          onHover={(on) =>
            setHovering((was) => (on ? tab.id : was === tab.id ? null : was))
          }
        />
      ))}

      {hovering !== null && left > 0 && <Hint position={HINT_PLACE}>{BLOTTER_HINT}</Hint>}
      {left === 0 && <Hint position={[0, 0, 0]}>{BLOTTER_EMPTY_HINT}</Hint>}
    </group>
  );
}
