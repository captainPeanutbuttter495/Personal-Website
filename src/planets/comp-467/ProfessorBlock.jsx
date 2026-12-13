// src/planets/comp-467/ProfessorBlock.jsx
// The block with the professor's photo on every face, turning in the middle
// of the rain. Every so often it glitches and shows the same face rebuilt out
// of code glyphs (its "code portrait"), and it stays that way while the red
// pill is in effect. Clicking it makes copies, which stand in rings on the
// floor round it.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { RAIN_GLSL } from "./rainShader";
import {
  BLOCK_NOD,
  BLOCK_NOD_SPEED,
  BLOCK_SIZE,
  BLOCK_STILL_ANGLE,
  BLOCK_TURN_SPEED,
  CLICK_SLOP,
  CLONE_FIRST_RING,
  CLONE_HOVER,
  CLONE_LIMIT,
  CLONE_POP_TIME,
  CLONE_RING_SPACING,
  CLONE_SCALE,
  CODE_COLOR,
  FLOOR_Y,
  GLITCH_BANDS,
  GLITCH_GAP,
  GLITCH_HOLD,
  GLITCH_SLIDE,
  GLITCH_SWITCH_TIME,
  HEAD_COLOR,
  HEAD_GLOW,
  PORTRAIT_BRIGHTNESS,
  PORTRAIT_CELLS,
  PORTRAIT_CONTRAST,
  PORTRAIT_SPEED,
} from "./tuning";

const PHOTO_PATH = "textures/kevinChaja.jpeg";

// Seconds the block stays broken up after a click that copies it.
const CLONE_FLASH = 0.3;
// Seconds between one clone of a batch appearing and the next.
const CLONE_STAGGER = 0.05;
const CLONE_Y = FLOOR_Y + CLONE_HOVER + (BLOCK_SIZE * CLONE_SCALE) / 2;

/**
 * Where each clone stands. Each click's batch (1, 2, 4, ...) gets a ring of
 * its own, farther out than the last and turned a little so the batches do
 * not line up.
 */
const CLONE_SPOTS = [];
for (let batch = 0; CLONE_SPOTS.length < CLONE_LIMIT; batch++) {
  const count = Math.min(2 ** batch, CLONE_LIMIT - CLONE_SPOTS.length);
  const radius = CLONE_FIRST_RING + batch * CLONE_RING_SPACING;
  const turn = 1.05 + batch * 0.8;
  for (let i = 0; i < count; i++) {
    const angle = turn + (i / count) * Math.PI * 2;
    CLONE_SPOTS.push({
      x: Math.sin(angle) * radius,
      z: Math.cos(angle) * radius,
    });
  }
}

// Reused for every clone, so placing them allocates nothing.
const placer = new THREE.Object3D();

function between([shortest, longest]) {
  return shortest + Math.random() * (longest - shortest);
}

/** 0 to 1, overshooting a little on the way, so a clone pops into place. */
function popIn(progress) {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  const back = 1.70158;
  const x = progress - 1;
  return x * x * ((back + 1) * x + back) + 1;
}

