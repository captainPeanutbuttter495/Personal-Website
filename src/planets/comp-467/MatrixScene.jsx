// src/planets/comp-467/MatrixScene.jsx
// COMP 467's scene: the Matrix. The professor's block turns in a shaft of
// falling code, with his quotes typed out on terminal windows beside it. The
// red pill shows the whole scene as code and the blue pill puts it back.
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  Glitch,
  Scanline,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { GlitchMode, ToneMappingMode } from "postprocessing";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { createGlyphAtlas } from "../../shared/glyphAtlas";
import { prefersReducedMotion } from "../../shared/warp";
import CodeFloor from "./CodeFloor";
import DigitalRain from "./DigitalRain";
import Pills from "./Pills";
import ProfessorBlock from "./ProfessorBlock";
import TerminalQuotes from "./TerminalQuotes";
import {
  AMBIENT_INTENSITY,
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_MAX_AZIMUTH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  CLONE_LIMIT,
  KEY_LIGHT_INTENSITY,
  KEY_LIGHT_POSITION,
  NARROW_WIDTH,
  SCANLINE_DENSITY,
  SCANLINE_OPACITY,
  SLEEPING_TAB_FPS,
  SWITCH_BURST,
  VIGNETTE_DARKNESS,
} from "./tuning";

const MAX_AZIMUTH = THREE.MathUtils.degToRad(CAMERA_MAX_AZIMUTH);

export default function MatrixScene() {
  const still = useMemo(() => prefersReducedMotion(), []);
  const narrow = useThree((state) => state.size.width < NARROW_WIDTH);
  const setDpr = useThree((state) => state.setDpr);

  // Set when the frame rate sags: the scene then draws fewer pixels. That is
  // what helps, because the cost here is the glow laid over the picture, not
  // the rain.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);

  const sheet = useMemo(() => createGlyphAtlas(), []);
  useEffect(() => () => sheet.dispose(), [sheet]);

  // The red pill is in effect.
  const [codeVision, setCodeVision] = useState(false);
  const [clones, setClones] = useState(0);

  // The whole picture glitches for a moment whenever a pill changes things.
  // The effect is switched on and off directly, not through React: see
  // Effects below.
  const glitch = useRef(null);
  const burstTimer = useRef(null);
  useEffect(() => () => clearTimeout(burstTimer.current), []);

  function burst() {
    if (still || !glitch.current) return;
    glitch.current.mode = GlitchMode.CONSTANT_MILD;
    clearTimeout(burstTimer.current);
    burstTimer.current = setTimeout(() => {
      if (glitch.current) glitch.current.mode = GlitchMode.DISABLED;
    }, SWITCH_BURST * 1000);
  }

  function takeRedPill() {
    if (codeVision) return;
    setCodeVision(true);
    burst();
  }

  // The blue pill undoes everything: code vision and the clones.
  function takeBluePill() {
    if (!codeVision && clones === 0) return;
    setCodeVision(false);
    setClones(0);
    burst();
  }

  // Each click doubles the batch: 1 clone, then 2 more, 4 more, and so on.
  function cloneBlock() {
    setClones((count) => Math.min(CLONE_LIMIT, count * 2 + 1));
  }

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The camera may not go round the back: the quotes are written on
          one side of their windows. */}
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

      {/* Only the pills take light: everything else lights itself. */}
      <ambientLight intensity={AMBIENT_INTENSITY} />
      <pointLight
        intensity={KEY_LIGHT_INTENSITY}
        position={KEY_LIGHT_POSITION}
        decay={0}
      />

      <CodeFloor sheet={sheet} codeVision={codeVision} still={still} />
      <DigitalRain
        sheet={sheet}
        codeVision={codeVision}
        low={narrow}
        still={still}
      />
      <ProfessorBlock
        sheet={sheet}
        codeVision={codeVision}
        clones={clones}
        still={still}
        onClone={cloneBlock}
      />
      <TerminalQuotes codeVision={codeVision} still={still} />
      <Pills still={still} onRed={takeRedPill} onBlue={takeBluePill} />

      <Effects glitch={glitch} />
    </>
  );
}

/**
 * The glow, screen lines, dark corners and the glitch laid over the finished
 * picture. Kept apart and memoised because the effects are rebuilt (and
 * their shader compiled again) every time this renders: this way a click on
 * the block or a pill does not cause that.
 *
 * @param {Object} props.glitch - ref that receives the glitch effect, so its
 *   mode can be set without rendering
 */
const Effects = memo(function Effects({ glitch }) {
  // The composer turns the renderer's own tone mapping off, so it is done
  // here instead, last: the bloom then sees how bright things really are and
  // picks out the heads of the drops.
  //
  // No multisampling: the glyphs are drawn from a texture, which it does not
  // smooth, and it cost a third of the frame rate.
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={BLOOM_INTENSITY}
        luminanceThreshold={BLOOM_THRESHOLD}
        luminanceSmoothing={BLOOM_SMOOTHING}
        mipmapBlur
      />
      <Scanline density={SCANLINE_DENSITY} opacity={SCANLINE_OPACITY} />
      <Vignette darkness={VIGNETTE_DARKNESS} />
      <Glitch ref={glitch} active={false} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
});
