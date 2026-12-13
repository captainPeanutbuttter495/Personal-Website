// src/planets/pokeshop/solidMaterial.js
// How the few solid things in the meadow are drawn (the card shop, the bell
// and its frame): in flat colour or a pixel texture, shaded in three hard
// steps by which way each face is turned to the moon, and seen through the
// same evening colour as the sprites.
import * as THREE from "three";

import { MOON_DIRECTION } from "./skyDirection";
import { shared } from "./spriteMaterial";
import { SPRITE_GLOW } from "./tuning";

const VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uColor, uTint, uMoon;
  uniform float uGlow, uSelf;
  #ifdef USE_PIXELS
    uniform sampler2D uMap;
  #endif
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    float toMoon = dot(normalize(vNormal), uMoon);
    float shade = toMoon > 0.45 ? 1.0 : toMoon > -0.1 ? 0.76 : 0.55;

    vec3 color = uColor;
    float lit = 0.0;
    #ifdef USE_PIXELS
      vec4 pixel = texture2D(uMap, vUv);
      color *= pixel.rgb;
      lit = step(pixel.a, 0.9); // see pixelArt.js
    #endif

    gl_FragColor = vec4(color * mix(uTint * shade + uSelf, vec3(uGlow), lit), 1.0);
  }
`;

/**
 * @param {string} options.color - the thing's colour, or what its texture is
 *   multiplied by
 * @param {THREE.Texture} options.map - a pixel texture (see pixelArt.js)
 * @param {number} options.self - how much it lights itself, so it reads at
 *   night; 0 for none
 */
export function createSolidMaterial({ color = "#ffffff", map = null, self = 0 } = {}) {
  return new THREE.ShaderMaterial({
    defines: map ? { USE_PIXELS: "" } : {},
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTint: shared.uTint,
      uMoon: { value: MOON_DIRECTION },
      uGlow: { value: SPRITE_GLOW },
      uSelf: { value: self },
      ...(map && { uMap: { value: map } }),
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  });
}
