// src/planets/about-me/Strut.jsx
import * as THREE from "three";

const UP = new THREE.Vector3(0, 1, 0);

/**
 * A thin rod from one point to another: a leg of the capsule, of the
 * telescope's stand, of the launch tower.
 *
 * @param {number[]} props.from - [x, y, z]
 * @param {number[]} props.to - [x, y, z]
 */
export default function Strut({ from, to, radius = 0.15, material }) {
  const start = new THREE.Vector3(...from);
  const along = new THREE.Vector3(...to).sub(start);
  const length = along.length();
  const middle = start.addScaledVector(along, 0.5);
  const turn = new THREE.Quaternion().setFromUnitVectors(UP, along.normalize());

  return (
    <mesh material={material} position={middle} quaternion={turn}>
      <cylinderGeometry args={[radius, radius, length, 6]} />
    </mesh>
  );
}
