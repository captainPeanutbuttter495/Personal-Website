// src/planets/smart-textile/Pond.jsx
// The pond: still water that mirrors the sky, the tree and the gate. Looked
// at along its surface it is a full mirror; looked down into, near the
// camera, it goes dark, which is where the koi show best.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

import {
  CLICK_SLOP,
  REFLECTION_SIZE,
  REFLECTION_SIZE_LOW,
  WATER_COLOR,
  WATER_MIRROR,
  WATER_RIPPLE,
  WATER_RIPPLE_SIZE,
  WATER_RIPPLE_SPEED,
} from "./tuning";

// Reaches out past the mountains, and stays inside the camera's far plane.
const POND_SIZE = 1900;
const LYING_FLAT = [-Math.PI / 2, 0, 0];

// The mirror itself is three's Reflector, which draws the scene upside down
// into a texture. This shader lays that texture on the water, bent by the
// ripples. The first three uniforms are the ones Reflector fills in.
const POND_SHADER = {
  name: "PondShader",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uRipples: { value: null },
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(WATER_COLOR) },
    uMirror: { value: WATER_MIRROR },
    uBend: { value: WATER_RIPPLE },
    uRippleSize: { value: WATER_RIPPLE_SIZE },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    varying vec3 vWorld;

    void main() {
      vMirror = textureMatrix * vec4(position, 1.0);
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse, uRipples;
    uniform vec3 uDeep;
    uniform float uTime, uMirror, uBend, uRippleSize;
    varying vec4 vMirror;
    varying vec3 vWorld;

    void main() {
      // Two layers of ripples, of different sizes, crossing one another.
      vec2 at = vWorld.xz / uRippleSize;
      vec2 fine = texture2D(uRipples, at + uTime * vec2(0.013, 0.007)).xy * 2.0 - 1.0;
      vec2 broad = texture2D(uRipples, at * 0.37 - uTime * vec2(0.006, 0.011)).xy * 2.0 - 1.0;

      vec4 mirror = vMirror;
      mirror.xy += (fine + broad) * uBend * mirror.w;
      vec3 reflection = texture2DProj(tDiffuse, mirror).rgb;

      vec3 toEye = normalize(cameraPosition - vWorld);
      float glancing = pow(1.0 - max(toEye.y, 0.0), 4.0);
      vec3 color = mix(uDeep, reflection, mix(uMirror, 1.0, glancing));

      gl_FragColor = vec4(color, 1.0);

      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

/** Stands in for the ripple texture until it has loaded: dead flat water. */
function createFlatRipples() {
  const flat = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
  flat.needsUpdate = true;
  return flat;
}

/**
 * @param {boolean} props.low - draw a smaller mirror (small screen, slow machine)
 * @param {boolean} props.still - no moving ripples (reduced motion)
 * @param {Function} props.onPointer - called with the point of the water under
 *   the pointer as it moves, and with null when it leaves the water
 * @param {Function} props.onClick - called with the point that was clicked
 */
export default function Pond({ low = false, still = false, onPointer, onClick }) {
  const pond = useMemo(() => {
    const mirror = new Reflector(new THREE.PlaneGeometry(POND_SIZE, POND_SIZE), {
      textureWidth: REFLECTION_SIZE,
      textureHeight: REFLECTION_SIZE,
      clipBias: 0.003,
      shader: POND_SHADER,
    });
    const flat = createFlatRipples();
    mirror.material.uniforms.uRipples.value = flat;
    return { mirror, flat };
  }, []);

  useEffect(
    () => () => {
      pond.mirror.geometry.dispose();
      pond.mirror.dispose();
      pond.flat.dispose();
    },
    [pond],
  );

  useEffect(() => {
    const size = low ? REFLECTION_SIZE_LOW : REFLECTION_SIZE;
    pond.mirror.getRenderTarget().setSize(size, size);
  }, [pond, low]);

  // The ripples are the same picture the About Me page's sea uses.
  useEffect(() => {
    let gone = false;
    let loaded = null;

    new THREE.TextureLoader().load(
      `${import.meta.env.BASE_URL}textures/waternormals.jpg`,
      (texture) => {
        if (gone) {
          texture.dispose();
          return;
        }
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        loaded = texture;
        pond.mirror.material.uniforms.uRipples.value = texture;
      },
    );

    return () => {
      gone = true;
      loaded?.dispose();
    };
  }, [pond]);

  useFrame((_, delta) => {
    if (still) return;
    pond.mirror.material.uniforms.uTime.value +=
      Math.min(delta, 0.1) * WATER_RIPPLE_SPEED;
  });

  return (
    <primitive
      object={pond.mirror}
      rotation={LYING_FLAT}
      onPointerMove={(e) => onPointer?.(e.point)}
      onPointerOut={() => onPointer?.(null)}
      onClick={(e) => {
        if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
        onClick?.(e.point);
      }}
    />
  );
}
