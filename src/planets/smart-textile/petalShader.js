// src/planets/smart-textile/petalShader.js
// What the crown's petals, the falling ones and the floating ones share: each
// is a small square carrying the petal texture, drawn many times over.
import * as THREE from "three";

/** GLSL: turns a vector round an axis by an angle. */
export const TURN_GLSL = /* glsl */ `
  vec3 turn(vec3 v, vec3 axis, float angle) {
    return mix(dot(axis, v) * axis, v, cos(angle)) + cross(axis, v) * sin(angle);
  }
`;

/**
 * The fragment shader for every petal. Whatever is not petal is thrown away
 * rather than blended, so petals hide one another properly without having to
 * be sorted.
 */
export const PETAL_FRAGMENT = /* glsl */ `
  uniform sampler2D uPetal;
  varying vec2 vUv;
  varying vec3 vColor;

  void main() {
    vec4 petal = texture2D(uPetal, vUv);
    if (petal.a < 0.4) discard;
    gl_FragColor = vec4(vColor * petal.rgb, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * A geometry that draws one square `count` times. `attributes` are the
 * per-petal buffers: { name: [array, itemSize] }.
 */
export function createPetalGeometry(count, attributes) {
  const square = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = square.index;
  geometry.setAttribute("position", square.attributes.position);
  geometry.setAttribute("uv", square.attributes.uv);

  for (const [name, [array, itemSize]] of Object.entries(attributes)) {
    geometry.setAttribute(
      name,
      new THREE.InstancedBufferAttribute(array, itemSize),
    );
  }

  geometry.instanceCount = count;
  return geometry;
}
