// src/planets/pokeshop/Trees.jsx
// The trees: walls of them down both sides of the meadow, as a 16-bit route
// is walled in, pines along the top of the rock at the back, and a few that
// stand alone.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { createSheet } from "../../shared/pixelArt";
import {
  createInstancedQuad,
  createSpriteMaterial,
  noRaycast,
} from "./spriteMaterial";
import { trees } from "./sprites/scenery";
import { TREES } from "./treeLayout";

export default function Trees() {
  const sheet = useMemo(() => createSheet(trees), []);
  const material = useMemo(() => createSpriteMaterial(sheet), [sheet]);

  const mesh = useMemo(() => {
    const { geometry, looks } = createInstancedQuad(TREES.length);
    const instanced = new THREE.InstancedMesh(geometry, material, TREES.length);
    const matrix = new THREE.Matrix4();

    TREES.forEach((tree, i) => {
      matrix.makeScale(tree.width, tree.height, 1);
      matrix.setPosition(tree.x, tree.y, tree.z);
      instanced.setMatrixAt(i, matrix);
      looks.setXYZW(i, tree.frame, tree.flip, 0, 0);
    });

    instanced.frustumCulled = false;
    instanced.raycast = noRaycast;
    return instanced;
  }, [material]);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      material.dispose();
      sheet.texture.dispose();
    },
    [mesh, material, sheet],
  );

  return <primitive object={mesh} />;
}
