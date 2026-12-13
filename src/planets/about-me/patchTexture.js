// src/planets/about-me/patchTexture.js
// The mission patch, as it is painted on the capsule and the flight case,
// and the flag that carries it. The letters are the ones on the panels'
// patch (ABOUT_ME_THEME in content.js).
import * as THREE from "three";

import { ABOUT_ME_THEME } from "./content";
import { FLAG_COLOR, FLAG_STRIPE_COLOR } from "./tuning";

const TURN = Math.PI * 2;

/** Draws the round patch with its middle at (x, y). */
function drawPatch(ctx, x, y, radius) {
  const unit = radius / 124;

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TURN);
  ctx.fillStyle = "#0B2545";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, radius - 6 * unit, 0, TURN);
  ctx.lineWidth = 10 * unit;
  ctx.strokeStyle = ABOUT_ME_THEME.primaryColor;
  ctx.stroke();

  // The stitching.
  ctx.beginPath();
  ctx.arc(x, y, radius - 20 * unit, 0, TURN);
  ctx.setLineDash([8 * unit, 7 * unit]);
  ctx.lineWidth = 3 * unit;
  ctx.strokeStyle = "rgba(243, 248, 255, 0.75)";
  ctx.stroke();
  ctx.setLineDash([]);

  // An orbit across it.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.45);
  ctx.beginPath();
  ctx.ellipse(0, 0, 92 * unit, 30 * unit, 0, 0, TURN);
  ctx.lineWidth = 4 * unit;
  ctx.strokeStyle = "rgba(96, 165, 250, 0.8)";
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#F3F8FF";
  ctx.font = `bold ${92 * unit}px 'Arial Narrow', Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ABOUT_ME_THEME.patch.text, x, y + 6 * unit);
}

function toTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The patch alone, on a see-through square. */
export function createPatchTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  drawPatch(canvas.getContext("2d"), 128, 128, 124);
  return toTexture(canvas);
}

/** The flag: a dark field with a stripe along the bottom and the patch on it. */
export function createFlagTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = FLAG_COLOR;
  ctx.fillRect(0, 0, 320, 200);
  ctx.fillStyle = FLAG_STRIPE_COLOR;
  ctx.fillRect(0, 160, 320, 14);
  ctx.fillStyle = "#F3F8FF";
  ctx.fillRect(0, 178, 320, 5);

  drawPatch(ctx, 160, 84, 66);
  return toTexture(canvas);
}
