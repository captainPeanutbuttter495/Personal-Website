// src/planets/pokeshop/sprites/skyloom.js
// Skyloom: the long creature of the sky, something between a ribbon and a
// paper kite, with a line of lights down its side. It is drawn in pieces
// that follow one another: its head, a length of body, a length of body
// with a pair of paper fins, and its tail. Drawn heading left.
const HEAD = [
  "................",
  "........kk......",
  ".......kffk.....",
  "......kkffkkkk..",
  "....kkBBBBbbbbkk",
  "..kkBBBBBbbbbbbk",
  ".kBBeBBBbbbbbbbk",
  "kBBBBBBbbblbbbbk",
  "kBBBBBbbbbbbbbdk",
  ".kkBBbbbbbbbbddk",
  "w..kkbbbbbbdddkk",
  ".w...kkkkddkkk..",
  "..w.....kffk....",
  "...w.....kk.....",
  "................",
  "................",
];

const BODY = [
  "................",
  "................",
  "................",
  "................",
  "kkkkkkkkkkkkkkkk",
  "BBBBBBBBBBBBBBBB",
  "bbbbbbbbbbbbbbbb",
  "bbbbbblllbbbbbbb",
  "bbbbbblllbbbbbbb",
  "bbbbbbbbbbbbbbbb",
  "dddddddddddddddd",
  "kkkkkkkkkkkkkkkk",
  "................",
  "................",
  "................",
  "................",
];

const FINS = [
  "......kk........",
  ".....kFfk.......",
  "....kFffk.......",
  "....kfffk.......",
  "kkkkkkkkkkkkkkkk",
  "BBBBBBBBBBBBBBBB",
  "bbbbbbbbbbbbbbbb",
  "bbbbbblllbbbbbbb",
  "bbbbbblllbbbbbbb",
  "bbbbbbbbbbbbbbbb",
  "dddddddddddddddd",
  "kkkkkkkkkkkkkkkk",
  "....kfffk.......",
  "....kFffk.......",
  ".....kFfk.......",
  "......kk........",
];

const TAIL = [
  "................",
  "................",
  "................",
  "................",
  "kkkkkk..........",
  "BBBBBBkkkk...F..",
  "bbbbbbBBBBkk.fF.",
  "bbbbbbbbbbbbkffF",
  "bbbbbbbbbbbbkffF",
  "bbbbbbddddkk.fF.",
  "ddddddkkkk...F..",
  "kkkkkk..........",
  "................",
  "................",
  "................",
  "................",
];

export const SKYLOOM_FRAME = { HEAD: 0, BODY: 1, FINS: 2, TAIL: 3 };

export const skyloom = {
  frames: [HEAD, BODY, FINS, TAIL],
  lit: "lFe",
  palette: {
    k: "#0E1830",
    b: "#9CC8F0",
    B: "#D8EEFF",
    d: "#5F8FC8",
    l: "#FFF2A8",
    f: "#F2A8C8",
    F: "#FFD6E6",
    e: "#FFFFFF",
    w: "#D8EEFF",
  },
};
