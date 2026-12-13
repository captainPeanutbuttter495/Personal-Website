// src/planets/comp-484/blotterArt.js
// The pictures printed on the blotter tabs, one for each pattern the trip's
// geometry can take: tunnel, spiral, lattice, cobweb (the order of FLAVOURS
// in tuning.js). Drawn here, so there are no image files to load.
import * as THREE from "three";

const SIZE = 128;
const MID = SIZE / 2;
const INKS = ["#FF2D95", "#FF9A00", "#F7E600", "#00D26A", "#00B7FF", "#8A4DFF"];

function tunnel(ctx) {
  // Rings closing in on a point off to one side, as a pipe seen down its
  // length.
  ctx.fillStyle = INKS[INKS.length - 1];
  ctx.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    ctx.fillStyle = INKS[i % INKS.length];
    ctx.beginPath();
    ctx.arc(MID + t * 14, MID - t * 10, (1 - t) * 78, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#12061F";
  ctx.beginPath();
  ctx.arc(MID + 14, MID - 10, 7, 0, Math.PI * 2);
  ctx.fill();
}

function spiral(ctx) {
  ctx.fillStyle = "#FFE3F3";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.lineCap = "round";
  // Drawn a short stroke at a time, so the ink can change along it.
  const turns = 4.5;
  const steps = 220;
  for (let i = 1; i <= steps; i++) {
    const a0 = ((i - 1) / steps) * turns * Math.PI * 2;
    const a1 = (i / steps) * turns * Math.PI * 2;
    const r0 = ((i - 1) / steps) * 60;
    const r1 = (i / steps) * 60;
    ctx.strokeStyle = INKS[Math.floor((i / steps) * 18) % INKS.length];
    ctx.lineWidth = 3 + (i / steps) * 6;
    ctx.beginPath();
    ctx.moveTo(MID + Math.cos(a0) * r0, MID + Math.sin(a0) * r0);
    ctx.lineTo(MID + Math.cos(a1) * r1, MID + Math.sin(a1) * r1);
    ctx.stroke();
  }
}

function lattice(ctx) {
  ctx.fillStyle = "#10243F";
  ctx.fillRect(0, 0, SIZE, SIZE);
  // A honeycomb.
  const r = 15;
  const w = Math.sqrt(3) * r;
  let n = 0;
  for (let row = -1; row < 7; row++) {
    for (let col = -1; col < 6; col++) {
      const x = col * w + (row % 2 ? w / 2 : 0);
      const y = row * r * 1.5;
      ctx.fillStyle = INKS[(n++ + row) % INKS.length];
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        ctx.lineTo(x + Math.cos(a) * (r - 2.5), y + Math.sin(a) * (r - 2.5));
      }
      ctx.closePath();
      ctx.fill();
    }
  }
}

function cobweb(ctx) {
  ctx.fillStyle = "#1B0B2E";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const spokes = 10;
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#F4ECFF";
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(MID, MID);
    ctx.lineTo(MID + Math.cos(a) * 95, MID + Math.sin(a) * 95);
    ctx.stroke();
  }
  // Each ring sags between one spoke and the next.
  for (let ring = 1; ring <= 6; ring++) {
    const r = ring * 13;
    ctx.strokeStyle = INKS[ring % INKS.length];
    ctx.beginPath();
    for (let k = 0; k <= spokes; k++) {
      const a = (k / spokes) * Math.PI * 2;
      const mid = a - Math.PI / spokes;
      if (k === 0) {
        ctx.moveTo(MID + Math.cos(a) * r, MID + Math.sin(a) * r);
      } else {
        ctx.quadraticCurveTo(
          MID + Math.cos(mid) * r * 0.8,
          MID + Math.sin(mid) * r * 0.8,
          MID + Math.cos(a) * r,
          MID + Math.sin(a) * r,
        );
      }
    }
    ctx.stroke();
  }
}

const DRAW = [tunnel, spiral, lattice, cobweb];

/** @returns {THREE.CanvasTexture[]} one picture for each of FLAVOURS */
export function createBlotterArt() {
  return DRAW.map((draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    draw(canvas.getContext("2d"));

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  });
}
