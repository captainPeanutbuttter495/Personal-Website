// src/shared/petalTexture.js
// One cherry blossom petal, drawn in code: rounded, with the small notch at
// its tip. White at the tip and a shade deeper toward the stem, so whatever
// colour it is tinted with deepens the same way. Used by the Smart-Textile
// page's tree and falling petals, and by its planet in the galaxy.
//
// The petal points up the texture and stays inside the circle that fits the
// square, so it can be turned to any angle without its corners being cut.
import * as THREE from "three";

const SIZE = 128;

export function createPetalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");

  // From the stem, up the left side, into the notch, and back down the right.
  ctx.beginPath();
  ctx.moveTo(64, 120);
  ctx.bezierCurveTo(22, 100, 12, 46, 45, 10);
  ctx.quadraticCurveTo(56, 13, 64, 27);
  ctx.quadraticCurveTo(72, 13, 83, 10);
  ctx.bezierCurveTo(116, 46, 106, 100, 64, 120);
  ctx.closePath();

  const shade = ctx.createLinearGradient(0, 120, 0, 10);
  shade.addColorStop(0, "rgb(200, 150, 170)");
  shade.addColorStop(0.45, "rgb(245, 225, 232)");
  shade.addColorStop(1, "rgb(255, 255, 255)");
  ctx.fillStyle = shade;
  ctx.fill();

  // The crease down the middle.
  ctx.strokeStyle = "rgba(190, 130, 155, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 116);
  ctx.lineTo(64, 44);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