function buildMaterial(sheet) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPhoto: { value: null },
      uSheet: { value: sheet },
      uTime: { value: 0 },
      uCode: { value: 0 }, // 0 = the photo, 1 = the code portrait
      uGlitch: { value: 0 }, // 1 while the face is broken up
      uCells: { value: PORTRAIT_CELLS },
      uBlur: { value: 4 }, // set from the photo's size once it has loaded
      uContrast: { value: PORTRAIT_CONTRAST },
      uBrightness: { value: PORTRAIT_BRIGHTNESS },
      uSpeed: { value: PORTRAIT_SPEED },
      uBands: { value: GLITCH_BANDS },
      uSlide: { value: GLITCH_SLIDE },
      uColor: { value: new THREE.Color(CODE_COLOR) },
      uHeadColor: {
        value: new THREE.Color(HEAD_COLOR).multiplyScalar(HEAD_GLOW),
      },
      uLight: { value: new THREE.Vector3(0.4, 0.6, 0.7).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;

      void main() {
        vUv = uv;

        // The clones are drawn through the same material, as instances.
        #ifdef USE_INSTANCING
          mat4 toWorld = modelMatrix * instanceMatrix;
        #else
          mat4 toWorld = modelMatrix;
        #endif

        vNormal = mat3(toWorld) * normal;
        gl_Position = projectionMatrix * viewMatrix * toWorld * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uPhoto, uSheet;
      uniform float uTime, uCode, uGlitch, uCells, uBlur;
      uniform float uContrast, uBrightness, uSpeed, uBands, uSlide;
      uniform vec3 uColor, uHeadColor, uLight;
      varying vec2 vUv;
      varying vec3 vNormal;

      ${RAIN_GLSL}

      void main() {
        vec2 uv = vUv;

        // While it glitches, the face breaks into strips that slide sideways.
        float band = floor(uv.y * uBands);
        if (uGlitch > 0.0) {
          float slide = hash(vec2(band, floor(uTime * 20.0))) - 0.5;
          uv.x = fract(uv.x + slide * uSlide * uGlitch);
        }

        // The photo, lit a little from one side, and with its colours pulled
        // apart while it glitches.
        float split = 0.012 * uGlitch;
        vec3 photo = vec3(
          texture2D(uPhoto, vec2(uv.x + split, uv.y)).r,
          texture2D(uPhoto, uv).g,
          texture2D(uPhoto, vec2(uv.x - split, uv.y)).b
        );
        photo *= 0.62 + 0.38 * max(dot(normalize(vNormal), uLight), 0.0);

        // The code portrait: a grid of glyphs, each as bright as the photo is
        // at that spot (read from a blurred copy, so a stray hair does not
        // decide a whole glyph), with drops of rain running down over it.
        vec2 grid = uv * uCells;
        vec2 id = floor(grid);
        vec3 blurred = texture2D(uPhoto, (id + 0.5) / uCells, uBlur).rgb;
        float tone = pow(dot(blurred, vec3(0.2126, 0.7152, 0.0722)), uContrast);
        vec3 cell = codeCell(
          uSheet, id.x, uCells - 1.0 - id.y, fract(grid),
          uTime, uSpeed, uCells * 0.8, uCells * 0.5
        );
        float lit = tone * (0.45 + 0.55 * cell.y);
        vec3 code = mix(uColor, uHeadColor, cell.z * 0.7) * cell.x * lit * uBrightness;
        code += uColor * tone * 0.05; // a faint wash, so the face reads between glyphs

        // The change-over happens strip by strip, not as a fade.
        float turn = hash(vec2(band * 3.1, floor(uTime * 14.0))) * 0.98 + 0.01;
        gl_FragColor = vec4(mix(photo, code, step(turn, uCode)), 1.0);
      }
    `,
  });
}

/** The photo, once it has loaded; null until then. */
function usePhoto() {
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    let gone = false;
    let loaded = null;
    const base = import.meta.env.BASE_URL || "/";

    new THREE.TextureLoader().load(`${base}${PHOTO_PATH}`, (texture) => {
      if (gone) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      loaded = texture;
      setPhoto(texture);
    });

    return () => {
      gone = true;
      loaded?.dispose();
    };
  }, []);

  return photo;
}

/**
 * @param {THREE.Texture} props.sheet - the glyph sheet
 * @param {boolean} props.codeVision - the red pill is in effect: stay as code
 * @param {number} props.clones - how many copies to show
 * @param {boolean} props.still - no turning and no timed glitch (reduced motion)
 * @param {Function} props.onClone - called when the block is clicked
 */
export default function ProfessorBlock({
  sheet,
  codeVision,
  clones,
  still,
  onClone,
}) {
  const blockRef = useRef();
  const clonesRef = useRef();
  const photo = usePhoto();

  const geometry = useMemo(
    () => new THREE.BoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE),
    [],
  );
  const material = useMemo(() => buildMaterial(sheet), [sheet]);

  // Where the glitch and the clones have got to. Kept out of React state:
  // it changes every frame.
  const progress = useRef({
    code: 0, // what the shader is showing: 0 photo, 1 code
    codeVision: false,
    nextGlitch: null, // when the next timed glitch starts
    glitchEnds: 0,
    flash: 0, // seconds of break-up left after a click
    shown: 0, // clones already on show
    born: new Float32Array(CLONE_LIMIT), // when each clone appeared
  });

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    material.uniforms.uPhoto.value = photo;
    if (photo) {
      // Blurred to about one texel per glyph.
      material.uniforms.uBlur.value = Math.max(
        0,
        Math.log2(photo.image.width / PORTRAIT_CELLS) - 0.5,
      );
    }
  }, [material, photo]);

  useEffect(() => () => (document.body.style.cursor = "default"), []);

  useFrame(({ clock }, delta) => {
    const now = clock.elapsedTime;
    const state = progress.current;
    const { uniforms } = material;

    // Start the clock for the timed glitch afresh whenever a pill is taken,
    // and as the page opens (the first one comes early).
    if (state.nextGlitch === null) {
      state.nextGlitch = now + GLITCH_GAP[0] / 2;
    } else if (state.codeVision !== codeVision) {
      state.nextGlitch = now + between(GLITCH_GAP);
      state.glitchEnds = 0;
    }
    state.codeVision = codeVision;

    let target = 0;
    if (codeVision) {
      target = 1;
    } else if (!still) {
      if (now >= state.nextGlitch) {
        state.glitchEnds = now + GLITCH_HOLD;
        state.nextGlitch = state.glitchEnds + between(GLITCH_GAP);
      }
      if (now < state.glitchEnds) target = 1;
    }

    if (still) {
      state.code = target;
    } else {
      const step = delta / GLITCH_SWITCH_TIME;
      state.code =
        state.code < target
          ? Math.min(target, state.code + step)
          : Math.max(target, state.code - step);
    }
    state.flash = Math.max(0, state.flash - delta);

    const changing = state.code > 0 && state.code < 1;
    uniforms.uCode.value = state.code;
    uniforms.uGlitch.value = !still && (changing || state.flash > 0) ? 1 : 0;
    if (!still) uniforms.uTime.value = now;

    const angle = still ? BLOCK_STILL_ANGLE : now * BLOCK_TURN_SPEED;
    const nod = still ? 0 : Math.sin(now * BLOCK_NOD_SPEED) * BLOCK_NOD;
    if (blockRef.current) blockRef.current.rotation.set(nod, angle, 0);

    const mesh = clonesRef.current;
    if (mesh) {
      // New clones appear one after another.
      for (let i = state.shown; i < clones; i++) {
        state.born[i] = now + (i - state.shown) * CLONE_STAGGER;
      }
      state.shown = clones;

      // They turn with the original.
      for (let i = 0; i < clones; i++) {
        const spot = CLONE_SPOTS[i];
        const size = still ? 1 : popIn((now - state.born[i]) / CLONE_POP_TIME);
        const bob = still ? 0 : Math.sin(now * 1.3 + i) * 0.15;
        placer.position.set(spot.x, CLONE_Y + bob, spot.z);
        placer.rotation.set(nod, angle, 0);
        placer.scale.setScalar(CLONE_SCALE * size);
        placer.updateMatrix();
        mesh.setMatrixAt(i, placer.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  if (!photo) return null;

  return (
    <>
      <mesh
        ref={blockRef}
        geometry={geometry}
        material={material}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          progress.current.flash = CLONE_FLASH;
          onClone?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
      />

      <instancedMesh
        ref={clonesRef}
        args={[geometry, material, CLONE_LIMIT]}
        count={clones}
        frustumCulled={false}
      />
    </>
  );
}
