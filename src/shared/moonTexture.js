// src/shared/moonTexture.js
import * as THREE from "three";

import { seededRandom } from "./seededRandom";

/** The moon's face: pale, with a few grey seas, darker toward its edge. */
export function createMoonTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const random = seededRandom(5);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 14; i++) {
    const x = size * (0.2 + random() * 0.6);
    const y = size * (0.2 + random() * 0.6);
    const radius = size * (0.05 + random() * 0.13);
    const sea = ctx.createRadialGradient(x, y, 0, x, y, radius);
    sea.addColorStop(0, "rgba(150, 150, 165, 0.3)");
    sea.addColorStop(1, "rgba(150, 150, 165, 0)");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, size, size);
  }

  const half = size / 2;
  const edge = ctx.createRadialGradient(half, half, half * 0.55, half, half, half);
  edge.addColorStop(0, "rgba(120, 110, 130, 0)");
  edge.addColorStop(1, "rgba(120, 110, 130, 0.3)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
