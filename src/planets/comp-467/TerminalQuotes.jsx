// src/planets/comp-467/TerminalQuotes.jsx
// The two quotes, each typed out letter by letter on a terminal window
// floating beside the block.
import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import fontUrl from "./ShareTechMono-Regular.ttf";
import { QUOTES } from "./quotes";
import {
  CODE_COLOR,
  CODE_VISION_QUOTE_GLOW,
  CURSOR_BLINKS,
  QUOTE_FONT_SIZE,
  QUOTE_GLOW,
  QUOTE_HOLD,
  QUOTE_LINE_HEIGHT,
  QUOTE_PAUSE,
  QUOTE_STAGGER,
  QUOTE_TYPE_SPEED,
  TERMINAL_BAR_COLOR,
  TERMINAL_BAR_HEIGHT,
  TERMINAL_COLOR,
  TERMINAL_HEIGHT,
  TERMINAL_PADDING,
  TERMINAL_WIDTH,
} from "./tuning";

const LEFT = -TERMINAL_WIDTH / 2 + TERMINAL_PADDING;
const TOP = TERMINAL_HEIGHT / 2;
const BAR_MIDDLE = TOP - TERMINAL_BAR_HEIGHT / 2;

// The text and the outline, in the usual light and in code vision. Brighter
// than the plain colour, so they glow a little (bloom).
const TEXT_COLOR = new THREE.Color(CODE_COLOR).multiplyScalar(QUOTE_GLOW);
const TEXT_COLOR_CODE = new THREE.Color(CODE_COLOR).multiplyScalar(
  CODE_VISION_QUOTE_GLOW,
);

/**
 * How many letters of a quote are typed so far. It types, holds, clears and
 * starts again.
 *
 * @param {number} length - letters in the quote
 * @param {number} elapsed - seconds since this window began
 */
function lettersTyped(length, elapsed) {
  if (elapsed < 0) return 0;
  const typing = length / QUOTE_TYPE_SPEED;
  const into = elapsed % (typing + QUOTE_HOLD + QUOTE_PAUSE);
  if (into >= typing + QUOTE_HOLD) return 0; // the pause before it starts over
  return Math.min(length, Math.floor(into * QUOTE_TYPE_SPEED));
}

function Terminal({ quote, delay, frame, codeVision, still }) {
  const { text, title, position, rotation } = quote;

  // With motion turned off the whole quote is simply there.
  const [typed, setTyped] = useState(still ? text.length : 0);
  const [cursorOn, setCursorOn] = useState(true);
  // What is on screen now, and when this window began: read every frame.
  const shown = useRef({ typed, cursorOn, start: null });

  useFrame(({ clock }) => {
    if (still) return;
    const now = clock.elapsedTime;
    const state = shown.current;
    if (state.start === null) state.start = now + delay;

    // React is only told when what is on screen actually changes.
    const count = lettersTyped(text.length, now - state.start);
    if (count !== state.typed) {
      state.typed = count;
      setTyped(count);
    }
    const on = Math.floor(now * CURSOR_BLINKS * 2) % 2 === 0;
    if (on !== state.cursorOn) {
      state.cursorOn = on;
      setCursorOn(on);
    }
  });

  const color = codeVision ? TEXT_COLOR_CODE : TEXT_COLOR;

  return (
    <group position={position} rotation={rotation}>
      {/* The window's backing and title strip. Solid, so the rain behind
          does not run through the words. Code vision takes them away. */}
      <mesh visible={!codeVision}>
        <planeGeometry args={[TERMINAL_WIDTH, TERMINAL_HEIGHT]} />
        <meshBasicMaterial color={TERMINAL_COLOR} />
      </mesh>
      <mesh visible={!codeVision} position={[0, BAR_MIDDLE, 0.01]}>
        <planeGeometry args={[TERMINAL_WIDTH, TERMINAL_BAR_HEIGHT]} />
        <meshBasicMaterial color={TERMINAL_BAR_COLOR} />
      </mesh>

      <lineSegments geometry={frame} position={[0, 0, 0.02]}>
        <lineBasicMaterial color={color} />
      </lineSegments>

      {/* The words wait for the font to load; the rest of the scene does
          not wait for the words. */}
      <Suspense fallback={null}>
        <Text
          font={fontUrl}
          position={[LEFT, BAR_MIDDLE, 0.03]}
          fontSize={QUOTE_FONT_SIZE * 0.62}
          color={color}
          anchorX="left"
          anchorY="middle"
        >
          {`> ${title}`}
        </Text>

        <Text
          font={fontUrl}
          position={[
            LEFT,
            TOP - TERMINAL_BAR_HEIGHT - TERMINAL_PADDING,
            0.03,
          ]}
          fontSize={QUOTE_FONT_SIZE}
          lineHeight={QUOTE_LINE_HEIGHT}
          color={color}
          anchorX="left"
          anchorY="top"
          textAlign="left"
          maxWidth={TERMINAL_WIDTH - TERMINAL_PADDING * 2}
        >
          {text.slice(0, typed) + (cursorOn ? "_" : " ")}
        </Text>
      </Suspense>
    </group>
  );
}

/**
 * @param {boolean} props.codeVision - the red pill is in effect
 * @param {boolean} props.still - show the quotes whole (reduced motion)
 */
export default function TerminalQuotes({ codeVision, still }) {
  // The outline, shared by both windows.
  const frame = useMemo(() => {
    const plane = new THREE.PlaneGeometry(TERMINAL_WIDTH, TERMINAL_HEIGHT);
    const edges = new THREE.EdgesGeometry(plane);
    plane.dispose();
    return edges;
  }, []);

  useEffect(() => () => frame.dispose(), [frame]);

  return QUOTES.map((quote, index) => (
    <Terminal
      key={quote.title}
      quote={quote}
      delay={index * QUOTE_STAGGER}
      frame={frame}
      codeVision={codeVision}
      still={still}
    />
  ));
}
