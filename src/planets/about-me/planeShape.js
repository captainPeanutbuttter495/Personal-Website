// src/planets/about-me/planeShape.js
import * as THREE from "three";

/** A dart: two wings and the fold beneath them. Its nose points along +z. */
export function createPlaneGeometry() {
  const nose = [0, 0, 1.6];
  const tail = [0, 0.05, -1.2];
  const left = [-1.1, 0.28, -1.2];
  const right = [1.1, 0.28, -1.2];
  const keel = [0, -0.45, -1.2];

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [...nose, ...tail, ...left, ...nose, ...right, ...tail, ...nose, ...keel, ...tail],
      3,
    ),
  );
  geometry.computeVertexNormals();
  return geometry;
}
